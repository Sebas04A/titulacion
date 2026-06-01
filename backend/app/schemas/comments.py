from pydantic import BaseModel, Field
from uuid import UUID
from datetime import datetime
from typing import Optional

class CommentCreate(BaseModel):
    contenido: str = Field(..., min_length=1, max_length=500)

class CommentOut(BaseModel):
    id: UUID
    report_id: UUID
    user_id: UUID
    user_nombre: Optional[str] = None  # Para mostrar el nombre del vecino en la UI
    contenido: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
