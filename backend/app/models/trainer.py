from __future__ import annotations

import os
import pickle
from typing import Tuple, Dict, Any

import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, accuracy_score


class ModelTrainer:
	def __init__(self, model_dir: str) -> None:
		self.model_dir = os.path.abspath(model_dir)
		os.makedirs(self.model_dir, exist_ok=True)

	def model_path(self, ticker: str) -> str:
		return os.path.join(self.model_dir, f"{ticker.upper()}_model.pkl")

	def train_and_save(self, ticker: str, features_df: pd.DataFrame) -> Dict[str, Any]:
		if features_df.empty or "target" not in features_df.columns:
			raise ValueError("Features with 'target' required for training")
		X = features_df.drop(columns=["target"]).astype(float)
		feature_columns = list(X.columns)
		y = features_df["target"].astype(int)

		X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, shuffle=False)

		pipeline = Pipeline([
			("scaler", StandardScaler()),
			("clf", LogisticRegression(max_iter=200)),
		])

		pipeline.fit(X_train, y_train)
		proba = pipeline.predict_proba(X_test)[:, 1]
		preds = (proba >= 0.5).astype(int)
		metrics = {
			"accuracy": float(accuracy_score(y_test, preds)),
			"roc_auc": float(roc_auc_score(y_test, proba)),
			"num_train": int(len(X_train)),
			"num_test": int(len(X_test)),
		}

		with open(self.model_path(ticker), "wb") as f:
			pickle.dump({"model": pipeline, "features": feature_columns}, f)

		return metrics

	def load(self, ticker: str):
		path = self.model_path(ticker)
		if not os.path.exists(path):
			raise FileNotFoundError(path)
		with open(path, "rb") as f:
			bundle = pickle.load(f)
		return bundle["model"], bundle["features"]


