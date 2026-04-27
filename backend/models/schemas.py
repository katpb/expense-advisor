from pydantic import BaseModel
from typing import Optional
from datetime import date


class Transaction(BaseModel):
    date: date
    description: str
    amount: float  # positive = debit (spend), negative = credit (payment/refund)
    category: str
    raw_description: str


class StatementSummary(BaseModel):
    card_holder: Optional[str]
    statement_period_from: Optional[date]
    statement_period_to: Optional[date]
    total_debits: float
    total_credits: float
    bank: str  # "HSBC" | "ICICI"


class SpendingByCategory(BaseModel):
    category: str
    total: float
    count: int
    percentage: float


class MonthlyTrend(BaseModel):
    month: str  # "YYYY-MM"
    total_spend: float
    top_category: str


class Recommendation(BaseModel):
    type: str  # "warning" | "tip" | "action"
    title: str
    detail: str
    priority: int  # 1 = high, 2 = medium, 3 = low


class AnalysisReport(BaseModel):
    summary: StatementSummary
    transactions: list[Transaction]
    by_category: list[SpendingByCategory]
    monthly_trends: list[MonthlyTrend]
    recommendations: list[Recommendation]
