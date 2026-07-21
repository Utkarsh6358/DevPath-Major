"""
LoRA Training Configuration.
"""

from pydantic import BaseModel

class LoRAConfig(BaseModel):
    r: int = 8
    alpha: int = 16
    dropout: float = 0.05
    target_modules: list[str] = ["q_proj", "v_proj", "k_proj", "o_proj"]
    
class TrainingArgs(BaseModel):
    batch_size: int = 4
    learning_rate: float = 2e-4
    epochs: int = 3
    max_seq_length: int = 2048
    warmup_steps: int = 100
