from abc import ABC, abstractmethod
from dataclasses import dataclass
from datetime import date


@dataclass
class RawTransaction:
    date: date
    description: str
    amount: float  # positive = debit, negative = credit/payment


@dataclass
class RawStatement:
    bank: str
    card_holder: str | None
    period_from: date | None
    period_to: date | None
    transactions: list[RawTransaction]


class BaseParser(ABC):
    @abstractmethod
    def can_parse(self, text: str) -> bool:
        """Return True if this parser recognises the PDF text."""

    @abstractmethod
    def parse(self, text: str) -> RawStatement:
        """Extract transactions and metadata from PDF text."""
