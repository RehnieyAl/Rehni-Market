"""Schemas de login y de la propia cuenta (/auth/me)."""

from typing import Optional

from pydantic import BaseModel, field_validator
from app.schemas.SchemaEmail import NormalizedEmail
from app.schemas.schemaAuth.SchemaRegister import is_ascii_digits


class LoginRequest(BaseModel):
    email: NormalizedEmail
    password: str

class MeProfileResponse(BaseModel):
    email: str
    name: str
    role: str
    tell: str
    profileImagen: str | None = None


class UpdateMeRequest(BaseModel):
    """PATCH parcial sobre la propia cuenta (cualquier rol): nombre, correo y
    teléfono son de la cuenta, no del perfil público de una empresa."""

    fullName: Optional[str] = None
    email: Optional[NormalizedEmail] = None
    tell: Optional[str] = None

    @field_validator("fullName")
    @classmethod
    def validate_full_name(cls, value: Optional[str]):
        if value is None:
            return value

        value = value.strip()

        if len(value) < 3:
            raise ValueError(
                "El nombre debe tener al menos 3 caracteres."
            )

        if len(value) > 60:
            raise ValueError(
                "El nombre no debe exceder los 60 caracteres."
            )

        return value

    @field_validator("tell")
    @classmethod
    def validate_tell(cls, value: Optional[str]):
        if value is None:
            return value

        value = value.strip()

        if not is_ascii_digits(value):
            raise ValueError(
                "El número de teléfono solo puede contener números."
            )

        if len(value) != 10:
            raise ValueError(
                "El número de teléfono debe tener exactamente 10 dígitos."
            )

        return value
