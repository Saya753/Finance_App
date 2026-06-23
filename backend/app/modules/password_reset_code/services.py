import random
import secrets
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.password_reset_code import PasswordResetCode
from app.models.user import User
from app.core.security import hash_password

RESET_TOKEN_EXPIRE_MINUTES = 30

def generate_6_digit_code():
    return f"{random.randint(100000, 999999)}"

def create_reset_token(db: Session, user: User):
    # invalidate old tokens
    db.query(PasswordResetCode).filter(
        PasswordResetCode.user_id == user.id,
        PasswordResetCode.is_used == False  
    ).update({"is_used": True})  

    token = generate_6_digit_code()

    expires_at = datetime.utcnow() + timedelta(minutes=RESET_TOKEN_EXPIRE_MINUTES)

    reset_token = PasswordResetCode(
        user_id=user.id,
        code=token,  
        expires_at=expires_at,
        is_used=False,  
    )

    db.add(reset_token)
    db.commit()
    db.refresh(reset_token)
    
    print("\n===========================")
    print(f"Reset code for {user.email}: {token}")
    print("===========================\n")

    return token

def get_valid_token(db: Session, email: str, code: str):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    reset_token = db.query(PasswordResetCode).filter(
        PasswordResetCode.user_id == user.id,
        PasswordResetCode.code == code,
        PasswordResetCode.is_used == False,
        PasswordResetCode.expires_at > datetime.utcnow()
    ).first()

    if not reset_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid, expired or used reset code"
        )
    return reset_token
# def get_valid_token(db: Session, token: str):
#     reset_token = db.query(PasswordResetCode).filter(
#         PasswordResetCode.token == token
#     ).first()

#     if not reset_token:
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Invalid token",
#         )

#     if reset_token.used:
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Token already used",
#         )

#     if reset_token.expires_at < datetime.utcnow():
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Token expired",
#         )

#     return reset_token

def reset_password(db: Session, email: str, code: str, new_password: str):
    reset_token = get_valid_token(db, email=email, code=code)
    
    if not reset_token:
            raise HTTPException(status_code=400, detail="Invalid or expired reset code")
    
    user = db.query(User).filter(User.id == reset_token.user_id).first()
    if not user:raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    user.hashed_password = hash_password(new_password)
    db.commit()
    db.refresh(user)

    return {"message": "Password reset successful"}










# import random
# from datetime import datetime, timedelta
# from sqlalchemy.orm import Session
# from fastapi import HTTPException, status
# from app.models.password_reset_code import PasswordResetCode
# from app.models.user import User
# from app.core.security import hash_password

# RESET_TOKEN_EXPIRE_MINUTES = 30

# def create_reset_token(db: Session, user: User):
#     # غیرفعال کردن کدهای قبلی کاربر (استفاده از is_used به جای used)
#     db.query(PasswordResetCode).filter(
#         PasswordResetCode.user_id == user.id,
#         PasswordResetCode.is_used == False
#     ).update({"is_used": True})

#     # تولید کد ۶ رقمی
#     code = str(random.randint(100000, 999999))
    
#     # چاپ کد در کنسول
#     print(f"Password Reset Code for user {user.email}: {code}")

#     expires_at = datetime.utcnow() + timedelta(minutes=RESET_TOKEN_EXPIRE_MINUTES)

#     # ایجاد رکورد جدید در دیتابیس بر اساس فیلدهای مدل شما
#     reset_token = PasswordResetCode(
#         user_id=user.id,
#         code=code,           # تغییر token به code
#         expires_at=expires_at,
#         is_used=False,       # تغییر used به is_used
#     )

#     db.add(reset_token)
#     db.commit()
#     db.refresh(reset_token)

#     return code

# def get_valid_token(db: Session, code: str):
#     # کوئری بر اساس فیلد code
#     reset_record = db.query(PasswordResetCode).filter(
#         PasswordResetCode.code == code
#     ).first()

#     if not reset_record:
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Invalid code",
#         )

#     if reset_record.is_used:
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Code already used",
#         )

#     if reset_record.expires_at < datetime.utcnow():
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Code expired",
#         )

#     return reset_record

# def reset_password(db: Session, code: str, new_password: str):
#     # دریافت رکورد کد تایید
#     reset_record = get_valid_token(db, code)
    
#     # پیدا کردن کاربر
#     user = db.query(User).filter(User.id == reset_record.user_id).first()

#     if not user:
#         raise HTTPException(
#             status_code=status.HTTP_404_NOT_FOUND,
#             detail="User not found",
#         )

#     # به‌روزرسانی رمز عبور
#     user.hashed_password = hash_password(new_password)

#     # مارک کردن کد به عنوان استفاده شده
#     reset_record.is_used = True

#     db.commit()

#     return {"message": "Password reset successful"}
