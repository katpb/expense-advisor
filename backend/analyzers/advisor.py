from ..models.schemas import SpendingByCategory, MonthlyTrend, Recommendation

# Thresholds as % of total spend
_THRESHOLDS = {
    "Food & Dining": 25,
    "Shopping": 20,
    "Entertainment": 10,
    "Travel & Hotels": 15,
}

_SIP_SUGGESTION = (
    "Start a monthly SIP of at least 20% of your income in a Nifty 50 index fund "
    "(e.g. UTI Nifty 50 or HDFC Index Fund). SIPs benefit from rupee-cost averaging."
)
_ELSS_SUGGESTION = (
    "Invest up to ₹1.5L/year in an ELSS fund (e.g. Mirae Asset Tax Saver) to claim "
    "deduction under Section 80C and grow wealth simultaneously."
)
_EMERGENCY_FUND = (
    "Ensure you have 3–6 months of expenses in a liquid fund or high-yield savings "
    "account before increasing investments."
)


def generate_recommendations(
    by_category: list[SpendingByCategory],
    monthly_trends: list[MonthlyTrend],
    total_spend: float,
) -> list[Recommendation]:
    recs: list[Recommendation] = []
    cat_map = {c.category: c for c in by_category}

    # --- Overspending warnings ---
    for category, threshold_pct in _THRESHOLDS.items():
        entry = cat_map.get(category)
        if entry and entry.percentage > threshold_pct:
            recs.append(Recommendation(
                type="warning",
                title=f"High {category} spend ({entry.percentage:.0f}% of total)",
                detail=(
                    f"You spent ₹{entry.total:,.0f} on {category}, which is "
                    f"{entry.percentage:.1f}% of your total spend. "
                    f"Consider keeping it under {threshold_pct}%."
                ),
                priority=1,
            ))

    # --- Missing investment activity ---
    investment = cat_map.get("Insurance & Investments")
    if not investment or investment.total == 0:
        recs.append(Recommendation(
            type="action",
            title="No investment activity detected",
            detail=_SIP_SUGGESTION,
            priority=1,
        ))
        recs.append(Recommendation(
            type="action",
            title="Claim Section 80C tax benefit",
            detail=_ELSS_SUGGESTION,
            priority=2,
        ))

    # --- High EMI load ---
    emi = cat_map.get("EMI & Loan Repayment")
    if emi and total_spend > 0 and emi.percentage > 40:
        recs.append(Recommendation(
            type="warning",
            title=f"EMI load is very high ({emi.percentage:.0f}% of spend)",
            detail=(
                "Your EMI payments exceed 40% of recorded spending. "
                "Prioritise prepaying the highest-interest loan first (avalanche method) "
                "to reduce interest outgo."
            ),
            priority=1,
        ))

    # --- Month-on-month spend rising ---
    if len(monthly_trends) >= 2:
        recent = monthly_trends[-1].total_spend
        previous = monthly_trends[-2].total_spend
        if previous > 0 and (recent - previous) / previous > 0.15:
            recs.append(Recommendation(
                type="warning",
                title="Spending rose more than 15% this month",
                detail=(
                    f"Spend jumped from ₹{previous:,.0f} to ₹{recent:,.0f}. "
                    "Review your latest transactions to identify discretionary items to cut."
                ),
                priority=2,
            ))

    # --- Emergency fund reminder (always included as low-priority tip) ---
    recs.append(Recommendation(
        type="tip",
        title="Build an emergency fund first",
        detail=_EMERGENCY_FUND,
        priority=3,
    ))

    # --- NPS for additional tax saving ---
    recs.append(Recommendation(
        type="tip",
        title="Save extra tax via NPS (Section 80CCD(1B))",
        detail=(
            "Contribute up to ₹50,000/year to NPS for an additional deduction over and above "
            "the ₹1.5L 80C limit. Tier-I NPS has low-cost equity options (E scheme)."
        ),
        priority=3,
    ))

    recs.sort(key=lambda r: r.priority)
    return recs
