import re
from typing import Any, Dict, List, Optional, Tuple

from .schemas import get_schema

_AADHAAR_RE = re.compile(r"\b(\d{4})[\s-]?(\d{4})[\s-]?(\d{4})\b")
_PAN_RE = re.compile(r"\b([A-Z]{5})(\d{4})([A-Z])\b")


def mask_sensitive_numbers(value: Any) -> Any:
    """Mask Aadhaar-like 12-digit IDs and PAN-like 10-char IDs in strings."""
    if isinstance(value, str):
        masked = _AADHAAR_RE.sub(r"XXXX XXXX \3", value)
        masked = _PAN_RE.sub(r"XXXXX\2\3", masked)
        return masked
    if isinstance(value, dict):
        return {k: mask_sensitive_numbers(v) for k, v in value.items()}
    if isinstance(value, list):
        return [mask_sensitive_numbers(v) for v in value]
    return value


def _find_quote_and_page(
    pattern_match: str, pages: List[Dict[str, Any]], full_text: str
) -> Tuple[Optional[str], Optional[int]]:
    if not pattern_match:
        return None, None
    for p in pages:
        p_text = p.get("text", "")
        if pattern_match in p_text:
            return pattern_match, int(p.get("page", 1))
    if pattern_match in full_text:
        return pattern_match, 1
    return None, None


def extract_fields_offline(
    text: str, pages: List[Dict[str, Any]], doc_type: str
) -> Dict[str, Dict[str, Any]]:
    """Deterministically extract schema fields with exact source quotes and page numbers."""
    schema = get_schema(doc_type)
    if not schema:
        return {}

    result: Dict[str, Dict[str, Any]] = {}
    for field in schema.get("fields", []):
        name = field["name"]
        ftype = field.get("type", "string")
        val: Any = None
        quote: Optional[str] = None
        page: Optional[int] = None

        if name in ("invoice_number", "po_number", "receipt_number", "contract_id"):
            m = re.search(
                r"\b(?:invoice|po|receipt|contract)[ \t]*(?:number|no|id|#)[ \t]*[:=-]?[ \t]*([A-Za-z0-9/-]+)",
                text,
                re.IGNORECASE,
            )
            if m:
                val = m.group(1).strip()
                quote, page = _find_quote_and_page(m.group(0).strip(), pages, text)
        elif name in ("invoice_date", "po_date", "date", "effective_date"):
            m = re.search(
                r"(?:date(?:\s+of\s+issue)?|effective\s*date|po\s*date|invoice\s*date)[ \t]*[:=-]?[ \t]*(\d{4}\s*[./-]\s*\d{2}\s*[./-]\s*\d{2}|\d{1,2}\s*[./-]\s*\d{1,2}\s*[./-]\s*\d{2,4})",
                text,
                re.IGNORECASE,
            )
            if not m:
                m = re.search(
                    r"\b(\d{4}\s*[./-]\s*\d{2}\s*[./-]\s*\d{2}|\d{1,2}\s*[./-]\s*\d{1,2}\s*[./-]\s*\d{4})\b",
                    text,
                )
            if m:
                val = re.sub(r"\s*([./-])\s*", r"\1", m.group(1).strip())
                quote, page = _find_quote_and_page(m.group(0).strip(), pages, text)
        elif name == "expiration_date":
            m = re.search(
                r"(?:expir(?:ation|y|es)\s*(?:date|on)?)[ \t]*[:=-]?[ \t]*(\d{4}\s*[./-]\s*\d{2}\s*[./-]\s*\d{2}|\d{1,2}\s*[./-]\s*\d{1,2}\s*[./-]\s*\d{2,4})",
                text,
                re.IGNORECASE,
            )
            if m:
                val = re.sub(r"\s*([./-])\s*", r"\1", m.group(1).strip())
                quote, page = _find_quote_and_page(m.group(0).strip(), pages, text)
        elif name == "vendor_name":
            m = re.search(
                r"(?:vendor|merchant|from|supplier|to vendor)\s*[:=-]?\s*\n?\s*([A-Za-z0-9 .,&'-]{2,60})",
                text,
                re.IGNORECASE,
            )
            if m:
                val = m.group(1).strip().splitlines()[0].strip()
                quote, page = _find_quote_and_page(val, pages, text)
            else:
                lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
                if lines:
                    val = lines[0][:60]
                    quote, page = _find_quote_and_page(val, pages, text)
        elif name in ("amount", "total_amount", "total_value"):
            m = re.search(
                r"(?:total\s*(?:po\s*)?(?:amount|value)?|amount\s*due|grand\s*total)\s*[:=-]?\s*\$?\s*([0-9][0-9,]*(?:\.\d{1,2})?)",
                text,
                re.IGNORECASE,
            )
            if m:
                val = float(m.group(1).replace(",", ""))
                quote, page = _find_quote_and_page(m.group(0).strip(), pages, text)
        elif name == "parties":
            m = re.search(r"by and between[:\s]+(.+)", text, re.IGNORECASE)
            if m:
                val = m.group(1).strip().rstrip(".")
                quote, page = _find_quote_and_page(m.group(0).strip(), pages, text)
        elif name == "candidate_name":
            lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
            if lines:
                val = lines[0][:80]
                quote, page = _find_quote_and_page(val, pages, text)
        elif name == "email":
            m = re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text)
            if m:
                val = m.group(0)
                quote, page = _find_quote_and_page(val, pages, text)
        elif name in ("skills", "education", "experience"):
            m = re.search(rf"{name}\s*[:=-]?\s*(.+)", text, re.IGNORECASE)
            if m:
                val = m.group(1).strip()
                quote, page = _find_quote_and_page(m.group(0).strip(), pages, text)

        if val is not None and ftype == "number" and not isinstance(val, (int, float)):
            try:
                val = float(str(val).replace("$", "").replace(",", "").strip())
            except ValueError:
                val = None

        if val is not None:
            val = mask_sensitive_numbers(val)
        if quote is not None:
            quote = mask_sensitive_numbers(quote)

        result[name] = {"value": val, "quote": quote, "page": page}

    return result
