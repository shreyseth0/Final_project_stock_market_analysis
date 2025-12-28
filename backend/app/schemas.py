from pydantic import BaseModel, Field
from typing import Dict, Any, List, Optional


class TrainRequest(BaseModel):
	ticker: str = Field(..., description="Ticker symbol, e.g., AAPL")
	period: str = Field("1y", description="Data period, e.g., 6mo, 1y, 2y")
	interval: str = Field("1d", description="Data interval, e.g., 1d, 1h")


class PredictRequest(BaseModel):
	ticker: str
	period: Optional[str] = None
	interval: Optional[str] = None
	threshold: Optional[float] = Field(0.5, ge=0.0, le=1.0)


class PredictResponse(BaseModel):
	ticker: str
	prediction: int
	probability_up: float
	features: Dict[str, float]


class ExplainRequest(BaseModel):
	ticker: str
	prediction: int
	probability_up: float
	period: Optional[str] = None
	interval: Optional[str] = None


class ExplainResponse(BaseModel):
	ticker: str
	explanation: str


class PricePoint(BaseModel):
	date: str
	close: float


class PricesResponse(BaseModel):
	ticker: str
	series: List[PricePoint]
	name: str | None = None
	last: float | None = None
	prev_close: float | None = None
	change: float | None = None
	change_percent: float | None = None
	data_source: str | None = None


