"""add deleted_at and es_anonimo to reports

Revision ID: a1b2c3d4e5f6
Revises: fe6a85555bcd
Create Date: 2026-05-28 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a1b2c3d4e5f6'
down_revision: Union[str, None] = 'fe6a85555bcd'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # DT-007: borrado lógico. deleted_at es el único indicador de borrado.
    op.add_column(
        'reports',
        sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True),
    )
    # Modo Anónimo (Eje 1): seudonimato en la capa de presentación.
    op.add_column(
        'reports',
        sa.Column(
            'es_anonimo',
            sa.Boolean(),
            nullable=False,
            server_default=sa.false(),
        ),
    )


def downgrade() -> None:
    op.drop_column('reports', 'es_anonimo')
    op.drop_column('reports', 'deleted_at')
