from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy import func
from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID
import json

from app.database import get_db
from app.api.deps import get_current_user, get_current_user_optional
from app.models.users import User
from app.models.categories import Category
from app.models.reports import Report
from app.models.confirmations import Confirmation
from app.models.comments import Comment
from app.schemas.reports import ReportOut, CategoryOut
from app.schemas.comments import CommentCreate, CommentOut
from app.services.storage_service import storage_service
from app.services.moderation import censor_text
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
        report.user_nombre = current_user.nombre
        
    return reports


@router.get("/proximity-check")
def proximity_check(
    lat: float,
    lng: float,
    category_id: int,
    titulo: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Control de completitud (Mod6 - RF-6.1): busca reportes cercanos activos
    de la misma categoria que puedan ser duplicados del reporte propuesto.
    Retorna candidatos con sus niveles de confianza (alta/baja) segun el ADR-015.
    """
    import sqlalchemy as sa
    from datetime import datetime, timezone
    
    # 1. Obtener la categoria y su radio
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")
        
    radio = category.radio_proximidad_m
    
    # 2. Subquery de ultima confirmacion (ultima actividad)
    subq = db.query(
        Confirmation.report_id,
        func.max(Confirmation.created_at).label("last_confirm_at")
    ).group_by(Confirmation.report_id).subquery()
    
    # 3. Query principal con PostGIS y pg_trgm
    dist_col = func.ST_Distance(
        sa.text("location::geography"),
        sa.text("ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography")
    ).label("dist_m")
    
    sim_col = func.similarity(Report.titulo, titulo if titulo else "").label("sim")
    last_activity_col = func.coalesce(subq.c.last_confirm_at, Report.created_at).label("last_activity")
    
    query = db.query(
        Report,
        dist_col,
        sim_col,
        last_activity_col
    ).outerjoin(subq, Report.id == subq.c.report_id).filter(
        Report.category_id == category_id,
        Report.deleted_at.is_(None),
        Report.estado == 'activo',
        sa.text("ST_DWithin(location::geography, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, :radio)"),
        func.coalesce(subq.c.last_confirm_at, Report.created_at) >= func.now() - sa.text("INTERVAL '30 days'")
    ).params(lng=lng, lat=lat, radio=radio)
    
    candidates_raw = query.all()
    
    # 4. Clasificar niveles de confianza (ADR-015)
    candidates = []
    
    for r, dist_m, sim, last_activity in candidates_raw:
        is_recent = False
        if last_activity:
            if last_activity.tzinfo:
                delta = datetime.now(timezone.utc) - last_activity
            else:
                delta = datetime.utcnow() - last_activity
            is_recent = delta.days <= 7
            
        sim_val = sim if sim is not None else 0.0
        
        # Criterio Alta Confianza (<=25m AND <=7 dias AND similarity >= 0.3)
        is_high = (dist_m <= radio * 0.5) and is_recent and (sim_val >= 0.3)
        confianza = "alta" if is_high else "baja"
        
        candidates.append({
            "id": str(r.id),
            "titulo": r.titulo,
            "descripcion": r.descripcion,
            "foto_url": r.foto_url,
            "direccion_texto": r.direccion_texto,
            "dist_m": round(dist_m, 2),
            "similarity": round(sim_val, 3),
            "confianza": confianza,
            "created_at": r.created_at.isoformat() if r.created_at else None,
            "last_activity": last_activity.isoformat() if last_activity else None
        })
        
    # Reordenar por confianza (alta primero), luego similitud (descendente) y distancia (ascendente)
    candidates.sort(key=lambda x: (x["confianza"] == "baja", -x["similarity"], x["dist_m"]))
    
    return candidates


@router.get("/{id}", response_model=ReportOut)
def get_report(
    id: UUID,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    """
    Retorna los detalles de un reporte específico.
    Aplica validación ciega para geocolaboración (Mod6): no expone conteos si el usuario no ha votado.
    """
    report = db.query(Report).filter(
        Report.id == id,
        Report.deleted_at.is_(None)
    ).first()
    if not report:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")

    # Incrementar contador de vistas (RF-7.4)
    report.vistas += 1
    db.commit()
    db.refresh(report)

    # Extraer lat/lng para el schema ReportOut
    point = to_shape(report.location)

    report.lat = point.y
    report.lng = point.x

    # Obtener nombre del creador para exponer en la UI
    creator = db.query(User).filter(User.id == report.user_id).first()
    if creator:
        if report.es_anonimo:
            report.user_nombre = "Ciudadano Anónimo"
        else:
            report.user_nombre = creator.nombre
    else:
        report.user_nombre = "Ciudadano"

    # Calcular autoría con el user_id real ANTES de aplicar el seudonimato,
    # para que el autor de su propio reporte anónimo también vea los conteos.
    is_author = bool(current_user and report.user_id == current_user.id)

    # Seudonimato: en lectura pública no exponer el vínculo con el creador
    if report.es_anonimo:
        report.user_id = None

    # Lógica de Validación Ciega
    user_vote = None
    if current_user:
        user_vote = db.query(Confirmation).filter(
            Confirmation.report_id == id,
            Confirmation.user_id == current_user.id
        ).first()

    if user_vote or is_author:
        # Exponer conteos reales
        report.user_voted = user_vote.voto if user_vote else None
        report.confirmations_count = db.query(Confirmation).filter(
            Confirmation.report_id == id,
            Confirmation.voto == "confirmado"
        ).count()
        report.disputes_count = db.query(Confirmation).filter(
            Confirmation.report_id == id,
            Confirmation.voto == "disputado"
        ).count()
    else:
        # Validación ciega: ocultar los conteos reales al usuario
        report.user_voted = None
        report.confirmations_count = None
        report.disputes_count = None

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
    direccion_texto: Optional[str] = Form(None),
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
        direccion_texto=direccion_texto,
        estado="activo"
    )
    
    db.add(db_report)
    db.commit()
    db.refresh(db_report)
    
    # Recalcular insignias del creador del reporte (RF-7.2)
    from app.services.badge_service import recalcular_badges
    recalcular_badges(current_user.id, db)
    
    # Mapper manual para los campos de geometría en el response
    # En Pydantic v2 la validación es estricta, por lo que asignamos temporalmente
    # los atributos al modelo SQLAlchemy antes de la validación
    db_report.lat = lat
    db_report.lng = lng
    response_data = ReportOut.model_validate(db_report)
    
    return response_data



@router.post("/{id}/confirm", status_code=status.HTTP_200_OK)
def confirm_report(
    id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Registra una confirmación vecinal sobre el reporte (voto positivo).
    El autor no puede confirmar su propio reporte.
    Cada ciudadano solo puede votar una vez por reporte.
    """
    report = db.query(Report).filter(
        Report.id == id,
        Report.deleted_at.is_(None)
    ).first()
    if not report:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")

    if report.user_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes votar en tu propio reporte."
        )

    # Verificar si ya votó
    existing_vote = db.query(Confirmation).filter(
        Confirmation.report_id == id,
        Confirmation.user_id == current_user.id
    ).first()
    if existing_vote:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya has emitido tu voto para este reporte."
        )

    # Crear voto
    db_vote = Confirmation(
        user_id=current_user.id,
        report_id=id,
        voto="confirmado"
    )
    db.add(db_vote)
    db.commit()

    # Recalcular insignias por evento (RF-7.2)
    from app.services.badge_service import recalcular_badges
    # 1. Para el votante (confirmaciones emitidas)
    recalcular_badges(current_user.id, db)
    # 2. Para el creador del reporte (confirmaciones recibidas)
    recalcular_badges(report.user_id, db)

    return {"message": "Reporte confirmado exitosamente."}



@router.post("/{id}/dispute", status_code=status.HTTP_200_OK)
def dispute_report(
    id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Registra una disputa vecinal sobre el reporte (voto negativo).
    El autor no puede disputar su propio reporte.
    Cada ciudadano solo puede votar una vez por reporte.
    Al superar un umbral (ADR-015: >= 3 disputas Y disputas > confirmaciones),
    se marca el reporte para revisión de moderación.
    """
    report = db.query(Report).filter(
        Report.id == id,
        Report.deleted_at.is_(None)
    ).first()
    if not report:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")

    if report.user_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes votar en tu propio reporte."
        )

    # Verificar si ya votó
    existing_vote = db.query(Confirmation).filter(
        Confirmation.report_id == id,
        Confirmation.user_id == current_user.id
    ).first()
    if existing_vote:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya has emitido tu voto para este reporte."
        )

    # Crear voto
    db_vote = Confirmation(
        user_id=current_user.id,
        report_id=id,
        voto="disputado"
    )
    db.add(db_vote)
    db.commit()

    # Moderación interna automática (ADR-015)
    confirmations = db.query(Confirmation).filter(
        Confirmation.report_id == id,
        Confirmation.voto == "confirmado"
    ).count()
    disputes = db.query(Confirmation).filter(
        Confirmation.report_id == id,
        Confirmation.voto == "disputado"
    ).count()

    if disputes >= 3 and disputes > confirmations:
        report.estado = "revision"
        db.commit()

    return {"message": "Disputa registrada exitosamente."}


@router.post("/{id}/comments", response_model=CommentOut)
def create_comment(
    id: UUID,
    comment_in: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Crea un comentario en un reporte específico (RF-6.3).
    Aplica moderación de contenido (RF-6.5): censura palabras vetadas.
    """
    # 1. Verificar si el reporte existe y no está borrado
    report = db.query(Report).filter(
        Report.id == id,
        Report.deleted_at.is_(None)
    ).first()
    if not report:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")

    # 2. Moderar el contenido del comentario
    contenido_moderado = censor_text(comment_in.contenido)

    # 3. Crear el comentario
    comment = Comment(
        report_id=id,
        user_id=current_user.id,
        contenido=contenido_moderado
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)

    # Añadir el nombre del usuario para el response schema
    comment.user_nombre = current_user.nombre
    return comment


@router.get("/{id}/comments", response_model=List[CommentOut])
def get_comments(
    id: UUID,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    """
    Retorna la lista de comentarios de un reporte con paginación (RF-6.3).
    """
    # 1. Verificar si el reporte existe y no está borrado
    report = db.query(Report).filter(
        Report.id == id,
        Report.deleted_at.is_(None)
    ).first()
    if not report:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")

    # 2. Query de comentarios uniéndolos con User para obtener user_nombre
    comments_raw = db.query(
        Comment,
        User.nombre.label("user_nombre")
    ).join(User, Comment.user_id == User.id).filter(
        Comment.report_id == id
    ).order_by(Comment.created_at.desc()).offset(skip).limit(limit).all()

    comments = []
    for c, user_nombre in comments_raw:
        c.user_nombre = user_nombre
        comments.append(c)

    return comments
