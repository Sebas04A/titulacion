from fastapi import APIRouter
from datetime import datetime

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check():
    """Endpoint de verificación de estado del servidor."""
    return {
        "status": "ok",
        "service": "Reportes Ciudadanos Quito API",
        "timestamp": datetime.utcnow().isoformat(),
    }
