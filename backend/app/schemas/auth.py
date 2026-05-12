from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional
from uuid import UUID
from datetime import datetime

class UserCreate(BaseModel):
    nombre: str = Field(..., max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=50)
    sector_residencia: Optional[str] = Field(None, max_length=100)
    acepta_terminos: bool = Field(..., description="Debe aceptar la LOPDP para registrarse")

    @property
    def check_password(self):
        # Validación extra: al menos una mayúscula y un número (RF-1.1)
        import re
        if not re.search(r"[A-Z]", self.password):
            return False
        if not re.search(r"\d", self.password):
            return False
        return True

class UserOut(BaseModel):
    id: UUID
    nombre: str
    email: EmailStr
    foto_url: Optional[str] = None
    sector_residencia: Optional[str] = None
    rol: str
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., max_length=50)

class GoogleAuth(BaseModel):
    id_token: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

    @validator('new_password')
    def check_password(cls, v):
        if len(v) < 8 or len(v) > 50:
            raise ValueError('La contraseña debe tener entre 8 y 50 caracteres')
        if not any(char.isdigit() for char in v):
            raise ValueError('La contraseña debe contener al menos un número')
        if not any(char.isupper() for char in v):
            raise ValueError('La contraseña debe contener al menos una letra mayúscula')
        return v

