from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, func
from sqlalchemy.dialects.postgresql import UUID
from app.models.base import Base

class Badge(Base):
    __tablename__ = "badges"

    id = Column(Integer, primary_key=True)
    nombre = Column(String(50), unique=True, nullable=False)
    descripcion = Column(String, nullable=False)
    # 'reportes_activos' | 'confirmaciones_emitidas' | 'confirmaciones_recibidas'
    requisito_tipo = Column(String(30), nullable=False)
    requisito_cantidad = Column(Integer, nullable=False)
    icono_url = Column(String(20), nullable=False)  # emoji (offline-first, sin rutas externas)


class UserBadge(Base):
    __tablename__ = "user_badges"

    # PK compuesta: un usuario no puede ganar el mismo badge dos veces (idempotencia en BD)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), primary_key=True)
    badge_id = Column(Integer, ForeignKey("badges.id"), primary_key=True)
    obtenido_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
