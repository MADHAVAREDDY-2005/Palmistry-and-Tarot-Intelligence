# """
# Sends the signup verification code by email using Brevo's HTTP API.

# If BREVO_API_KEY isn't configured in .env yet (e.g. during local
# development before you've set up Brevo), this falls back to
# printing the code to the server console instead of failing - so you can
# still test the registration flow without email set up.
# """

# import httpx

# from . import config


# def send_verification_email(to_email: str, full_name: str, code: str) -> bool:
#     if not config.BREVO_API_KEY:
#         print(f"\n[DEV MODE - no Brevo API key configured] Verification code for {to_email}: {code}\n")
#         return True

#     subject = "Verify your email - Palmistry & Tarot Platform"
#     text_body = (
#         f"Hi {full_name},\n\n"
#         f"Your verification code is: {code}\n\n"
#         "This code expires in 15 minutes. Enter it on the verification page to "
#         "activate your account.\n\n"
#         "If you didn't sign up for this, you can ignore this email."
#     )
#     html_body = (
#         f"<p>Hi {full_name},</p>"
#         f"<p>Your verification code is: <strong>{code}</strong></p>"
#         "<p>This code expires in 15 minutes. Enter it on the verification page to "
#         "activate your account.</p>"
#         "<p>If you didn't sign up for this, you can ignore this email.</p>"
#     )

#     try:
#         response = httpx.post(
#             "https://api.brevo.com/v3/smtp/email",
#             headers={
#                 "api-key": config.BREVO_API_KEY,
#                 "Content-Type": "application/json",
#                 "Accept": "application/json",
#             },
#             json={
#                 "sender": {
#                     "name": "Palmistry & Tarot Platform",
#                     "email": config.BREVO_SENDER_EMAIL,
#                 },
#                 "to": [{"email": to_email, "name": full_name}],
#                 "subject": subject,
#                 "textContent": text_body,
#                 "htmlContent": html_body,
#             },
#             timeout=10,
#         )
#         response.raise_for_status()
#         return True
#     except Exception as e:
#         print(f"Failed to send verification email to {to_email}: {e}")
#         return False


"""
Sends signup verification codes and password reset codes by email using
Brevo's HTTP API.

If BREVO_API_KEY isn't configured in .env yet (e.g. during local
development before you've set up Brevo), this falls back to
printing the code to the server console instead of failing - so you can
still test the registration/reset flow without email set up.
"""

import httpx

from . import config


def _send_email(to_email: str, subject: str, text_body: str, html_body: str) -> bool:
    if not config.BREVO_API_KEY:
        print(f"\n[DEV MODE - no Brevo API key configured] Email to {to_email}:\n{text_body}\n")
        return True

    try:
        response = httpx.post(
            "https://api.brevo.com/v3/smtp/email",
            headers={
                "api-key": config.BREVO_API_KEY,
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            json={
                "sender": {
                    "name": "Palmistry & Tarot Platform",
                    "email": config.BREVO_SENDER_EMAIL,
                },
                "to": [{"email": to_email}],
                "subject": subject,
                "textContent": text_body,
                "htmlContent": html_body,
            },
            timeout=10,
        )
        response.raise_for_status()
        return True
    except Exception as e:
        print(f"Failed to send email to {to_email}: {e}")
        return False


def send_verification_email(to_email: str, full_name: str, code: str) -> bool:
    subject = "Verify your email - Palmistry & Tarot Platform"
    text_body = (
        f"Hi {full_name},\n\n"
        f"Your verification code is: {code}\n\n"
        "This code expires in 15 minutes. Enter it on the verification page to "
        "activate your account.\n\n"
        "If you didn't sign up for this, you can ignore this email."
    )
    html_body = (
        f"<p>Hi {full_name},</p>"
        f"<p>Your verification code is: <strong>{code}</strong></p>"
        "<p>This code expires in 15 minutes. Enter it on the verification page to "
        "activate your account.</p>"
        "<p>If you didn't sign up for this, you can ignore this email.</p>"
    )
    return _send_email(to_email, subject, text_body, html_body)


def send_password_reset_email(to_email: str, full_name: str, code: str) -> bool:
    subject = "Reset your password - Palmistry & Tarot Platform"
    text_body = (
        f"Hi {full_name},\n\n"
        f"Your password reset code is: {code}\n\n"
        "This code expires in 15 minutes. Enter it on the reset password page to "
        "choose a new password.\n\n"
        "If you didn't request this, you can safely ignore this email - "
        "your password will not be changed."
    )
    html_body = (
        f"<p>Hi {full_name},</p>"
        f"<p>Your password reset code is: <strong>{code}</strong></p>"
        "<p>This code expires in 15 minutes. Enter it on the reset password page to "
        "choose a new password.</p>"
        "<p>If you didn't request this, you can safely ignore this email - "
        "your password will not be changed.</p>"
    )
    return _send_email(to_email, subject, text_body, html_body)