AI Stock Signals - Backend

Quickstart

1) Create and activate a venv (Windows PowerShell):

   python -m venv .venv
   .venv\Scripts\Activate.ps1

2) Install deps:

   pip install -r requirements.txt

3) Run API (auto-reload):

   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

Endpoints

- GET /health → status OK
- POST /train { ticker, period="1y", interval="1d" }
- POST /predict { ticker, period?, interval?, threshold? }
- GET /prices?ticker=...&period=6mo&interval=1d
- POST /explain { ticker, prediction, probability_up, period?, interval? }

Models are stored in app/storage as <TICKER>_model.pkl.


