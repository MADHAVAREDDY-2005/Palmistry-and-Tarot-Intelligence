"""
Sends the signup verification code by email.

If SMTP credentials aren't configured in .env yet (e.g. during local
development before you've set up a Gmail app password), this falls back to
printing the code to the server console instead of failing - so you can
still test the registration flow without email set up.
"""

import smtplib
from email.mime.text import MIMEText

from . import config


def send_verification_email(to_email: str, full_name: str, code: str) -> bool:
    if not config.SMTP_USERNAME or not config.SMTP_PASSWORD:
        print(f"\n[DEV MODE - no SMTP configured] Verification code for {to_email}: {code}\n")
        return True

    subject = "Verify your email - Palmistry & Tarot Platform"
    body = (
        f"Hi {full_name},\n\n"
        f"Your verification code is: {code}\n\n"
        "This code expires in 15 minutes. Enter it on the verification page to "
        "activate your account.\n\n"
        "If you didn't sign up for this, you can ignore this email."
    )

    message = MIMEText(body)
    message["Subject"] = subject
    message["From"] = f"{config.SMTP_FROM_NAME} <{config.SMTP_FROM_EMAIL}>"
    message["To"] = to_email

    try:
        with smtplib.SMTP(config.SMTP_HOST, config.SMTP_PORT) as server:
            server.starttls()
            server.login(config.SMTP_USERNAME, config.SMTP_PASSWORD)
            server.sendmail(config.SMTP_FROM_EMAIL, [to_email], message.as_string())
        return True
    except Exception as e:
        print(f"Failed to send verification email to {to_email}: {e}")
        return False