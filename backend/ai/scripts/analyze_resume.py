from transformers import AutoTokenizer, AutoModelForCausalLM
import torch
import pdfplumber

def extract_text(pdf_path):
    text = ""

    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            extracted = page.extract_text()

            if extracted:
                text += extracted + "\n"

    return text

print("Loading resume...")

resume_text = extract_text("../uploads/resume.pdf")

print("Loading model...")

model_name = "microsoft/phi-2"

tokenizer = AutoTokenizer.from_pretrained(
    model_name,
    cache_dir="../models"
)

model = AutoModelForCausalLM.from_pretrained(
    model_name,
    torch_dtype=torch.float16,
    device_map="auto",
    cache_dir="../models"
)

prompt = f"""
Analyze this resume.

Extract:
- Technical Skills
- Soft Skills
- Experience Level
- Best Job Roles
- Strengths

Resume:
{resume_text}
"""

inputs = tokenizer(prompt, return_tensors="pt").to("cuda")

print("Analyzing...")

outputs = model.generate(
    **inputs,
    max_new_tokens=200
)

response = tokenizer.decode(
    outputs[0],
    skip_special_tokens=True
)

print("\nAI ANALYSIS:\n")
print(response)