
from decimal import Decimal

from fastapi import FastAPI

from backend.database import engine, Base, SessionLocal
from backend import models
from backend.models import Asset
from backend.routers import assets, transactions, portfolio


# Create database tables
Base.metadata.create_all(bind=engine)


# Insert predefined assets if the database is empty
def seed_assets():
    db = SessionLocal()

    try:
        if db.query(Asset).first() is None:
            initial_assets = [
                Asset(name="Reliance Industries", symbol="RELIANCE", asset_type="STOCK", sector="Energy", current_price=Decimal("1250.00")),
                Asset(name="HDFC Bank", symbol="HDFCBANK", asset_type="STOCK", sector="Banking", current_price=Decimal("1700.00")),
                Asset(name="Tata Consultancy Services", symbol="TCS", asset_type="STOCK", sector="IT", current_price=Decimal("3200.00")),
                Asset(name="Infosys", symbol="INFY", asset_type="STOCK", sector="IT", current_price=Decimal("1500.00")),
                Asset(name="ICICI Bank", symbol="ICICIBANK", asset_type="STOCK", sector="Banking", current_price=Decimal("1300.00")),
                Asset(name="ITC", symbol="ITC", asset_type="STOCK", sector="FMCG", current_price=Decimal("400.00")),
                Asset(name="State Bank of India", symbol="SBIN", asset_type="STOCK", sector="Banking", current_price=Decimal("800.00")),
                Asset(name="Larsen & Toubro", symbol="LT", asset_type="STOCK", sector="Infrastructure", current_price=Decimal("3500.00")),

                Asset(name="Nippon India ETF Nifty 50", symbol="NIFTYBEES", asset_type="ETF", sector="Diversified", current_price=Decimal("280.00")),
                Asset(name="Nippon India ETF Gold BeES", symbol="GOLDBEES", asset_type="ETF", sector="Gold", current_price=Decimal("90.00")),

                Asset(name="Parag Parikh Flexi Cap Fund", symbol="PPFAS", asset_type="MUTUAL_FUND", sector="Diversified", current_price=Decimal("85.00")),
                Asset(name="HDFC Nifty 50 Index Fund", symbol="HDFCNIFTY50", asset_type="MUTUAL_FUND", sector="Index", current_price=Decimal("180.00")),

                Asset(name="Government Security 2033", symbol="GSEC2033", asset_type="BOND", sector=None, current_price=Decimal("100.00")),
            ]

            db.add_all(initial_assets)
            db.commit()

    finally:
        db.close()


seed_assets()


# Initialise FastAPI application
app = FastAPI(
    title="Investment Portfolio Tracker",
    description="Backend API for managing an investment portfolio"
)


# Register API routers
app.include_router(assets.router)
app.include_router(transactions.router)
app.include_router(portfolio.router)


@app.get("/")
def home():
    return {"message": "Investment Portfolio Tracker API is running"}
