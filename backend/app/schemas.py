# from pydantic import BaseModel, EmailStr


# class UserCreate(BaseModel):
#     full_name: str
#     email: EmailStr
#     password: str
#     role: str


# class UserLogin(BaseModel):
#     email: EmailStr
#     password: str
#     role: str


# class VerifyEmailRequest(BaseModel):
#     email: EmailStr
#     code: str


# class ResendVerificationRequest(BaseModel):
#     email: EmailStr


# class UserUpdate(BaseModel):
#     full_name: str

#     phone: str | None = None

#     gender: str | None = None

#     date_of_birth: str | None = None

#     birth_time: str | None = None

#     birth_place: str | None = None

#     dominant_hand: str | None = None

#     life_focus: str | None = None

#     reading_style: str | None = None


from pydantic import BaseModel, EmailStr


class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    role: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str
    role: str


class VerifyEmailRequest(BaseModel):
    email: EmailStr
    code: str


class ResendVerificationRequest(BaseModel):
    email: EmailStr


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    code: str
    new_password: str


class UserUpdate(BaseModel):
    full_name: str

    phone: str | None = None

    gender: str | None = None

    date_of_birth: str | None = None

    birth_time: str | None = None

    birth_place: str | None = None

    dominant_hand: str | None = None

    life_focus: str | None = None

    reading_style: str | None = None