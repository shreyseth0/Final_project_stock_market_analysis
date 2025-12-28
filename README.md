AI Stock Signals - Full Stack

What it does

- Trains a simple ML classifier on price features to predict next-day direction.
- Provides API endpoints to train, predict, fetch prices, and explain predictions.
- Frontend to input ticker, see chart, run train/predict, and view explanation.

Project layout

- backend/ (FastAPI + scikit-learn)
- frontend/ (Vite + React + Recharts)

Prereqs

- Python 3.10+
- Node.js 18+

Backend setup (Windows PowerShell)

1) cd backend
2) python -m venv .venv
3) .venv\Scripts\Activate.ps1
4) pip install -r requirements.txt
5) uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

Frontend setup (Windows PowerShell)

1) cd frontend
2) npm install
3) npm run dev

Configure frontend to point to backend (optional)

- Default base URL is http://localhost:8000
- To change: create frontend/.env and set VITE_API_URL=http://YOUR_HOST:8000

Basic flow

1) Open http://localhost:5173
2) Enter a ticker (e.g., AAPL)
3) Click Train (first time)
4) Click Predict → shows Bullish/Bearish and probability
5) Click Explain → simple English explanation (rule-based unless OPENAI_API_KEY is set in backend env)

Notes

- Price data is fetched via yfinance in the backend; models are stored under backend/app/storage.
- For real LLMs, set OPENAI_API_KEY (and replace the placeholder llm service with a real call).


