from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from app.config import settings
from app.api import health

app = FastAPI(
    title="Reportes Ciudadanos Quito API",
    description="API REST para la PWA de reportes ciudadanos del DMQ",
    version="0.1.0",
)

# Rate Limiting
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS
origins = [o.strip() for o in settings.CORS_ORIGINS.split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(health.router, prefix="/api")
from app.api import auth, geo, reports, users
app.include_router(auth.router, prefix="/api")
app.include_router(geo.router, prefix="/api/geo")
app.include_router(reports.router, prefix="/api")
app.include_router(users.router, prefix="/api")

