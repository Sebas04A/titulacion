from pydantic import BaseModel
from typing import List
from datetime import datetime

class UserBadgeOut(BaseModel):
    id: int
    nombre: str
    descripcion: str
    icono_url: str
    obtenido_at: datetime

    class Config:
        from_attributes = True

class ProfileStatsOut(BaseModel):
    antiguedad_dias: int
    antiguedad_meses: int
    antiguedad_texto: str
    reportes_activos: int
    confirmaciones_emitidas: int
    reputacion: int
    insignias: List[UserBadgeOut]

    class Config:
        from_attributes = True
