from sqlalchemy.orm import Session
from app.modules.users.models import User


class AdminRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_users(self):
        return self.db.query(User).order_by(User.id.desc()).all()

    def get_user_by_id(self, user_id: int):
        return self.db.query(User).filter(User.id == user_id).first()

    def delete_user(self, user: User):
        self.db.delete(user)
        self.db.commit()
        return True

    def update_user_status(self, user: User, is_active: bool):
        user.is_active = is_active
        self.db.commit()
        self.db.refresh(user)
        return user

    def count_total_users(self):
        return self.db.query(User).count()

    def count_active_users(self):
        return self.db.query(User).filter(User.is_active == True).count()

    def count_inactive_users(self):
        return self.db.query(User).filter(User.is_active == False).count()

    def count_verified_users(self):
        return self.db.query(User).filter(User.is_verified == True).count()
