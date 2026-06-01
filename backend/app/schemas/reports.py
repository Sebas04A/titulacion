from pydantic import BaseModel, Field, validator
from typing import Optional
from uuid import UUID
from datetime import datetime

class CategoryOut(BaseModel):
    id: int
    nombre: str
    tipo: str
    icono: str
    color_hex: str
    descripcion: Optional[str] = None

    class Config:
        from_attributes = True

class ReportBase(BaseModel):
    titulo: str = Field(..., min_length=10, max_length=280)
    descripcion: Optional[str] = None
    category_id: int
    lat: float = Field(..., ge=-90, le=90)
    lng: float = Field(..., ge=-180, le=180)

class ReportCreate(ReportBase):
    es_anonimo: bool = False

class ReportOut(BaseModel):
    id: UUID
    user_id: Optional[UUID] = None  # se oculta cuando es_anonimo en lecturas públicas
    user_nombre: Optional[str] = None  # expone el nombre del vecino o 'Ciudadano Anónimo'
    es_anonimo: bool = False
    category_id: int
    category: Optional[CategoryOut] = None
    titulo: str
    descripcion: Optional[str] = None
    foto_url: Optional[str] = None
    direccion_texto: Optional[str] = None
    estado: str
    fecha_reporte: datetime
    created_at: datetime

    # Estos campos se extraen del Geometry en el servicio/repo
    lat: float
    lng: float
    updated_at: Optional[datetime] = None

    # Geocolaboracion (I7)
    confirmations_count: Optional[int] = None
    disputes_count: Optional[int] = None
    user_voted: Optional[str] = None  # 'confirmado', 'disputado' o None

    # Gamificacion (I8)
    vistas: int = 0

    class Config:
        from_attributes = True

