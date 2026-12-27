
from datetime import date
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field


# Asset schemas

class AssetResponse(BaseModel):
    id: int
    name: str
    symbol: str
    asset_type: str
    sector: str | None
    current_price: Decimal

    model_config = ConfigDict(from_attributes=True)


# Transaction schemas

class TransactionCreate(BaseModel):
    asset_id: int
    transaction_type: str
    transaction_date: date
    quantity: Decimal = Field(gt=0)
    price: Decimal = Field(gt=0)
    charges: Decimal = Field(default=Decimal("0"), ge=0)


class TransactionResponse(BaseModel):
    id: int
    asset_id: int
    transaction_type: str
    transaction_date: date
    quantity: Decimal
    price: Decimal
    charges: Decimal

    model_config = ConfigDict(from_attributes=True)
