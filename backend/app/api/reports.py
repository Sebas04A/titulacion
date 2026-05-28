from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID
import json

from app.database import get_db
from app.api.deps import get_current_user
from app.models.users import User
from app.models.categories import Category
from app.models.reports import Report
from app.schemas.reports import ReportOut, CategoryOut
from app.services.storage_service import storage_service
from geoalchemy2.shape import to_shape

router = APIRouter(prefix="/reports", tags=["reports"])

@router.get("/categories", response_model=List[CategoryOut])
def get_categories(db: Session = Depends(get_db)):
    """
    Retorna la lista de categorías disponibles para los reportes.
    Satisface el requerimiento de categorías flexibles.
    """
    return db.query(Category).all()

@router.get("/geojson")
def get_reports_geojson(
    n: Optional[float] = None,
    s: Optional[float] = None,
    e: Optional[float] = None,
    w: Optional[float] = None,
    categories: Optional[str] = None,
    time_range: Optional[str] = None,
    impact_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Retorna los reportes activos en formato GeoJSON. 
    Opcionalmente filtra por Bounding Box, categorías, rango de tiempo y tipo de impacto.
    """
    from sqlalchemy import func
    from datetime import datetime, timedelta

    query = db.query(Report, Category).join(Category).filter(
        Report.estado == 'activo',
        Report.deleted_at.is_(None)
    )

    # Filtro por Bounding Box
    if all(v is not None for v in [n, s, e, w]):
        bbox = func.ST_MakeEnvelope(w, s, e, n, 4326)
        query = query.filter(func.ST_Contains(bbox, Report.location))
    
    # Filtro por categorías (IDs separados por coma)
    if categories:
        try:
            cat_ids = [int(id_str.strip()) for id_str in categories.split(',')]
            query = query.filter(Report.category_id.in_(cat_ids))
        except ValueError:
            pass # Ignorar si el formato es inválido

    # Filtro por rango de tiempo
    if time_range:
        now = datetime.utcnow()
        if time_range == "24h":
            query = query.filter(Report.fecha_reporte >= now - timedelta(hours=24))
        elif time_range == "7d":
            query = query.filter(Report.fecha_reporte >= now - timedelta(days=7))
        # "all" no aplica filtro adicional

    # Filtro por tipo de impacto (positiva/negativa)
    if impact_type in ["positiva", "negativa"]:
        query = query.filter(Category.tipo == impact_type)

    reports_data = query.all()
    
    # Mapeo interno para compatibilidad con los iconos del mapa frontend
    map_categories = {
        1: "seguridad",
        2: "movilidad",
        3: "infraestructura",
        4: "eventos",
        5: "eventos",
        6: "eventos"
    }

    features = []
    for r, c in reports_data:
        point = to_shape(r.location)
        cat_key = map_categories.get(r.category_id, "seguridad") # Fallback
        
        features.append({
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": [point.x, point.y]
            },
            "properties": {
                "id": str(r.id),
                "title": r.titulo,
                "description": r.descripcion,
                "category": cat_key, # Mapeado para que los iconos MapLibre funcionen
                "category_id": r.category_id,
                "estado": r.estado,
                "foto_url": r.foto_url,
                "fecha_reporte": r.fecha_reporte.isoformat() if r.fecha_reporte else None
            }
        })
        
    return {
        "type": "FeatureCollection",
        "features": features
    }

@router.get("/mine", response_model=List[ReportOut])
def get_my_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Retorna los reportes creados por el usuario autenticado,
    ordenados por fecha de creación descendente.
    """
    reports = db.query(Report).filter(
        Report.user_id == current_user.id,
        Report.deleted_at.is_(None)
    ).order_by(Report.fecha_reporte.desc()).all()
    
    # Extraer lat/lng para cada reporte para cumplir con el schema ReportOut
    for report in reports:
        point = to_shape(report.location)
        report.lat = point.y
        report.lng = point.x
        
    return reports

@router.get("/{id}", response_model=ReportOut)
def get_report(
    id: UUID,
    db: Session = Depends(get_db)
):
    """
    Retorna los detalles de un reporte específico.
    """
    report = db.query(Report).filter(
        Report.id == id,
        Report.deleted_at.is_(None)
    ).first()
    if not report:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")

    # Extraer lat/lng para el schema ReportOut
    point = to_shape(report.location)
    report.lat = point.y
    report.lng = point.x

    # Seudonimato: en lectura pública no exponer el vínculo con el creador
    if report.es_anonimo:
        report.user_id = None

    return report

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_report(
    id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Elimina un reporte si pertenece al usuario autenticado.
    """
    report = db.query(Report).filter(
        Report.id == id,
        Report.deleted_at.is_(None)
    ).first()

    if not report:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")

    if report.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para eliminar este reporte"
        )

    # DT-007: borrado lógico, preserva el linaje del dato
    from sqlalchemy import func
    report.deleted_at = func.now()
    db.commit()
    return None

@router.post("/", response_model=ReportOut, status_code=status.HTTP_201_CREATED)
async def create_report(
    *,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    titulo: str = Form(...),
    descripcion: Optional[str] = Form(None),
    category_id: int = Form(...),
    lat: float = Form(...),
    lng: float = Form(...),
    es_anonimo: bool = Form(False),
    foto: Optional[UploadFile] = File(None)
):
    """
    Crea un nuevo reporte ciudadano.
    La subida de fotos se gestionará tras acordar la implementación de Storage.
    Por ahora, se valida la entrada y se prepara la estructura.
    """
    # 1. Validar geofencing (Double check server-side)
    from app.services.geofence_service import is_inside_dmq
    if not is_inside_dmq(db, lat, lng):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La ubicación del reporte debe estar dentro del Distrito Metropolitano de Quito."
        )

    # 2. Validar categoría
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")

    # 3. Procesamiento de foto real (solo si se proporciona)
    foto_url = None
    if foto:
        try:
            foto_url = await storage_service.upload_report_photo(foto, str(current_user.id))
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error al subir la imagen: {str(e)}"
            )

    # 4. Crear registro en BD
    from geoalchemy2.shape import from_shape
    from shapely.geometry import Point
    
    db_report = Report(
        user_id=current_user.id,
        category_id=category_id,
        titulo=titulo,
        descripcion=descripcion,
        location=from_shape(Point(lng, lat), srid=4326),
        foto_url=foto_url,
        es_anonimo=es_anonimo,
        # direccion_texto se llenará con geocodificación inversa si es necesario en el server
        estado="activo"
    )
    
    db.add(db_report)
    db.commit()
    db.refresh(db_report)
    
    # Mapper manual para los campos de geometría en el response
    # En Pydantic v2 la validación es estricta, por lo que asignamos temporalmente
    # los atributos al modelo SQLAlchemy antes de la validación
    db_report.lat = lat
    db_report.lng = lng
    response_data = ReportOut.model_validate(db_report)
    
    return response_data
