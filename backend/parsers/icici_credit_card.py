import re
from datetime import date, datetime
from .base_parser import BaseParser, RawStatement, RawTransaction

# ICICI CC statements use DD/MM/YYYY or DD-MM-YYYY dates
_DATE_RE = re.compile(r"\b(\d{2}[/-]\d{2}[/-]\d{4})\b")
_PERIOD_RE = re.compile(
    r"(?:Statement\s+(?:Period|Date)[:\s]+)"
    r"(\d{2}[/-]\d{2}[/-]\d{4})"
    r"\s*(?:to|-)\s*"
    r"(\d{2}[/-]\d{2}[/-]\d{4})",
    re.IGNORECASE,
)
_NAME_RE = re.compile(
    r"(?:Card\s+Member|Account\s+Holder|Dear|Name)[:\s,]+([A-Z][A-Z\s]+)",
    re.IGNORECASE,
)
# ICICI transaction line: DD/MM/YYYY  DD/MM/YYYY  description   amount  [reward pts]
# Or simplified: DD/MM/YYYY  description   amount
_TXN_RE = re.compile(
    r"(\d{2}[/-]\d{2}[/-]\d{4})"          # transaction date
    r"(?:\s+\d{2}[/-]\d{2}[/-]\d{4})?"    # optional billing date
    r"\s{2,}"
    r"(.+?)"                                # description
    r"\s{2,}"
    r"([\d,]+\.\d{2})"                     # amount
    r"(?:\s*(Cr))?"                         # optional Cr suffix
    r"(?:\s+[\d,]+)?",                     # optional reward points
    re.IGNORECASE,
)


def _parse_date(raw: str) -> date:
    raw = raw.strip().replace("-", "/")
    return datetime.strptime(raw, "%d/%m/%Y").date()


def _parse_amount(raw_amount: str, cr: str | None) -> float:
    value = float(raw_amount.replace(",", ""))
    if cr and cr.upper() == "CR":
        return -value
    return value


class ICICICreditCardParser(BaseParser):
    def can_parse(self, text: str) -> bool:
        return bool(re.search(r"ICICI\s+Bank", text, re.IGNORECASE)) and bool(
            re.search(r"credit\s+card", text, re.IGNORECASE)
        )

    def parse(self, text: str) -> RawStatement:
        card_holder = None
        m = _NAME_RE.search(text)
        if m:
            card_holder = m.group(1).strip().title()

        period_from = period_to = None
        m = _PERIOD_RE.search(text)
        if m:
            try:
                period_from = _parse_date(m.group(1))
                period_to = _parse_date(m.group(2))
            except ValueError:
                pass

        transactions: list[RawTransaction] = []
        for m in _TXN_RE.finditer(text):
            try:
                txn_date = _parse_date(m.group(1))
                desc = re.sub(r"\s+", " ", m.group(2)).strip()
                amount = _parse_amount(m.group(3), m.group(4))
                transactions.append(RawTransaction(date=txn_date, description=desc, amount=amount))
            except ValueError:
                continue

        return RawStatement(
            bank="ICICI",
            card_holder=card_holder,
            period_from=period_from,
            period_to=period_to,
            transactions=transactions,
        )
