import re
from datetime import date, datetime
from .base_parser import BaseParser, RawStatement, RawTransaction

_DATE_PATTERN = re.compile(
    r"\b(\d{1,2}[\s/-](?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[\s/-]\d{2,4})\b",
    re.IGNORECASE,
)
_PERIOD_PATTERN = re.compile(
    r"(?:Statement\s+(?:Period|Date)[:\s]+)"
    r"(\d{1,2}[\s/-](?:\w{3})[\s/-]\d{2,4})"
    r"\s*(?:to|-)\s*"
    r"(\d{1,2}[\s/-](?:\w{3})[\s/-]\d{2,4})",
    re.IGNORECASE,
)
_NAME_PATTERN = re.compile(
    r"(?:Card\s+Member|Account\s+Holder|Name)[:\s]+([A-Z][A-Z\s]+)",
    re.IGNORECASE,
)
# Matches: DD Mon YYYY   description   1,234.56 Dr  (or Cr)
_TXN_PATTERN = re.compile(
    r"(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{2,4})"
    r"\s{2,}"
    r"(.+?)"
    r"\s{2,}"
    r"([\d,]+\.\d{2})"
    r"\s*(Dr|Cr)?",
    re.IGNORECASE,
)


def _parse_date(raw: str) -> date:
    raw = re.sub(r"[-/]", " ", raw).strip()
    for fmt in ("%d %b %Y", "%d %b %y"):
        try:
            return datetime.strptime(raw, fmt).date()
        except ValueError:
            pass
    raise ValueError(f"Cannot parse HSBC date: {raw!r}")


def _parse_amount(raw_amount: str, dr_cr: str | None) -> float:
    value = float(raw_amount.replace(",", ""))
    # Credit/payment = negative (reduces what you owe)
    if dr_cr and dr_cr.upper() == "CR":
        return -value
    return value


class HSBCCreditCardParser(BaseParser):
    def can_parse(self, text: str) -> bool:
        return bool(re.search(r"HSBC", text, re.IGNORECASE)) and bool(
            re.search(r"credit\s+card", text, re.IGNORECASE)
        )

    def parse(self, text: str) -> RawStatement:
        card_holder = None
        m = _NAME_PATTERN.search(text)
        if m:
            card_holder = m.group(1).strip().title()

        period_from = period_to = None
        m = _PERIOD_PATTERN.search(text)
        if m:
            try:
                period_from = _parse_date(m.group(1))
                period_to = _parse_date(m.group(2))
            except ValueError:
                pass

        transactions: list[RawTransaction] = []
        for m in _TXN_PATTERN.finditer(text):
            try:
                txn_date = _parse_date(m.group(1))
                desc = re.sub(r"\s+", " ", m.group(2)).strip()
                amount = _parse_amount(m.group(3), m.group(4))
                transactions.append(RawTransaction(date=txn_date, description=desc, amount=amount))
            except ValueError:
                continue

        return RawStatement(
            bank="HSBC",
            card_holder=card_holder,
            period_from=period_from,
            period_to=period_to,
            transactions=transactions,
        )
