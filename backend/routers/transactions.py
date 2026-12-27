
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import Asset, Transaction
from backend.schemas import TransactionCreate, TransactionResponse
from backend.services.calculations import calculate_holdings

router = APIRouter(prefix="/transactions", tags=["Transactions"])


@router.post("/", response_model=TransactionResponse)
def create_transaction(
    transaction: TransactionCreate,
    db: Session = Depends(get_db)
):
    transaction_type = transaction.transaction_type.upper()

    if transaction_type not in ["BUY", "SELL"]:
        raise HTTPException(
            status_code=400,
            detail="Transaction type must be BUY or SELL"
        )

    asset = db.query(Asset).filter(
        Asset.id == transaction.asset_id
    ).first()

    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    if transaction_type == "SELL":
        holdings = calculate_holdings(db)

        current_quantity = next(
            (
                h["quantity"] for h in holdings
                if h["asset_id"] == transaction.asset_id
            ),
            0
        )

        if transaction.quantity > current_quantity:
            raise HTTPException(
                status_code=400,
                detail="Insufficient holdings to sell"
            )

    new_transaction = Transaction(
        asset_id=transaction.asset_id,
        transaction_type=transaction_type,
        transaction_date=transaction.transaction_date,
        quantity=transaction.quantity,
        price=transaction.price,
        charges=transaction.charges
    )

    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)

    return new_transaction


@router.get("/", response_model=list[TransactionResponse])
def get_transactions(db: Session = Depends(get_db)):
    return (
        db.query(Transaction)
        .order_by(Transaction.transaction_date.desc(), Transaction.id.desc())
        .all()
    )
