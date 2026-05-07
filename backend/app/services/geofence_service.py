from sqlalchemy.orm import Session
from sqlalchemy import text
from app.models.geo import DMQBoundary

def is_inside_dmq(db: Session, lat: float, lng: float) -> bool:
    """
    Verifica si un punto (lat, lng) está dentro del límite del DMQ.
    Utiliza ST_Contains sobre la tabla dmq_boundary.
    """
    # ST_MakePoint toma (longitude, latitude)
    query = text("""
        SELECT ST_Contains(
            (SELECT geom FROM dmq_boundary LIMIT 1),
            ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)
        );
    """)
    
    result = db.execute(query, {"lat": lat, "lng": lng}).scalar()
    return bool(result)
