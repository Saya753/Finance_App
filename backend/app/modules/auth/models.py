from sqlalchemy import Boolean, Column, DateTime, Integer, String, ForeignKey, Enum, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base
from app.core.base_model import BaseModelMixin
from app.core.enums import OTPPurpose


# class OTPCode(Base, BaseModelMixin):
#     __tablename__ = "otp_codes"

#     user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)

#     phone = Column(String(15), nullable=False, index=True)

#     code_hash = Column(String(255), nullable=False)

#     purpose = Column(
#         Enum(OTPPurpose, native_enum=False),
#         nullable=False,
#         default=OTPPurpose.LOGIN,
#     )

#     attempts = Column(Integer, default=0, nullable=False)

#     max_attempts = Column(Integer, default=5, nullable=False)

#     expires_at = Column(DateTime, nullable=False)

#     consumed_at = Column(DateTime, nullable=True)

#     user = relationship("User", back_populates="otp_codes")


class RefreshToken(Base):
    __tablename__ = "refresh_tokens"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    token = Column(Text, unique=True, index=True, nullable=False)
    is_revoked = Column(Boolean, default=False, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)

    user = relationship("User", back_populates="refresh_tokens")
