import jwt
from datetime import datetime, timedelta
from typing import Optional
from passlib.context import CryptContext
from app.config import settings

# Configuración de hashing (BCrypt como se decidió o Argon2 si se prefiere)
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 7

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=ALGORITHM)
    return encoded_jwt

from google.oauth2 import id_token
from google.auth.transport import requests

def verify_google_token(token: str) -> Optional[dict]:
    """
    Verifica el id_token recibido del frontend contra los servidores de Google.
    """
    try:
        idinfo = id_token.verify_oauth2_token(
            token, 
            requests.Request(), 
            settings.GOOGLE_CLIENT_ID,
            clock_skew_in_seconds=7200 # Tolerancia de 2 horas
        )
        return idinfo
    except ValueError as e:
        # Token inválido
        print(f"CRÍTICO - Error al verificar token de Google: {e}")
        print(f"CRÍTICO - Client ID configurado: {settings.GOOGLE_CLIENT_ID}")
        return None

def create_password_reset_token(user_id, current_hash: str) -> str:
    """
    Genera un token temporal para resetear la contraseña.
    Incluye una subcadena del hash actual para que funcione una sola vez.
    """
    expire = datetime.utcnow() + timedelta(hours=1)
    # Extraer los primeros 10 caracteres del hash como firma de seguridad
    hash_signature = current_hash[:10] if current_hash else "nohash"
    
    to_encode = {
        "sub": str(user_id),
        "type": "reset",
        "hash_sig": hash_signature,
        "exp": expire
    }
    encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=ALGORITHM)
    return encoded_jwt

def verify_password_reset_token(token: str) -> Optional[dict]:
    """
    Decodifica el token. El endpoint deberá validar luego si el hash_sig coincide.
    Retorna None si el token es inválido, o un dict con {"expired": True} si expiró.
    """
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[ALGORITHM])
        if payload.get("type") != "reset":
            return None
        return payload
    except jwt.ExpiredSignatureError:
        return {"expired": True}
    except jwt.PyJWTError:
        return None

