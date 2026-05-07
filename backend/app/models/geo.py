from sqlalchemy import Column, Integer
from geoalchemy2 import Geometry
from app.models.base import Base

class DMQBoundary(Base):
    __tablename__ = "dmq_boundary"

    id = Column(Integer, primary_key=True, index=True)
    geom = Column(Geometry('MULTIPOLYGON', srid=4326), nullable=False)
