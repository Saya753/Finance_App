from datetime import datetime

from sqlalchemy.orm import Session

from app.modules.auth.models import RefreshToken
from app.modules.users.models import User

class AuthRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_user_by_id(self, user_id: int):
        return self.db.query(User).filter(User.id == user_id).first()

    def get_user_by_username(self, username: str):
        return self.db.query(User).filter(User.username == username).first()

    def get_user_by_email(self, email: str):
        return self.db.query(User).filter(User.email == email).first()

    def get_user_by_phone_number(self, phone_number: str):
        return self.db.query(User).filter(User.phone_number == phone_number).first()

    def create_user(
        self,
        first_name: str,
        last_name: str,
        username: str,
        phone_number: str,
        email: str,
        hashed_password: str,
    ):
        user = User(
            first_name=first_name,
            last_name=last_name,
            username=username,
            phone_number=phone_number,
            email=email,
            hashed_password=hashed_password,
        )

        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)

        return user

    def create_refresh_token(self, user_id: int, token: str, expires_at: datetime):
        refresh_token = RefreshToken(
            user_id=user_id,
            token=token,
            expires_at=expires_at,
        )

        self.db.add(refresh_token)
        self.db.commit()
        self.db.refresh(refresh_token)

        return refresh_token

    def get_refresh_token(self, token: str):
        return (
            self.db.query(RefreshToken)
            .filter(RefreshToken.token == token)
            .first()
        )

    def revoke_refresh_token(self, token: str):
        refresh_token = self.get_refresh_token(token)

        if not refresh_token:
            return None

        refresh_token.is_revoked = True

        self.db.commit()
        self.db.refresh(refresh_token)

        return refresh_token

    def revoke_all_user_refresh_tokens(self, user_id: int):
        self.db.query(RefreshToken).filter(
            RefreshToken.user_id == user_id,
            RefreshToken.is_revoked == False,
        ).update({"is_revoked": True})

        self.db.commit()

    def update_user_profile(
        self,
        user,
        first_name=None,
        last_name=None,
        username=None,
        phone_number=None,
        email=None,
    ):
        if first_name is not None:
            user.first_name = first_name

        if last_name is not None:
            user.last_name = last_name

        if username is not None:
            user.username = username

        if phone_number is not None:
            user.phone_number = phone_number

        if email is not None:
            user.email = email

        self.db.commit()
        self.db.refresh(user)

        return user

    def deactivate_user(self, user):
        user.is_active = False

        self.db.commit()
        self.db.refresh(user)

        return user

    def delete_user(self, user):
        self.db.delete(user)
        self.db.commit()

        return True
