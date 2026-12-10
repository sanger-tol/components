"""Add webapp.description

Revision ID: 9e2cd7dac367
Revises: a15eaa5a3efa
Create Date: 2026-12-08 12:30:09.692534

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '9e2cd7dac367'
down_revision = 'a15eaa5a3efa'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        'data_source_instance',
        sa.Column(
            'description',
            sa.String(),
            nullable=False,
            server_default=sa.text("''")
        )
    )
    op.add_column(
        'web_app',
        sa.Column(
            'description',
            sa.String(),
            nullable=False,
            server_default=sa.text("''")
        )
    )
    op.add_column(
        'web_app',
        sa.Column(
            'default_roles',
            sa.JSON(),
            nullable=False,
            server_default=sa.text("'{}'")
        )
    )

def downgrade() -> None:
    op.drop_column('data_source_instance', 'description')
    op.drop_column('web_app', 'description')
    op.drop_column('web_app', 'default_roles')