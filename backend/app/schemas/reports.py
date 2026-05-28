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

    class Config:
        from_attributes = True
