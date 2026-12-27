
from decimal import Decimal

from backend.models import Asset, Transaction


def calculate_holdings(db):
    assets = db.query(Asset).all()

    transactions = (
        db.query(Transaction)
        .order_by(Transaction.transaction_date, Transaction.id)
        .all()
    )

    holdings = {}

    for asset in assets:
        holdings[asset.id] = {
            "asset_id": asset.id,
            "name": asset.name,
            "symbol": asset.symbol,
            "asset_type": asset.asset_type,
            "current_price": asset.current_price,
            "quantity": Decimal("0"),
            "total_cost": Decimal("0"),
            "realized_pnl": Decimal("0")
        }

    for transaction in transactions:
        holding = holdings[transaction.asset_id]

        if transaction.transaction_type == "BUY":
            holding["quantity"] += transaction.quantity
            holding["total_cost"] += (
                transaction.quantity * transaction.price
                + transaction.charges
            )

        elif transaction.transaction_type == "SELL":
            average_cost = (
                holding["total_cost"] / holding["quantity"]
            )

            cost_removed = average_cost * transaction.quantity

            sale_proceeds = (
                transaction.quantity * transaction.price
                - transaction.charges
            )

            holding["realized_pnl"] += sale_proceeds - cost_removed
            holding["quantity"] -= transaction.quantity
            holding["total_cost"] -= cost_removed

    for holding in holdings.values():
        quantity = holding["quantity"]
        total_cost = holding["total_cost"]

        holding["average_cost"] = (
            total_cost / quantity if quantity > 0 else Decimal("0")
        )

        holding["current_value"] = quantity * holding["current_price"]
        holding["unrealized_pnl"] = holding["current_value"] - total_cost

    return list(holdings.values())
