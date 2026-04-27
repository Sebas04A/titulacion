from sqlalchemy import Column, String, Boolean, DateTime, func
from sqlalchemy.dialects.postgresql import UUID
from app.models.base import Base

class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=func.gen_random_uuid())
    nombre = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=True)
    foto_url = Column(String, nullable=True)
    sector_residencia = Column(String(100), nullable=True)
    auth_provider = Column(String(10), nullable=False, default="local")
    google_sub = Column(String(255), unique=True, nullable=True)
    rol = Column(String(20), nullable=False, default="ciudadano")
    acepta_terminos = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
