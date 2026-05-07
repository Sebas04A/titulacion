from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.services import geofence_service

router = APIRouter(tags=["Geoespacial"])

@router.get("/validate")
def validate_location(
    lat: float = Query(..., description="Latitud del punto"),
    lng: float = Query(..., description="Longitud del punto"),
    db: Session = Depends(get_db)
):
    """
    Valida si una coordenada está dentro del DMQ (Distrito Metropolitano de Quito).
    Este endpoint proporciona una doble validación (servidor) complementaria a la del cliente.
    """
    inside = geofence_service.is_inside_dmq(db, lat, lng)
    return {"inside": inside}
