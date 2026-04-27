from .base_parser import BaseParser, RawStatement, RawTransaction
from .hsbc_credit_card import HSBCCreditCardParser
from .icici_credit_card import ICICICreditCardParser

PARSERS: list[BaseParser] = [
    HSBCCreditCardParser(),
    ICICICreditCardParser(),
]


def detect_and_parse(text: str) -> RawStatement:
    for parser in PARSERS:
        if parser.can_parse(text):
            return parser.parse(text)
    raise ValueError("Unsupported statement format. Currently supported: HSBC and ICICI credit cards.")
