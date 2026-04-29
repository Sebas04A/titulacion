from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID
from app.database import get_db
from app.models.users import User
from app.schemas.auth import UserCreate, UserOut, Token, UserLogin, GoogleAuth, ForgotPasswordRequest, ResetPasswordRequest
from app.services.auth_service import get_password_hash, create_access_token, verify_password, verify_google_token, create_password_reset_token, verify_password_reset_token
from app.main import limiter
from fastapi import Request

router = APIRouter(prefix="/auth", tags=["Autenticación"])

@router.post("/login", response_model=Token)
@limiter.limit("5/minute")
def login(request: Request, user_in: UserLogin, db: Session = Depends(get_db)):
    """
    Iniciar sesión con email y contraseña.
    Incluye rate limiting para prevenir fuerza bruta (RF-1.3).
    """
    # 1. Buscar usuario
    user = db.query(User).filter(User.email == user_in.email).first()
    
    # 2. Verificar existencia y contraseña
    # Nota: Usamos una respuesta genérica para seguridad (RF-1.3)
    if not user or not verify_password(user_in.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="El correo o la contraseña no son correctos.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # 3. Generar JWT
    access_token = create_access_token(
        data={"sub": str(user.id), "role": user.rol}
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/google", response_model=Token)
def google_auth(google_in: GoogleAuth, db: Session = Depends(get_db)):
    """
    Autenticación federada con Google (RF-1.2).
    Si el usuario no existe, se crea automáticamente.
    """
    # 1. Verificar token con Google
    idinfo = verify_google_token(google_in.id_token)
    if not idinfo:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token de Google inválido"
        )
    
    email = idinfo['email']
    google_sub = idinfo['sub']
    
    # 2. Buscar usuario por google_sub o email
    user = db.query(User).filter(
        (User.google_sub == google_sub) | (User.email == email)
    ).first()
    
    if not user:
        # Crear usuario si no existe
        user = User(
            nombre=idinfo.get('name', email),
            email=email,
            google_sub=google_sub,
            foto_url=idinfo.get('picture'),
            auth_provider="google",
            acepta_terminos=True, # Se asume aceptación al usar SSO en este flujo
            rol="ciudadano"
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    elif user.auth_provider == "local" and not user.google_sub:
        # Vincular cuenta local con Google si coinciden emails
        user.google_sub = google_sub
        user.auth_provider = "google" # Cambiamos a SSO
        if not user.foto_url:
            user.foto_url = idinfo.get('picture')
        db.commit()
        db.refresh(user)

    # 3. Generar JWT propio
    access_token = create_access_token(
        data={"sub": str(user.id), "role": user.rol}
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    # ... (contenido omitido por brevedad en el replacement, pero se mantiene el código previo)
    # 1. Verificar si el usuario ya existe
    user_exists = db.query(User).filter(User.email == user_in.email).first()
    if user_exists:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El correo electrónico ya está registrado."
        )
    
    # 2. Validar aceptación de términos (RF-1.1)
    if not user_in.acepta_terminos:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Debe aceptar los términos y condiciones para registrarse."
        )
    
    # 3. Validar complejidad de contraseña (RF-1.1)
    if not user_in.check_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La contraseña debe contener al menos una mayúscula y un número."
        )

    # 4. Crear el usuario
    db_user = User(
        nombre=user_in.nombre,
        email=user_in.email,
        password_hash=get_password_hash(user_in.password),
        sector_residencia=user_in.sector_residencia,
        acepta_terminos=user_in.acepta_terminos,
        auth_provider="local",
        rol="ciudadano"
    )
    
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    # Generar JWT para auto-login (RF-1.1)
    access_token = create_access_token(
        data={"sub": str(db_user.id), "role": db_user.rol}
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

from app.api.deps import get_current_user

@router.get("/me", response_model=UserOut)
def read_user_me(current_user: User = Depends(get_current_user)):
    """
    Obtener datos del perfil del usuario actual (RF-1.5).
    """
    return current_user

@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
def delete_user_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Eliminar cuenta del usuario actual (Derecho al olvido - LOPDP).
    """
    db.delete(current_user)
    db.commit()
    return None

@router.post("/forgot-password", status_code=status.HTTP_200_OK)
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """
    Inicia el flujo de recuperación de contraseña generando un token stateless.
    """
    user = db.query(User).filter(User.email == req.email).first()
    
    # Por seguridad, siempre devolvemos 200 aunque el correo no exista
    # Esto previene enumeración de correos.
    if user and user.auth_provider == "local":
        reset_token = create_password_reset_token(user.id, user.password_hash)
        
        # En producción esto usaría un servicio de Email (SendGrid, AWS SES)
        # Para la tesis/desarrollo local, imprimimos el link en consola.
        reset_link = f"http://localhost:5173/reset-password?token={reset_token}"
        print(f"\n=======================================================")
        print(f"📧 SIMULACIÓN DE ENVÍO DE CORREO A: {user.email}")
        print(f"Has solicitado restablecer tu contraseña.")
        print(f"Haz clic en el siguiente enlace (válido por 15 mins):")
        print(f"{reset_link}")
        print(f"=======================================================\n")
        
    return {"message": "Si el correo está registrado, recibirás un enlace de recuperación."}

@router.post("/reset-password", status_code=status.HTTP_200_OK)
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    """
    Valida el token stateless y actualiza la contraseña del usuario.
    """
    payload = verify_password_reset_token(req.token)
    if not payload:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El enlace de recuperación es inválido.")
    if payload.get("expired"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El enlace ha expirado. Solicita uno nuevo.")
        
    user_id = payload.get("sub")
    hash_sig = payload.get("hash_sig")
    
    try:
        user = db.query(User).filter(User.id == UUID(user_id)).first()
    except (ValueError, AttributeError):
        raise HTTPException(status_code=400, detail="El enlace de recuperación no es válido.")
    if not user:
        raise HTTPException(status_code=400, detail="El enlace de recuperación no es válido.")
        
    # Validar que el token pertenezca al hash actual (prevención de re-uso)
    current_hash_sig = user.password_hash[:10] if user.password_hash else "nohash"
    if current_hash_sig != hash_sig:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Este enlace ya fue utilizado para cambiar la contraseña."
        )
        
    # Hashear y guardar nueva clave
    user.password_hash = get_password_hash(req.new_password)
    db.commit()
    
    return {"message": "Contraseña actualizada exitosamente."}

