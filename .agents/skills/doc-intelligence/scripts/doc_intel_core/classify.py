import re


def classify_text(text: str, filename: str = "") -> str:
    """Classify document text into one of the 5 community types or 'other'."""
    fn_lower = filename.lower()
    text_lower = text.lower()

    if "receipt" in fn_lower or "receipt" in text_lower:
        return "Receipt"
    if (
        "purchase order" in fn_lower
        or "purchase order" in text_lower
        or re.search(r"\bpo\b", fn_lower)
        or "po number" in text_lower
        or "po date" in text_lower
    ):
        return "Purchase Order"
    if "contract" in fn_lower or "agreement" in text_lower:
        return "Contract"
    if (
        "resume" in fn_lower
        or re.search(r"\bcv\b", fn_lower)
        or "curriculum vitae" in text_lower
        or ("skills" in text_lower and "experience" in text_lower)
    ):
        return "Resume"
    if "invoice" in fn_lower or re.search(r"\binvoice\b", text_lower):
        return "Invoice"

    return "other"
