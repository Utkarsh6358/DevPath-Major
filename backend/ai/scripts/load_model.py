from transformers import AutoTokenizer, AutoModelForCausalLM
import torch

model_name = "microsoft/phi-2"

print("Loading tokenizer...")

tokenizer = AutoTokenizer.from_pretrained(
    model_name,
    cache_dir="../models"
)

print("Loading model...")

model = AutoModelForCausalLM.from_pretrained(
    model_name,
    torch_dtype=torch.float16,
    device_map="auto",
    cache_dir="../models"
)

prompt = """
Analyze this resume:

Skills:
- React
- Node.js
- MongoDB
- Docker

What role best fits this candidate?
"""

inputs = tokenizer(prompt, return_tensors="pt").to("cuda")

print("Generating response...")

outputs = model.generate(
    **inputs,
    max_new_tokens=100
)

response = tokenizer.decode(outputs[0], skip_special_tokens=True)

print("\nAI RESPONSE:\n")
print(response)