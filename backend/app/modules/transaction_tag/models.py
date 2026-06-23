from sqlalchemy import ForeignKey, UniqueConstraint, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class TransactionTag(Base):
    __tablename__ = "transaction_tags"

    __table_args__ = (
        UniqueConstraint(
            "transaction_id",
            "tag_id",
            name="uq_transaction_tags_pair",
        ),
        Index("ix_transaction_tags_transaction_tag", "transaction_id", "tag_id"),
    )

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True,
    )

    transaction_id: Mapped[int] = mapped_column(
        ForeignKey("transactions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    tag_id: Mapped[int] = mapped_column(
        ForeignKey("tags.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    transaction = relationship(
        "Transaction",
        backref="transaction_tag_links",
    )

    tag = relationship(
        "Tag",
        backref="transaction_tag_links",
    )
