from __future__ import annotations

import os
from typing import Dict, List


def _rule_based_message(ticker: str, prediction: int, probability_up: float, features: Dict[str, float]) -> str:
	# Derive signals
	day_ret = features.get("return_1d", 0.0)
	week_ret = features.get("return_5d", 0.0)
	month_ret = features.get("return_20d", 0.0)
	ma5 = features.get("ma_5", 0.0)
	ma20 = features.get("ma_20", 0.0)
	vol20 = features.get("volatility_20", 0.0)
	ma_spread = ma5 - ma20

	# Confidence bucket from probability distance to 0.5
	conf_delta = abs(probability_up - 0.5)
	if conf_delta >= 0.25:
		confidence = "high"
	elif conf_delta >= 0.12:
		confidence = "medium"
	else:
		confidence = "low"

	# Drivers
	drivers: List[str] = []
	if week_ret > 0.0:
		drivers.append("positive 1-week momentum")
	elif week_ret < 0.0:
		drivers.append("negative 1-week momentum")

	if ma_spread > 0:
		drivers.append("price above short/medium-term averages")
	elif ma_spread < 0:
		drivers.append("price below short/medium-term averages")

	if month_ret > 0.05:
		drivers.append("strong 1-month trend")
	elif month_ret < -0.05:
		drivers.append("weak 1-month trend")

	# Volatility note
	if vol20 >= 0.035:
		vol_note = "Volatility is elevated; expect larger swings."
	elif vol20 <= 0.015:
		vol_note = "Volatility is low; moves may be gradual."
	else:
		vol_note = "Volatility is moderate."

	dir_word = "rise" if prediction == 1 else "fall"
	p_up = probability_up if prediction == 1 else (1 - probability_up)

	# Compose concise paragraph
	drivers_text = ", ".join(drivers) if drivers else "mixed technical signals"
	return (
		f"{ticker} is likely to {dir_word} (confidence {confidence}, model p={probability_up:.2f}). "
		f"Key drivers: {drivers_text}. {vol_note}"
	)


def generate_explanation(ticker: str, prediction: int, probability_up: float, features: Dict[str, float], news_context: str = "") -> str:
	# Placeholder for a true LLM call (e.g., OpenAI). If API key not set, use rule-based.
	api_key = os.environ.get("OPENAI_API_KEY")
	if not api_key:
		return _rule_based_message(ticker, prediction, probability_up, features)

	# To avoid adding external SDKs, pseudo-call is described; you can plug your own.
	# In production, replace this section with an actual LLM API call.
	prompt = (
		"You are an investment assistant. Given model output and features for a stock, "
		"write a concise one-paragraph English explanation for a retail user.\n"
		f"Ticker: {ticker}\n"
		f"Model: probability_up={probability_up:.3f}, prediction={'UP' if prediction==1 else 'DOWN'}\n"
		f"Features: {features}\n"
		f"Recent news: {news_context or 'N/A'}\n"
		"Emphasize momentum, trend vs moving averages, and volatility."
	)

	# Fallback to rule-based to keep project self-contained without external calls.
	return _rule_based_message(ticker, prediction, probability_up, features)


