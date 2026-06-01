from sqlalchemy import Column, String, Integer, DateTime, Boolean, ForeignKey, func
from sqlalchemy.dialects.postgresql import UUID
from geoalchemy2 import Geometry
from app.models.base import Base

class Report(Base):
    __tablename__ = "reports"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=func.gen_random_uuid())
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    titulo = Column(String(280), nullable=False)
    descripcion = Column(String, nullable=True)
    location = Column(Geometry('POINT', srid=4326), nullable=False)
    foto_url = Column(String, nullable=True)
    direccion_texto = Column(String(255), nullable=True)
    estado = Column(String(15), nullable=False, default="activo")
    es_anonimo = Column(Boolean, nullable=False, server_default=func.false())
    vistas = Column(Integer, nullable=False, server_default="0")
    deleted_at = Column(DateTime(timezone=True), nullable=True)
    fecha_reporte = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
