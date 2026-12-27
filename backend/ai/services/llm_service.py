"""
LLM Service — Google Gemini API (new google-genai SDK)

Replaces local PyTorch model with Gemini API calls.
No GPU required, better quality, free tier available.
"""

import json
import logging
import re
from typing import Optional

from google import genai
from google.genai import types

from config.settings import settings

logger = logging.getLogger(__name__)


class LLMService:
    """Gemini-backed LLM service. No model loading needed."""

    def __init__(self):
        self.client = None
        self._loaded = False

    @property
    def is_loaded(self) -> bool:
        return self._loaded

    def load(self):
        """Initialize Gemini client."""
        if self._loaded:
            logger.info("Gemini client already initialized, skipping.")
            return

        if not settings.gemini_api_key:
            raise RuntimeError("GEMINI_API_KEY not set in environment.")

        logger.info(f"Initializing Gemini client with model: {settings.gemini_model}")
        self.client = genai.Client(api_key=settings.gemini_api_key)
        self._loaded = True
        logger.info("Gemini client ready.")

    def unload(self):
        """Cleanup (no-op for API client)."""
        self.client = None
        self._loaded = False
        logger.info("Gemini client released.")

    def generate(
        self,
        prompt: str,
        max_new_tokens: Optional[int] = None,
        temperature: Optional[float] = None,
        top_p: Optional[float] = None,
    ) -> str:
        """Generate text from prompt via Gemini API."""
        if not self._loaded:
            raise RuntimeError("LLM not loaded. Call load() first.")

        max_tokens = max_new_tokens or settings.gemini_max_tokens
        temp = temperature or settings.gemini_temperature

        config = types.GenerateContentConfig(
            max_output_tokens=max_tokens,
            temperature=temp,
        )

        try:
            response = self.client.models.generate_content(
                model=settings.gemini_model,
                contents=prompt,
                config=config,
            )
            return response.text.strip()
        except Exception as e:
            logger.error(f"Gemini generation failed: {e}")
            raise

    def generate_json(
        self,
        prompt: str,
        max_new_tokens: Optional[int] = None,
        temperature: float = 0.1,
    ) -> dict:
        """
        Generate and parse JSON output from Gemini.
        Tries candidate models if rate-limited or model quota exceeded.
        """
        if not self._loaded:
            raise RuntimeError("LLM not loaded. Call load() first.")

        max_tokens = max_new_tokens or settings.gemini_max_tokens

        config = types.GenerateContentConfig(
            max_output_tokens=max_tokens,
            temperature=temperature,
            response_mime_type="application/json",
        )

        candidate_models = [
            settings.gemini_model,
            "gemini-3.5-flash",
            "gemini-3.8-flash",
            "gemini-flash-latest",
            "gemini-3.5-flash-lite",
        ]
        # Deduplicate preserving order
        unique_models = []
        for m in candidate_models:
            if m and m not in unique_models:
                unique_models.append(m)

        raw = None
        successful_model = None
        last_error = None
        for model_name in unique_models:
            try:
                logger.info(f"Attempting Gemini generation with model: {model_name}")
                response = self.client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=config,
                )
                if response and response.text:
                    raw = response.text.strip()
                    successful_model = model_name
                    logger.info(f"Successfully generated response with model: {model_name}")
                    break
            except Exception as e:
                logger.warning(f"Gemini generation with {model_name} failed: {e}")
                last_error = e

        if not raw:
            logger.error(f"All candidate Gemini models failed. Last error: {last_error}")
            raise last_error or RuntimeError("Gemini generation failed for all candidate models.")

        # Try direct parse
        parsed = self._extract_json(raw)
        if parsed is not None:
            return parsed

        # Retry with correction prompt using the model that succeeded
        logger.warning("JSON parse failed on first attempt, retrying with correction.")
        correction = (
            f"Your previous response was not valid JSON. Here it is:\n{raw}\n\n"
            f"Please rewrite it as valid JSON only. No markdown, no explanation."
        )
        try:
            response2 = self.client.models.generate_content(
                model=successful_model or unique_models[0],
                contents=correction,
                config=config,
            )
            raw2 = response2.text.strip()
            parsed2 = self._extract_json(raw2)
            if parsed2 is not None:
                return parsed2
        except Exception as e:
            logger.error(f"Gemini retry failed: {e}")

        # Fallback: return raw text wrapped
        logger.error("JSON parse failed after retry. Returning raw text.")
        return {"raw_response": raw, "parse_error": True}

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
        """Return service stats for health endpoint."""
        return {
            "loaded": self._loaded,
            "provider": "google-gemini",
            "model": settings.gemini_model,
            "sdk": "google-genai",
            "type": "api",
        }


# Singleton
llm_service = LLMService()
