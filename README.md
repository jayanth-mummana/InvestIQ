# InvestIQ - Investment Portfolio Tracker

A simple web application to track and manage personal investments.

Users can view their portfolio, monitor their holdings, record buy and sell transactions, and track their investment performance.

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Python (FastAPI)
- Database: SQLite
- ORM: SQLAlchemy
- Charts: Chart.js

## Features

- Portfolio dashboard with investment summary.
- View current holdings and their returns.
- Record buy and sell transactions.
- View transaction history.
- Visualise portfolio allocation and performance.

## Project Structure

- `backend/` – Backend code and database logic.
- `frontend/` – HTML, CSS and JavaScript files.
- `database/` – SQLite database.

## Running Locally

Install the required packages:

```bash
pip install -r requirements.txt
```

Start the application:

```bash
uvicorn backend.main:app --reload
```

API documentation: http://127.0.0.1:8000/docs

---

A personal project built to explore web development, backend development, and database management.
