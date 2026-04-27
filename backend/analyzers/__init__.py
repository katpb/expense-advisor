from datetime import date
from collections import defaultdict

from ..parsers.base_parser import RawStatement, RawTransaction
from ..models.schemas import (
    Transaction, StatementSummary, SpendingByCategory,
    MonthlyTrend, AnalysisReport,
)
from .categorizer import categorize
from .advisor import generate_recommendations


def analyse(raw: RawStatement) -> AnalysisReport:
    spend_transactions = [t for t in raw.transactions if t.amount > 0]
    credit_transactions = [t for t in raw.transactions if t.amount <= 0]

    total_debits = sum(t.amount for t in spend_transactions)
    total_credits = abs(sum(t.amount for t in credit_transactions))

    transactions: list[Transaction] = []
    for t in raw.transactions:
        transactions.append(Transaction(
            date=t.date,
            description=t.description,
            amount=t.amount,
            category=categorize(t.description),
            raw_description=t.description,
        ))

    # Category breakdown (debits only)
    cat_totals: dict[str, float] = defaultdict(float)
    cat_counts: dict[str, int] = defaultdict(int)
    for t in transactions:
        if t.amount > 0:
            cat_totals[t.category] += t.amount
            cat_counts[t.category] += 1

    by_category: list[SpendingByCategory] = []
    for cat, total in sorted(cat_totals.items(), key=lambda x: x[1], reverse=True):
        by_category.append(SpendingByCategory(
            category=cat,
            total=round(total, 2),
            count=cat_counts[cat],
            percentage=round((total / total_debits * 100) if total_debits else 0, 1),
        ))

    # Monthly trends
    monthly: dict[str, float] = defaultdict(float)
    monthly_cat: dict[str, dict[str, float]] = defaultdict(lambda: defaultdict(float))
    for t in transactions:
        if t.amount > 0:
            key = t.date.strftime("%Y-%m")
            monthly[key] += t.amount
            monthly_cat[key][t.category] += t.amount

    monthly_trends: list[MonthlyTrend] = []
    for month in sorted(monthly.keys()):
        top_cat = max(monthly_cat[month], key=lambda c: monthly_cat[month][c])
        monthly_trends.append(MonthlyTrend(
            month=month,
            total_spend=round(monthly[month], 2),
            top_category=top_cat,
        ))

    summary = StatementSummary(
        card_holder=raw.card_holder,
        statement_period_from=raw.period_from,
        statement_period_to=raw.period_to,
        total_debits=round(total_debits, 2),
        total_credits=round(total_credits, 2),
        bank=raw.bank,
    )

    recommendations = generate_recommendations(by_category, monthly_trends, total_debits)

    return AnalysisReport(
        summary=summary,
        transactions=transactions,
        by_category=by_category,
        monthly_trends=monthly_trends,
        recommendations=recommendations,
    )
