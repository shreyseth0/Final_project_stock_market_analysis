from __future__ import annotations

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import os
import requests


def fetch_price_history(ticker: str, period: str = "1y", interval: str = "1d") -> pd.DataFrame:
	"""Fetch single-ticker price history robustly.

Order of sources: Alpha Vantage (if API key), Stooq, Synthetic.
	"""
	# 1) Alpha Vantage (daily only) if key is configured
	av_key = os.environ.get("ALPHA_VANTAGE_API_KEY")
	if av_key and interval == "1d":
		av_df = _fetch_alpha_vantage_daily(ticker, period, av_key)
		if isinstance(av_df, pd.DataFrame) and not av_df.empty:
			try:
				av_df.attrs["data_source"] = "alpha_vantage"
			except Exception:
				pass
			return av_df
	# 2) Stooq CSV
	try:
		stooq_sym = _to_stooq_symbol(ticker)
		stooq_df = _fetch_stooq_csv(stooq_sym)
		if not stooq_df.empty:
			stooq_df.rename(columns={c: c.capitalize() for c in stooq_df.columns}, inplace=True)
			stooq_df.attrs["data_source"] = "stooq"
			return stooq_df
	except Exception:
		pass

	# 3) Synthetic fallback
	return _synthetic_history(period=period, interval=interval)


def _synthetic_history(period: str = "3mo", interval: str = "1d") -> pd.DataFrame:
	# Map period to approximate business days
	period_map = {"1mo": 22, "3mo": 66, "6mo": 132, "1y": 264, "2y": 528}
	n = period_map.get(period, 66)
	# Only daily supported in fallback
	end = pd.Timestamp.today().normalize()
	idx = pd.bdate_range(end=end, periods=n)
	# Random walk around 100
	mu = 0.0005
	sigma = 0.02
	returns = np.random.normal(mu, sigma, size=n)
	prices = 100.0 * np.exp(np.cumsum(returns))
	close = pd.Series(prices, index=idx, name="Close")
	open_ = close.shift(1).fillna(close.iloc[0])
	low = np.minimum(open_.values, close.values) * (1 - 0.01)
	high = np.maximum(open_.values, close.values) * (1 + 0.01)
	vol = np.random.randint(1_000_000, 5_000_000, size=n)
	df = pd.DataFrame({
		"Open": open_.astype(float).values,
		"High": high.astype(float),
		"Low": low.astype(float),
		"Close": close.astype(float).values,
		"Volume": vol.astype(int),
	}, index=idx)
	try:
		df.attrs["data_source"] = "synthetic"
	except Exception:
		pass
	return df


def _to_stooq_symbol(ticker: str) -> str:
	# For common US tickers we can pass as-is; strip known Yahoo suffixes
	sym = (ticker or '').upper()
	if sym.endswith('.NS') or sym.endswith('.BO'):
		# Stooq likely won't have these; return base without suffix
		sym = sym.split('.')[0]
	return sym


def _fetch_stooq_csv(symbol: str) -> pd.DataFrame:
	"""Fetch daily data from Stooq CSV endpoint (no API key)."""
	url = f"https://stooq.com/q/d/l/?s={symbol.lower()}&i=d"
	r = requests.get(url, timeout=20)
	r.raise_for_status()
	df = pd.read_csv(pd.compat.StringIO(r.text)) if hasattr(pd, 'compat') else pd.read_csv(pd.io.common.StringIO(r.text))
	# Normalize column names to capitalized
	df.rename(columns={c: c.capitalize() for c in df.columns}, inplace=True)
	# Expected columns: Date, Open, High, Low, Close, Volume
	df['Date'] = pd.to_datetime(df['Date'])
	df = df.sort_values('Date').set_index('Date')
	return df


def _fetch_alpha_vantage_daily(ticker: str, period: str, api_key: str) -> pd.DataFrame:
	"""Fetch daily adjusted data from Alpha Vantage.

	Alpha Vantage supports NSE/BSE with .NSE / .BSE suffixes.
	Period slicing is performed locally after download.
	"""
	try:
		url = "https://www.alphavantage.co/query"
		params = {"function": "TIME_SERIES_DAILY_ADJUSTED", "symbol": ticker, "apikey": api_key, "outputsize": "full"}
		r = requests.get(url, params=params, timeout=20)
		r.raise_for_status()
		js = r.json()
		key = "Time Series (Daily)"
		if key not in js:
			return pd.DataFrame()
		rows = []
		for ds, vals in js[key].items():
			rows.append({
				"Date": pd.to_datetime(ds),
				"Open": float(vals.get("1. open", 0)),
				"High": float(vals.get("2. high", 0)),
				"Low": float(vals.get("3. low", 0)),
				"Close": float(vals.get("4. close", vals.get("5. adjusted close", 0))),
				"Volume": float(vals.get("6. volume", 0)),
			})
		df = pd.DataFrame(rows).sort_values("Date").set_index("Date")
		# Slice by period roughly
		period_map = {"1mo": 22, "3mo": 66, "6mo": 132, "1y": 264, "2y": 528}
		n = period_map.get(period, 264)
		if len(df) > n:
			df = df.iloc[-n:]
		return df
	except Exception:
		return pd.DataFrame()


def compute_features(df: pd.DataFrame) -> pd.DataFrame:
	if df is None or df.empty:
		return pd.DataFrame()

	features = pd.DataFrame(index=df.index.copy())
	close = df["Close"].astype(float)

	# Basic returns and momentum
	features["return_1d"] = close.pct_change(1)
	features["return_5d"] = close.pct_change(5)
	features["return_20d"] = close.pct_change(20)
	features["ma_5"] = close.rolling(5).mean() / close - 1.0
	features["ma_20"] = close.rolling(20).mean() / close - 1.0
	features["volatility_20"] = close.pct_change().rolling(20).std()

	# Target: will price go up tomorrow?
	future_return = close.shift(-1).pct_change(1)
	target = (future_return > 0).astype(int)

	# Drop initial NaNs
	full = pd.concat([features, target.rename("target")], axis=1).dropna()
	return full


