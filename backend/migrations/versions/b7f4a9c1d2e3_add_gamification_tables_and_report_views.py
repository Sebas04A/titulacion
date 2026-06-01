"""add_gamification_tables_and_report_views

Revision ID: b7f4a9c1d2e3
Revises: 752c63b5e024
Create Date: 2026-06-01 16:00:00.000000

Incremento I8 — Gamificación y Confianza:
- Tablas `badges` y `user_badges` (motor de logros, RF-7.2/7.3).
- Columna `reports.vistas` (contador de impacto, RF-7.4).
- Seed del catálogo inicial de insignias (ADR-015). icono_url = emoji (offline-first).
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b7f4a9c1d2e3'
down_revision: Union[str, None] = '752c63b5e024'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # --- Catálogo de insignias ---
    badges_table = op.create_table(
        'badges',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('nombre', sa.String(length=50), nullable=False),
        sa.Column('descripcion', sa.String(), nullable=False),
        sa.Column('requisito_tipo', sa.String(length=30), nullable=False),
        sa.Column('requisito_cantidad', sa.Integer(), nullable=False),
        sa.Column('icono_url', sa.String(length=20), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('nombre', name='uq_badge_nombre'),
    )

    # --- Insignias ganadas por usuario (M:N con fecha de obtención) ---
    op.create_table(
        'user_badges',
        sa.Column('user_id', sa.UUID(), nullable=False),
        sa.Column('badge_id', sa.Integer(), nullable=False),
        sa.Column('obtenido_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.ForeignKeyConstraint(['badge_id'], ['badges.id'], ),
        sa.PrimaryKeyConstraint('user_id', 'badge_id'),
    )
    op.create_index('idx_user_badges_user', 'user_badges', ['user_id'], unique=False)

    # --- Contador de visualizaciones del reporte (RF-7.4) ---
    op.add_column('reports', sa.Column('vistas', sa.Integer(), server_default='0', nullable=False))

    # --- Seed del catálogo inicial (ADR-015) ---
    op.bulk_insert(
        badges_table,
        [
            {'id': 1, 'nombre': 'Primer Reporte',
             'descripcion': 'Publicaste tu primer reporte. ¡Gracias por sumarte al barrio!',
             'requisito_tipo': 'reportes_activos', 'requisito_cantidad': 1, 'icono_url': '🥇'},
            {'id': 2, 'nombre': 'Vecino Activo',
             'descripcion': 'Llevas 10 reportes activos. Tu barrio te lo agradece.',
             'requisito_tipo': 'reportes_activos', 'requisito_cantidad': 10, 'icono_url': '🏘️'},
            {'id': 3, 'nombre': 'Cartógrafo del Barrio',
             'descripcion': '50 reportes activos. Estás poniendo a Quito en el mapa.',
             'requisito_tipo': 'reportes_activos', 'requisito_cantidad': 50, 'icono_url': '🗺️'},
            {'id': 4, 'nombre': 'Primer Voto',
             'descripcion': 'Confirmaste tu primer reporte de un vecino.',
             'requisito_tipo': 'confirmaciones_emitidas', 'requisito_cantidad': 1, 'icono_url': '🗳️'},
            {'id': 5, 'nombre': 'Guardián del Barrio',
             'descripcion': 'Confirmaste 10 reportes. Ayudas a validar lo que pasa en la calle.',
             'requisito_tipo': 'confirmaciones_emitidas', 'requisito_cantidad': 10, 'icono_url': '🛡️'},
            {'id': 6, 'nombre': 'Validador Confiable',
             'descripcion': '50 confirmaciones emitidas. La comunidad confía en tu criterio.',
             'requisito_tipo': 'confirmaciones_emitidas', 'requisito_cantidad': 50, 'icono_url': '✅'},
            {'id': 7, 'nombre': 'Voz de la Comunidad',
             'descripcion': 'Tus reportes suman 25 confirmaciones de otros vecinos.',
             'requisito_tipo': 'confirmaciones_recibidas', 'requisito_cantidad': 25, 'icono_url': '📣'},
        ],
    )


def downgrade() -> None:
    op.drop_column('reports', 'vistas')
    op.drop_index('idx_user_badges_user', table_name='user_badges')
    op.drop_table('user_badges')
    op.drop_table('badges')
