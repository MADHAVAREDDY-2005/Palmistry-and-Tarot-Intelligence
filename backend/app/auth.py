# import random
# from datetime import datetime, timedelta, timezone

# import jwt
# from fastapi import APIRouter, Depends, Header, HTTPException
# from passlib.context import CryptContext
# from sqlalchemy.orm import Session

# from . import config
# from .database import get_db
# from .email_utils import send_verification_email
# from .models import User
# from .schemas import (
#     ResendVerificationRequest,
#     UserCreate,
#     UserLogin,
#     UserUpdate,
#     VerifyEmailRequest,
# )

# router = APIRouter()

# pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# VERIFICATION_CODE_VALID_MINUTES = 15


# # --- JWT helpers ---

# def create_access_token(data: dict) -> str:
#     to_encode = data.copy()
#     expire = datetime.now(timezone.utc) + timedelta(minutes=config.JWT_EXPIRE_MINUTES)
#     to_encode.update({"exp": expire})
#     return jwt.encode(to_encode, config.JWT_SECRET_KEY, algorithm=config.JWT_ALGORITHM)


# def get_current_user(
#     authorization: str = Header(None),
#     db: Session = Depends(get_db),
# ) -> User:
#     if not authorization or not authorization.startswith("Bearer "):
#         raise HTTPException(status_code=401, detail="Not authenticated")

#     token = authorization.split(" ", 1)[1]

#     try:
#         payload = jwt.decode(token, config.JWT_SECRET_KEY, algorithms=[config.JWT_ALGORITHM])
#     except jwt.ExpiredSignatureError:
#         raise HTTPException(status_code=401, detail="Session expired. Please log in again.")
#     except jwt.InvalidTokenError:
#         raise HTTPException(status_code=401, detail="Invalid authentication token.")

#     email = payload.get("sub")
#     user = db.query(User).filter(User.email == email).first()

#     if not user:
#         raise HTTPException(status_code=401, detail="User not found.")

#     return user


# def require_self_or_admin(target_email: str, current_user: User):
#     if current_user.role != "Administrator" and current_user.email.lower() != target_email.lower():
#         raise HTTPException(status_code=403, detail="You can only access your own data.")


# def _generate_code() -> str:
#     return f"{random.randint(0, 999999):06d}"


# # --- Registration & verification ---

# @router.post("/register")
# def register(user: UserCreate, db: Session = Depends(get_db)):
#     email_normalized = user.email.lower()

#     existing_user = db.query(User).filter(User.email == email_normalized).first()
#     if existing_user:
#         raise HTTPException(status_code=400, detail="Email already registered")

#     hashed_password = pwd_context.hash(user.password)
#     code = _generate_code()
#     expires_at = datetime.now(timezone.utc) + timedelta(minutes=VERIFICATION_CODE_VALID_MINUTES)

#     new_user = User(
#         full_name=user.full_name,
#         email=email_normalized,
#         password=hashed_password,
#         role=user.role,
#         is_verified=False,
#         verification_code=code,
#         verification_code_expires_at=expires_at,
#     )

#     db.add(new_user)
#     db.commit()
#     db.refresh(new_user)

#     send_verification_email(new_user.email, new_user.full_name, code)

#     return {
#         "message": "Registered! Check your email for a verification code before logging in.",
#         "email": new_user.email,
#     }


# @router.post("/verify-email")
# def verify_email(payload: VerifyEmailRequest, db: Session = Depends(get_db)):
#     email_normalized = payload.email.lower()
#     user = db.query(User).filter(User.email == email_normalized).first()

#     if not user:
#         raise HTTPException(status_code=404, detail="User not found")

#     if user.is_verified:
#         return {"message": "Email already verified. You can log in."}

#     if not user.verification_code or user.verification_code != payload.code:
#         raise HTTPException(status_code=400, detail="Incorrect verification code.")

#     expires_at = user.verification_code_expires_at
#     if expires_at and expires_at.tzinfo is None:
#         expires_at = expires_at.replace(tzinfo=timezone.utc)

#     if not expires_at or expires_at < datetime.now(timezone.utc):
#         raise HTTPException(status_code=400, detail="This code has expired. Please request a new one.")

#     user.is_verified = True
#     user.verification_code = None
#     user.verification_code_expires_at = None
#     db.commit()

#     return {"message": "Email verified! You can now log in."}


# @router.post("/resend-verification")
# def resend_verification(payload: ResendVerificationRequest, db: Session = Depends(get_db)):
#     email_normalized = payload.email.lower()
#     user = db.query(User).filter(User.email == email_normalized).first()

#     if not user:
#         raise HTTPException(status_code=404, detail="User not found")

#     if user.is_verified:
#         return {"message": "Email already verified. You can log in."}

#     code = _generate_code()
#     user.verification_code = code
#     user.verification_code_expires_at = datetime.now(timezone.utc) + timedelta(
#         minutes=VERIFICATION_CODE_VALID_MINUTES
#     )
#     db.commit()

#     send_verification_email(user.email, user.full_name, code)

#     return {"message": "A new verification code has been sent to your email."}


# # --- Login ---

# @router.post("/login")
# def login(user: UserLogin, db: Session = Depends(get_db)):
#     email_normalized = user.email.lower()
#     db_user = db.query(User).filter(User.email == email_normalized).first()

#     if not db_user:
#         raise HTTPException(status_code=400, detail="Invalid email")

#     if not pwd_context.verify(user.password, db_user.password):
#         raise HTTPException(status_code=400, detail="Invalid password")

#     if user.role != db_user.role:
#         raise HTTPException(status_code=400, detail="You selected the wrong role.")

#     if not db_user.is_verified:
#         raise HTTPException(
#             status_code=403,
#             detail="Please verify your email before logging in. Check your inbox for the code.",
#         )

#     access_token = create_access_token(data={"sub": db_user.email, "role": db_user.role})

#     return {
#         "message": "Login Successful",
#         "access_token": access_token,
#         "token_type": "bearer",
#         "user": db_user.full_name,
#         "email": db_user.email,
#         "role": db_user.role,
#     }


# # --- Profile (now requires a valid token, and only the owner or an admin can access it) ---

# @router.get("/profile/{email}")
# def get_profile(
#     email: str,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user),
# ):
#     require_self_or_admin(email, current_user)

#     user = db.query(User).filter(User.email == email.lower()).first()

#     if not user:
#         raise HTTPException(status_code=404, detail="User not found")

#     return {
#         "full_name": user.full_name,
#         "email": user.email,
#         "role": user.role,
#         "phone": user.phone,
#         "gender": user.gender,
#         "date_of_birth": user.date_of_birth,
#         "birth_time": user.birth_time,
#         "birth_place": user.birth_place,
#         "dominant_hand": user.dominant_hand,
#         "life_focus": user.life_focus,
#         "reading_style": user.reading_style,
#     }


# @router.put("/profile/{email}")
# def update_profile(
#     email: str,
#     updated_user: UserUpdate,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user),
# ):
#     require_self_or_admin(email, current_user)

#     user = db.query(User).filter(User.email == email.lower()).first()

#     if not user:
#         raise HTTPException(status_code=404, detail="User not found")

#     user.full_name = updated_user.full_name
#     user.phone = updated_user.phone
#     user.gender = updated_user.gender
#     user.date_of_birth = updated_user.date_of_birth
#     user.birth_time = updated_user.birth_time
#     user.birth_place = updated_user.birth_place
#     user.dominant_hand = updated_user.dominant_hand
#     user.life_focus = updated_user.life_focus
#     user.reading_style = updated_user.reading_style

#     db.commit()

#     return {"message": "Profile updated successfully"}

import random
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import APIRouter, Depends, Header, HTTPException
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from . import config
from .database import get_db
from .email_utils import send_password_reset_email, send_verification_email
from .models import User
from .schemas import (
    ForgotPasswordRequest,
    ResendVerificationRequest,
    ResetPasswordRequest,
    UserCreate,
    UserLogin,
    UserUpdate,
    VerifyEmailRequest,
)

router = APIRouter()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

VERIFICATION_CODE_VALID_MINUTES = 15


# --- JWT helpers ---

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=config.JWT_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, config.JWT_SECRET_KEY, algorithm=config.JWT_ALGORITHM)


def get_current_user(
    authorization: str = Header(None),
    db: Session = Depends(get_db),
) -> User:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")

    token = authorization.split(" ", 1)[1]

    try:
        payload = jwt.decode(token, config.JWT_SECRET_KEY, algorithms=[config.JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Session expired. Please log in again.")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid authentication token.")

    email = payload.get("sub")
    user = db.query(User).filter(User.email == email).first()

    if not user:
        raise HTTPException(status_code=401, detail="User not found.")

    return user


def require_self_or_admin(target_email: str, current_user: User):
    if current_user.role != "Administrator" and current_user.email.lower() != target_email.lower():
        raise HTTPException(status_code=403, detail="You can only access your own data.")


def _generate_code() -> str:
    return f"{random.randint(0, 999999):06d}"


# --- Registration & verification ---

@router.post("/register")
def register(user: UserCreate, db: Session = Depends(get_db)):
    email_normalized = user.email.lower()

    existing_user = db.query(User).filter(User.email == email_normalized).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_password = pwd_context.hash(user.password)
    code = _generate_code()
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=VERIFICATION_CODE_VALID_MINUTES)

    new_user = User(
        full_name=user.full_name,
        email=email_normalized,
        password=hashed_password,
        role=user.role,
        is_verified=False,
        verification_code=code,
        verification_code_expires_at=expires_at,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    send_verification_email(new_user.email, new_user.full_name, code)

    return {
        "message": "Registered! Check your email for a verification code before logging in.",
        "email": new_user.email,
    }


@router.post("/verify-email")
def verify_email(payload: VerifyEmailRequest, db: Session = Depends(get_db)):
    email_normalized = payload.email.lower()
    user = db.query(User).filter(User.email == email_normalized).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.is_verified:
        return {"message": "Email already verified. You can log in."}

    if not user.verification_code or user.verification_code != payload.code:
        raise HTTPException(status_code=400, detail="Incorrect verification code.")

    expires_at = user.verification_code_expires_at
    if expires_at and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if not expires_at or expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="This code has expired. Please request a new one.")

    user.is_verified = True
    user.verification_code = None
    user.verification_code_expires_at = None
    db.commit()

    return {"message": "Email verified! You can now log in."}


@router.post("/resend-verification")
def resend_verification(payload: ResendVerificationRequest, db: Session = Depends(get_db)):
    email_normalized = payload.email.lower()
    user = db.query(User).filter(User.email == email_normalized).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.is_verified:
        return {"message": "Email already verified. You can log in."}

    code = _generate_code()
    user.verification_code = code
    user.verification_code_expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=VERIFICATION_CODE_VALID_MINUTES
    )
    db.commit()

    send_verification_email(user.email, user.full_name, code)

    return {"message": "A new verification code has been sent to your email."}


# --- Forgot / reset password ---

@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    email_normalized = payload.email.lower()
    user = db.query(User).filter(User.email == email_normalized).first()

    # Always return the same message, whether or not the account exists -
    # this avoids revealing which emails are registered.
    generic_message = {
        "message": "If an account exists for that email, a reset code has been sent."
    }

    if not user:
        return generic_message

    code = _generate_code()
    user.verification_code = code
    user.verification_code_expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=VERIFICATION_CODE_VALID_MINUTES
    )
    db.commit()

    send_password_reset_email(user.email, user.full_name, code)

    return generic_message


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    email_normalized = payload.email.lower()
    user = db.query(User).filter(User.email == email_normalized).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if not user.verification_code or user.verification_code != payload.code:
        raise HTTPException(status_code=400, detail="Incorrect or expired reset code.")

    expires_at = user.verification_code_expires_at
    if expires_at and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if not expires_at or expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="This code has expired. Please request a new one.")

    if len(payload.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    user.password = pwd_context.hash(payload.new_password)
    user.verification_code = None
    user.verification_code_expires_at = None
    db.commit()

    return {"message": "Password reset successfully. You can now log in with your new password."}


# --- Login ---

@router.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    email_normalized = user.email.lower()
    db_user = db.query(User).filter(User.email == email_normalized).first()

    if not db_user:
        raise HTTPException(status_code=400, detail="Invalid email")

    if not pwd_context.verify(user.password, db_user.password):
        raise HTTPException(status_code=400, detail="Invalid password")

    if user.role != db_user.role:
        raise HTTPException(status_code=400, detail="You selected the wrong role.")

    if not db_user.is_verified:
        raise HTTPException(
            status_code=403,
            detail="Please verify your email before logging in. Check your inbox for the code.",
        )

    access_token = create_access_token(data={"sub": db_user.email, "role": db_user.role})

    return {
        "message": "Login Successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user": db_user.full_name,
        "email": db_user.email,
        "role": db_user.role,
    }


# --- Profile (now requires a valid token, and only the owner or an admin can access it) ---

@router.get("/profile/{email}")
def get_profile(
    email: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_self_or_admin(email, current_user)

    user = db.query(User).filter(User.email == email.lower()).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
        "phone": user.phone,
        "gender": user.gender,
        "date_of_birth": user.date_of_birth,
        "birth_time": user.birth_time,
        "birth_place": user.birth_place,
        "dominant_hand": user.dominant_hand,
        "life_focus": user.life_focus,
        "reading_style": user.reading_style,
    }


@router.put("/profile/{email}")
def update_profile(
    email: str,
    updated_user: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_self_or_admin(email, current_user)

    user = db.query(User).filter(User.email == email.lower()).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.full_name = updated_user.full_name
    user.phone = updated_user.phone
    user.gender = updated_user.gender
    user.date_of_birth = updated_user.date_of_birth
    user.birth_time = updated_user.birth_time
    user.birth_place = updated_user.birth_place
    user.dominant_hand = updated_user.dominant_hand
    user.life_focus = updated_user.life_focus
    user.reading_style = updated_user.reading_style

    db.commit()

    return {"message": "Profile updated successfully"}