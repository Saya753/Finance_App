"""add title to transaction

Revision ID: 7f8052b8fcd7
Revises: 11234b60f93a
Create Date: 2026-06-22 23:38:47.643450

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '7f8052b8fcd7'
down_revision: Union[str, Sequence[str], None] = '11234b60f93a'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column(
        "transactions",
        sa.Column("title", sa.String(length=255), nullable=True),
    )
    op.execute("UPDATE transactions SET title = 'بدون عنوان' WHERE title IS NULL")


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column("transactions", "title")
