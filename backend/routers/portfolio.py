
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from decimal import Decimal

from backend.database import get_db
from backend.services.calculations import calculate_holdings

router = APIRouter(prefix="/portfolio", tags=["Portfolio"])


@router.get("/holdings")
def get_holdings(db: Session = Depends(get_db)):
    holdings = calculate_holdings(db)

    return [
        holding for holding in holdings
        if holding["quantity"] > 0
    ]


@router.get("/summary")
def get_portfolio_summary(db: Session = Depends(get_db)):
    holdings = calculate_holdings(db)

    total_invested = sum(
        (h["total_cost"] for h in holdings), Decimal("0")
    )

    current_value = sum(
        (h["current_value"] for h in holdings), Decimal("0")
    )

    realized_pnl = sum(
        (h["realized_pnl"] for h in holdings), Decimal("0")
    )

    unrealized_pnl = current_value - total_invested

    return {
        "total_invested": total_invested,
        "current_value": current_value,
        "realized_pnl": realized_pnl,
        "unrealized_pnl": unrealized_pnl,
        "total_pnl": realized_pnl + unrealized_pnl
    }


@router.get("/allocation")
def get_portfolio_allocation(db: Session = Depends(get_db)):
    holdings = calculate_holdings(db)

    allocation = {}

    for holding in holdings:
        if holding["quantity"] <= 0:
            continue

        asset_type = holding["asset_type"]

        allocation[asset_type] = (
            allocation.get(asset_type, Decimal("0"))
            + holding["current_value"]
        )

    total_value = sum(allocation.values(), Decimal("0"))

    return [
        {
            "asset_type": asset_type,
            "value": value,
            "percentage": (
                value / total_value * 100
                if total_value > 0 else Decimal("0")
            )
        }
        for asset_type, value in allocation.items()
    ]
