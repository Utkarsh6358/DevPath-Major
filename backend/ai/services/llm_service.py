"""
Persistent Local LLM Service — TinyLlama-1.1B-Chat

Loads model ONCE at startup, keeps in GPU memory.
Supports 4-bit quantization via bitsandbytes for RTX 4050.
"""

import json
import logging
import re
from typing import Optional

import torch
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig

from config.settings import settings

logger = logging.getLogger(__name__)


class LLMService:
    """Singleton LLM service. Load once, generate many."""

    def __init__(self):
        self.model = None
        self.tokenizer = None
        self.device = settings.llm_device
        self._loaded = False

    @property
    def is_loaded(self) -> bool:
        return self._loaded

    def load(self):
        """Load model + tokenizer into GPU memory. Call once at startup."""
        if self._loaded:
            logger.info("Model already loaded, skipping.")
            return

        logger.info(f"Loading LLM: {settings.llm_model_name}")
        logger.info(f"Device: {self.device} | Quantize: {settings.llm_quantize}")

        # Tokenizer
        self.tokenizer = AutoTokenizer.from_pretrained(
            settings.llm_model_name,
            cache_dir=settings.llm_cache_dir,
            trust_remote_code=True,
        )
        if self.tokenizer.pad_token is None:
            self.tokenizer.pad_token = self.tokenizer.eos_token

        # Quantization config
        model_kwargs = {
            "cache_dir": settings.llm_cache_dir,
            "trust_remote_code": True,
        }

        if settings.llm_quantize:
            model_kwargs["quantization_config"] = BitsAndBytesConfig(
                load_in_4bit=True,
                bnb_4bit_quant_type="nf4",
                bnb_4bit_use_double_quant=True,
                bnb_4bit_compute_dtype=torch.float16,
            )
            model_kwargs["device_map"] = "auto"
        else:
            model_kwargs["torch_dtype"] = torch.float16
            model_kwargs["device_map"] = "auto"

        self.model = AutoModelForCausalLM.from_pretrained(
            settings.llm_model_name,
            **model_kwargs,
        )
        self.model.eval()

        self._loaded = True
        vram = torch.cuda.memory_allocated() / 1024**2
        logger.info(f"Model loaded. VRAM used: {vram:.0f}MB")

    def unload(self):
        """Free GPU memory."""
        if self.model is not None:
            del self.model
            del self.tokenizer
            self.model = None
            self.tokenizer = None
            self._loaded = False
            torch.cuda.empty_cache()
            logger.info("Model unloaded, VRAM freed.")

    @torch.inference_mode()
    def generate(
        self,
        prompt: str,
        max_new_tokens: Optional[int] = None,
        temperature: Optional[float] = None,
        top_p: Optional[float] = None,
    ) -> str:
        """Generate text from prompt. Model must be loaded."""
        if not self._loaded:
            raise RuntimeError("LLM not loaded. Call load() first.")

        max_tokens = max_new_tokens or settings.llm_max_new_tokens
        temp = temperature or settings.llm_temperature
        tp = top_p or settings.llm_top_p

        # TinyLlama chat format
        formatted = self._format_chat(prompt)

        inputs = self.tokenizer(
            formatted,
            return_tensors="pt",
            truncation=True,
            max_length=2048,
        ).to(self.model.device)

        outputs = self.model.generate(
            **inputs,
            max_new_tokens=max_tokens,
            temperature=temp,
            top_p=tp,
            repetition_penalty=settings.llm_repetition_penalty,
            do_sample=temp > 0,
            pad_token_id=self.tokenizer.pad_token_id,
        )

        # Decode only new tokens (skip input)
        new_tokens = outputs[0][inputs["input_ids"].shape[1]:]
        response = self.tokenizer.decode(new_tokens, skip_special_tokens=True).strip()
        return response

    def generate_json(
        self,
        prompt: str,
        max_new_tokens: Optional[int] = None,
        temperature: float = 0.1,
    ) -> dict:
        """
        Generate and parse JSON output. Retries once with correction prompt on parse failure.
        """
        prompt_formatted = self._format_chat(prompt, force_json=True)
        inputs = self.tokenizer(prompt_formatted, return_tensors="pt", truncation=True, max_length=2048).to(self.model.device)
        outputs = self.model.generate(**inputs, max_new_tokens=max_new_tokens or settings.llm_max_new_tokens, temperature=temperature, do_sample=temperature > 0, pad_token_id=self.tokenizer.pad_token_id)
        new_tokens = outputs[0][inputs["input_ids"].shape[1]:]
        raw = "{" + self.tokenizer.decode(new_tokens, skip_special_tokens=True).strip()

        # Try to extract JSON from response
        parsed = self._extract_json(raw)
        if parsed is not None:
            return parsed

        # Retry with correction prompt
        logger.warning("JSON parse failed on first attempt, retrying with correction.")
        correction = (
            f"Your previous response was not valid JSON. Here it is:\n{raw}\n\n"
            f"Please rewrite it as valid JSON only. No markdown, no explanation."
        )
        correction_formatted = self._format_chat(correction, force_json=True)
        inputs2 = self.tokenizer(correction_formatted, return_tensors="pt", truncation=True, max_length=2048).to(self.model.device)
        outputs2 = self.model.generate(**inputs2, max_new_tokens=max_new_tokens or settings.llm_max_new_tokens, temperature=0.05, do_sample=True, pad_token_id=self.tokenizer.pad_token_id)
        new_tokens2 = outputs2[0][inputs2["input_ids"].shape[1]:]
        raw2 = "{" + self.tokenizer.decode(new_tokens2, skip_special_tokens=True).strip()
        parsed2 = self._extract_json(raw2)

        if parsed2 is not None:
            return parsed2

        # Fallback: return raw text wrapped
        logger.error("JSON parse failed after retry. Returning raw text.")
        return {"raw_response": raw, "parse_error": True}

    def _format_chat(self, user_message: str, force_json: bool = False) -> str:
        """Format prompt for Qwen 2.5 (ChatML)."""
        prompt = f"<|im_start|>user\n{user_message}<|im_end|>\n<|im_start|>assistant\n"
        if force_json:
            prompt += "{"
        return prompt

    def _extract_json(self, text: str) -> Optional[dict]:
        """Try to extract JSON from LLM output. Handles markdown code blocks."""
        # Strip markdown code fences
        cleaned = re.sub(r"```json\s*", "", text)
        cleaned = re.sub(r"```\s*", "", cleaned)
        cleaned = cleaned.strip()

        # Try direct parse
        try:
            return json.loads(cleaned)
        except json.JSONDecodeError:
            pass

        # Try to find JSON object in text
        match = re.search(r"\{[\s\S]*\}", cleaned)
        if match:
            try:
                return json.loads(match.group())
            except json.JSONDecodeError:
                pass

        return None

    def get_stats(self) -> dict:
        """Return model stats for health endpoint."""
        if not self._loaded:
            return {"loaded": False}

        return {
            "loaded": True,
            "model": settings.llm_model_name,
            "quantized": settings.llm_quantize,
            "device": str(self.model.device) if hasattr(self.model, 'device') else self.device,
            "vram_mb": round(torch.cuda.memory_allocated() / 1024**2, 1),
            "vram_total_mb": round(torch.cuda.get_device_properties(0).total_memory / 1024**2, 1),
        }


# Singleton
llm_service = LLMService()
