"""
Dataset format definition for LoRA fine-tuning.
Expected format is JSONL containing instructions, inputs, and desired outputs.
"""

# Example JSONL format for fine-tuning on Resume Analysis:
# {"instruction": "Analyze this resume and extract skills.", "input": "Resume text...", "output": "{ \"technical_skills\": [...] }"}
