from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from typing import List

from app.database import get_db
from app.api.deps import get_current_user
from app.models.users import User
from app.models.reports import Report
from app.models.confirmations import Confirmation
from app.models.badges import Badge, UserBadge
from app.schemas.users import ProfileStatsOut, UserBadgeOut

router = APIRouter(prefix="/users", tags=["users"])

@router.get("/profile-stats", response_model=ProfileStatsOut)
def get_profile_stats(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """
    Obtener estadísticas avanzadas de confianza, reputación e insignias del usuario (RF-7.1, RF-7.3).
    """
    # 1. Calcular antigüedad
    ahora = datetime.now(timezone.utc)
    created_at = current_user.created_at
    if created_at.tzinfo is None:
        created_at = created_at.replace(tzinfo=timezone.utc)
        
    delta = ahora - created_at
    dias = max(0, delta.days)
    meses = dias // 30
    dias_restantes = dias % 30

    if meses > 0:
        if dias_restantes > 0:
            antiguedad_texto = f"{meses} {'mes' if meses == 1 else 'meses'} y {dias_restantes} {'día' if dias_restantes == 1 else 'días'}"
        else:
            antiguedad_texto = f"{meses} {'mes' if meses == 1 else 'meses'}"
    else:
        antiguedad_texto = f"{dias} {'día' if dias == 1 else 'días'}"

    # 2. Total de reportes activos creados por el usuario
    reportes_activos = db.query(Report).filter(
        Report.user_id == current_user.id,
        Report.deleted_at.is_(None)
    ).count()

    # 3. Confirmaciones emitidas (votos 'confirmado')
    confirmaciones_emitidas = db.query(Confirmation).filter(
        Confirmation.user_id == current_user.id,
        Confirmation.voto == 'confirmado'
    ).count()

    # 4. Reputación: confirmaciones recibidas en reportes propios activos (votos 'confirmado')
    reputacion = db.query(Confirmation).join(
        Report, Confirmation.report_id == Report.id
    ).filter(
        Report.user_id == current_user.id,
        Report.deleted_at.is_(None),
        Confirmation.voto == 'confirmado'
    ).count()

    # 5. Obtener insignias del usuario
    badges_db = db.query(
        Badge.id,
        Badge.nombre,
        Badge.descripcion,
        Badge.icono_url,
        UserBadge.obtenido_at
    ).join(
        UserBadge, UserBadge.badge_id == Badge.id
    ).filter(
        UserBadge.user_id == current_user.id
    ).order_by(
        UserBadge.obtenido_at.desc()
    ).all()

    insignias = [
        UserBadgeOut(
            id=b.id,
            nombre=b.nombre,
            descripcion=b.descripcion,
            icono_url=b.icono_url,
            obtenido_at=b.obtenido_at
        )
        for b in badges_db
    ]

    return ProfileStatsOut(
        antiguedad_dias=dias,
        antiguedad_meses=meses,
        antiguedad_texto=antiguedad_texto,
        reportes_activos=reportes_activos,
        confirmaciones_emitidas=confirmaciones_emitidas,
        reputacion=reputacion,
        insignias=insignias
    )
