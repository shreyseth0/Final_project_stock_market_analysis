from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import os
from dotenv import load_dotenv

from .schemas import TrainRequest, PredictRequest, PredictResponse, ExplainRequest, ExplainResponse, PricesResponse
from .models.trainer import ModelTrainer
from .models.feature_engineering import fetch_price_history, compute_features
import os
import requests
from .services.llm import generate_explanation

load_dotenv()

app = FastAPI(title="AI Stock Signals API", version="0.1.0")

app.add_middleware(
	CORSMiddleware,
	allow_origins=["*"],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)

trainer = ModelTrainer(model_dir=os.environ.get("MODEL_DIR", os.path.join(os.path.dirname(__file__), "..", "storage")))


@app.get("/health")
def health() -> Dict[str, str]:
	return {"status": "ok"}


@app.post("/train")
def train(req: TrainRequest) -> Dict[str, Any]:
	try:
		prices = fetch_price_history(req.ticker, req.period, req.interval)
		features_df = compute_features(prices)
		metrics = trainer.train_and_save(req.ticker, features_df)
		return {"message": "trained", "ticker": req.ticker, "metrics": metrics}
	except Exception as e:
		raise HTTPException(status_code=400, detail=str(e))


@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest) -> PredictResponse:
	try:
		model, feature_columns = trainer.load(req.ticker)
	except FileNotFoundError:
		raise HTTPException(status_code=404, detail=f"Model for {req.ticker} not found. Train it first.")

	prices = fetch_price_history(req.ticker, period=req.period or "3mo", interval=req.interval or "1d")
	features_df = compute_features(prices)
	if features_df.empty:
		raise HTTPException(status_code=400, detail="Insufficient data to compute features")
	latest_row = features_df.iloc[[-1]][feature_columns]
	proba_up = float(model.predict_proba(latest_row)[0][1])
	pred = 1 if proba_up >= (req.threshold or 0.5) else 0
	return PredictResponse(
		ticker=req.ticker,
		prediction=pred,
		probability_up=proba_up,
		features=features_df.iloc[[-1]][feature_columns].to_dict(orient="records")[0],
	)


@app.get("/prices", response_model=PricesResponse)
def prices(ticker: str, period: str = "6mo", interval: str = "1d") -> PricesResponse:
	prices_df = fetch_price_history(ticker, period, interval)
	if prices_df.empty:
		raise HTTPException(status_code=404, detail="No price data")
	series = [
		{"date": str(idx.date()), "close": float(row["Close"])}
		for idx, row in prices_df.iterrows()
	]
	last = float(prices_df["Close"].iloc[-1])
	prev = float(prices_df["Close"].iloc[-2]) if len(prices_df) > 1 else last
	change = last - prev
	change_pct = (change / prev * 100.0) if prev else 0.0
	name = _fetch_company_name_alpha_vantage(ticker)
	data_source = prices_df.attrs.get("data_source", "real")

	return PricesResponse(
		ticker=ticker,
		series=series,
		name=name,
		last=last,
		prev_close=prev,
		change=change,
		change_percent=change_pct,
		data_source=data_source,
	)


def _fetch_company_name_alpha_vantage(ticker: str) -> str | None:
	api_key = os.environ.get("ALPHA_VANTAGE_API_KEY")
	if not api_key:
		return None
	try:
		url = "https://www.alphavantage.co/query"
		params = {"function": "OVERVIEW", "symbol": ticker, "apikey": api_key}
		r = requests.get(url, params=params, timeout=15)
		r.raise_for_status()
		js = r.json()
		name = js.get("Name") or js.get("Symbol")
		return name
	except Exception:
		return None


@app.post("/explain", response_model=ExplainResponse)
def explain(req: ExplainRequest) -> ExplainResponse:
	try:
		_, feature_columns = trainer.load(req.ticker)
		prices = fetch_price_history(req.ticker, period=req.period or "3mo", interval=req.interval or "1d")
		features_df = compute_features(prices)
		if features_df.empty:
			raise HTTPException(status_code=400, detail="Insufficient data to compute features")
		features_latest = features_df.iloc[[-1]][feature_columns].to_dict(orient="records")[0]
	except FileNotFoundError:
		raise HTTPException(status_code=404, detail=f"Model for {req.ticker} not found. Train it first.")

	message = generate_explanation(
		ticker=req.ticker,
		prediction=req.prediction,
		probability_up=req.probability_up,
		features=features_latest,
		news_context="",
	)
	return ExplainResponse(ticker=req.ticker, explanation=message)


if __name__ == "__main__":
	import uvicorn
	uvicorn.run("app.main:app", host="0.0.0.0", port=int(os.environ.get("PORT", 8000)), reload=True)


