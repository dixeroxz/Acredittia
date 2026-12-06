import hashlib
import secrets
import uuid
from datetime import datetime, timedelta, timezone

import jwt
from pwdlib import PasswordHash

from .config import settings

pwd = PasswordHash.recommended()


def hash_password(plain: str) -> str:
    return pwd.hash(plain)


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return pwd.verify(plain, hashed)
    except Exception:
        return False


def create_access_token(user_id: uuid.UUID, role: str, company_id: uuid.UUID | None) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "role": role,
        "company_id": str(company_id) if company_id else None,
        "iat": now,
        "exp": now + timedelta(minutes=settings.access_ttl_min),
        "jti": secrets.token_hex(8),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm="HS256")


def decode_access_token(token: str) -> dict:
    return jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])


def new_refresh_token() -> tuple[str, str, datetime]:
    """Devuelve (token_en_claro, hash, expiración)."""
    raw = secrets.token_urlsafe(48)
    h = hashlib.sha256(raw.encode()).hexdigest()
    exp = datetime.now(timezone.utc) + timedelta(days=settings.refresh_ttl_days)
    return raw, h, exp


def hash_refresh(raw: str) -> str:
    return hashlib.sha256(raw.encode()).hexdigest()


def _dv_rut(cuerpo: str) -> str:
    suma, factor = 0, 2
    for c in reversed(cuerpo):
        suma += int(c) * factor
        factor = 2 if factor == 7 else factor + 1
    resto = 11 - (suma % 11)
    return "0" if resto == 11 else "k" if resto == 10 else str(resto)


def clasificar_rut(rut: str) -> tuple[str, str | None]:
    """Clasifica un RUT y, si es válido, lo deja en formato 12.345.678-5.

    Acepta con o sin puntos (`12345678-5`, `12.345.678-5`, `123456785`).
    Devuelve `("ok", canonico)`, `("formato", None)` o `("dv", None)`.
    """
    limpio = rut.strip().replace(".", "").replace(" ", "").upper()
    if "-" in limpio:
        cuerpo, _, dv = limpio.partition("-")
    elif len(limpio) >= 2:
        cuerpo, dv = limpio[:-1], limpio[-1]
    else:
        return "formato", None
    if not cuerpo.isdigit() or not 7 <= len(cuerpo) <= 8 or len(dv) != 1 or dv not in "0123456789K":
        return "formato", None
    if dv.lower() != _dv_rut(cuerpo):
        return "dv", None
    if len(cuerpo) == 7:
        canon = f"{cuerpo[0]}.{cuerpo[1:4]}.{cuerpo[4:7]}-{dv}"
    else:
        canon = f"{cuerpo[0:2]}.{cuerpo[2:5]}.{cuerpo[5:8]}-{dv}"
    return "ok", canon


def validar_rut(rut: str) -> bool:
    """Valida formato 99.999.999-K y dígito verificador (módulo 11)."""
    import re
    if not re.fullmatch(r"\d{1,2}\.\d{3}\.\d{3}-[\dkK]", rut or ""):
        return False
    return clasificar_rut(rut)[0] == "ok"
