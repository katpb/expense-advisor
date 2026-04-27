import re

# Each entry: (category_name, [keyword patterns])
_RULES: list[tuple[str, list[str]]] = [
    ("Food & Dining", [
        r"zomato", r"swiggy", r"dunzo", r"blinkit", r"bigbasket",
        r"restaurant", r"cafe", r"coffee", r"bakery", r"pizza",
        r"kfc", r"mcdonald", r"domino", r"subway", r"burger",
        r"haldiram", r"hotel\b", r"dining", r"food",
    ]),
    ("Groceries", [
        r"dmart", r"d-?mart", r"reliance\s+fresh", r"more\s+supermarket",
        r"spencer", r"nature.s\s+basket", r"lulu\s+market",
        r"supermarket", r"grocery", r"kirana",
    ]),
    ("Fuel & Transport", [
        r"petrol", r"diesel", r"hp\s+petrol", r"bpcl", r"iocl",
        r"indian\s+oil", r"bharat\s+petroleum", r"shell",
        r"uber", r"ola\b", r"rapido", r"auto\s+rickshaw",
        r"metro\b", r"irctc", r"railways", r"bus\b",
    ]),
    ("Shopping", [
        r"amazon", r"flipkart", r"myntra", r"ajio", r"nykaa",
        r"meesho", r"snapdeal", r"tata\s+cliq",
        r"shoppers\s+stop", r"lifestyle", r"westside",
        r"decathlon", r"ikea", r"croma", r"vijay\s+sales",
    ]),
    ("Travel & Hotels", [
        r"makemytrip", r"goibibo", r"yatra", r"cleartrip",
        r"indigo", r"airindia", r"air\s+india", r"spicejet",
        r"vistara", r"akasa", r"air\s+asia",
        r"oyo", r"treebo", r"fabhotel", r"marriott", r"hyatt",
        r"taj\s+hotel", r"itc\s+hotel",
    ]),
    ("Entertainment", [
        r"netflix", r"amazon\s+prime", r"hotstar", r"disney",
        r"sony\s+liv", r"zee5", r"jio\s+cinema", r"mxplayer",
        r"spotify", r"apple\s+music", r"youtube\s+premium",
        r"bookmyshow", r"pvr", r"inox", r"cinepolis",
        r"gaming", r"steam\b", r"playstation", r"xbox",
    ]),
    ("Utilities & Bills", [
        r"electricity", r"bescom", r"tnebl", r"msedcl", r"bses",
        r"water\s+bill", r"gas\b", r"mahanagar\s+gas", r"indraprastha\s+gas",
        r"airtel", r"jio\b", r"vi\b", r"vodafone", r"bsnl",
        r"broadband", r"internet", r"recharge",
        r"municipal", r"bbmp", r"property\s+tax",
    ]),
    ("Healthcare", [
        r"pharmacy", r"medical", r"clinic", r"hospital",
        r"apollo", r"fortis", r"max\s+hospital",
        r"practo", r"1mg", r"netmeds", r"pharmeasy",
        r"lab\b", r"diagnostic", r"health\s+check",
    ]),
    ("Insurance & Investments", [
        r"lic\b", r"sbi\s+life", r"hdfc\s+life", r"icici\s+pru",
        r"bajaj\s+allianz", r"star\s+health",
        r"mutual\s+fund", r"sip\b", r"zerodha", r"groww",
        r"kuvera", r"coin\b", r"nps\b", r"ppf\b", r"elss\b",
        r"insurance", r"premium\b",
    ]),
    ("EMI & Loan Repayment", [
        r"\bemi\b", r"equated\s+monthly", r"loan\s+repay",
        r"home\s+loan", r"car\s+loan", r"personal\s+loan",
        r"nach\b", r"auto\s+debit",
    ]),
    ("Education", [
        r"udemy", r"coursera", r"unacademy", r"byju", r"vedantu",
        r"school\s+fee", r"college\s+fee", r"tuition",
        r"books?\b", r"education",
    ]),
    ("Transfers & Payments", [
        r"neft", r"rtgs", r"imps", r"upi\b",
        r"payment\s+received", r"transfer", r"refund",
        r"cashback", r"reward",
    ]),
]


def categorize(description: str) -> str:
    lower = description.lower()
    for category, patterns in _RULES:
        for pattern in patterns:
            if re.search(pattern, lower):
                return category
    return "Others"
