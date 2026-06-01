import logging
from sqlalchemy.orm import Session
from app.models.reports import Report
from app.models.confirmations import Confirmation
from app.models.badges import Badge, UserBadge

logger = logging.getLogger(__name__)

def recalcular_badges(user_id, db: Session):
    """
    Compara los hitos del usuario contra el catálogo de insignias y le otorga
    idempotentemente las que falten si cumple los requisitos (RF-7.2).
    """
    try:
        # 1. Obtener todas las insignias del catálogo
        all_badges = db.query(Badge).all()
        
        # 2. Obtener IDs de las insignias que el usuario ya tiene
        existing_badge_ids = {
            ub.badge_id for ub in db.query(UserBadge.badge_id).filter(UserBadge.user_id == user_id).all()
        }
        
        # 3. Calcular en caliente las estadísticas del usuario necesarias
        # - Reportes activos creados por el usuario
        reportes_activos_qty = db.query(Report).filter(
            Report.user_id == user_id,
            Report.deleted_at.is_(None)
        ).count()
        
        # - Confirmaciones emitidas (voto='confirmado')
        confirmaciones_emitidas_qty = db.query(Confirmation).filter(
            Confirmation.user_id == user_id,
            Confirmation.voto == 'confirmado'
        ).count()
        
        # - Confirmaciones recibidas (voto='confirmado', en reportes activos propios)
        confirmaciones_recibidas_qty = db.query(Confirmation).join(
            Report, Confirmation.report_id == Report.id
        ).filter(
            Report.user_id == user_id,
            Report.deleted_at.is_(None),
            Confirmation.voto == 'confirmado'
        ).count()
        
        nuevas_insignias = []
        
        # 4. Evaluar cada insignia
        for badge in all_badges:
            if badge.id in existing_badge_ids:
                continue
            
            requisito_cumplido = False
            if badge.requisito_tipo == 'reportes_activos':
                requisito_cumplido = reportes_activos_qty >= badge.requisito_cantidad
            elif badge.requisito_tipo == 'confirmaciones_emitidas':
                requisito_cumplido = confirmaciones_emitidas_qty >= badge.requisito_cantidad
            elif badge.requisito_tipo == 'confirmaciones_recibidas':
                requisito_cumplido = confirmaciones_recibidas_qty >= badge.requisito_cantidad
                
            if requisito_cumplido:
                # Otorga el badge
                ub = UserBadge(user_id=user_id, badge_id=badge.id)
                db.add(ub)
                nuevas_insignias.append(badge)
                
        # 5. Persistir si hay nuevos badges
        if nuevas_insignias:
            db.commit()
            for badge in nuevas_insignias:
                logger.info(f"🏆 Usuario {user_id} ha ganado la insignia: {badge.nombre} ({badge.icono_url})")
                
        return nuevas_insignias
        
    except Exception as e:
        logger.error(f"Error al recalcular badges para usuario {user_id}: {str(e)}")
        db.rollback()
        return []
