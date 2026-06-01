from sqlalchemy import Column, String, Integer
from app.models.base import Base

class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True)
    nombre = Column(String(50), unique=True, nullable=False)
    tipo = Column(String(10), nullable=False)
    icono = Column(String(50), nullable=False)
    color_hex = Column(String(7), nullable=False)
    descripcion = Column(String, nullable=True)
    radio_proximidad_m = Column(Integer, nullable=False, default=50, server_default="50")
