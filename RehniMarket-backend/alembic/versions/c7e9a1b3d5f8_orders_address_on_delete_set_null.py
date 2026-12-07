"""orders.address_id ON DELETE SET NULL (H-06)

La FK `orders.address_id` se creó sin `ondelete`, así que borrar una dirección ya usada en un
pedido violaba la restricción y la API respondía 500. El pedido guarda desde su creación una
copia de la dirección en las columnas `delivery_*`, que es la que se muestra en el historial;
por eso, al borrar la dirección, basta con soltar el enlace. La FK se conserva (no quedan
referencias huérfanas) y no se borra ni modifica ningún pedido.

Revision ID: c7e9a1b3d5f8
Revises: b6d8f0a2c4e6
Create Date: 2026-12-06 23:45:00.000000

"""
from typing import Sequence, Union

from alembic import op

revision: str = "c7e9a1b3d5f8"
down_revision: Union[str, Sequence[str], None] = "b6d8f0a2c4e6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

_FK_NAME = "orders_address_id_fkey"


def upgrade() -> None:
    op.drop_constraint(_FK_NAME, "orders", type_="foreignkey")
    op.create_foreign_key(
        _FK_NAME, "orders", "addresses", ["address_id"], ["id"], ondelete="SET NULL"
    )


def downgrade() -> None:
    op.drop_constraint(_FK_NAME, "orders", type_="foreignkey")
    op.create_foreign_key(_FK_NAME, "orders", "addresses", ["address_id"], ["id"])
