import re
from typing import Any, Dict, List

from .schemas import get_schema


def _normalize_ws(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip().lower()


def validate_extraction(
    text: str,
    doc_type: str,
    extraction: Dict[str, Dict[str, Any]],
) -> Dict[str, Any]:
    """Validate extracted fields against schema, business rules, and source-quote grounding."""
    schema = get_schema(doc_type)
    if doc_type == "other" or not schema:
        return {
            "is_valid": False,
            "missing_fields": [],
            "type_errors": [],
            "quote_errors": [],
            "errors": ["Unsupported document type; manual review required."],
        }

    missing_fields: List[str] = []
    type_errors: List[str] = []
    quote_errors: List[str] = []
    errors: List[str] = []

    norm_text = _normalize_ws(text)

    for field in schema.get("fields", []):
        name = field["name"]
        required = field.get("required", False)
        ftype = field.get("type", "string")

        entry = extraction.get(name) or {}
        val = entry.get("value") if isinstance(entry, dict) else entry
        quote = entry.get("quote") if isinstance(entry, dict) else None

        if val is None or str(val).strip() == "":
            if required:
                missing_fields.append(name)
                errors.append(f"Required field '{name}' is missing")
            continue

        if ftype == "number":
            try:
                float(str(val).replace("$", "").replace(",", "").strip())
            except ValueError:
                type_errors.append(name)
                errors.append(f"Field '{name}' must be a number, got '{val}'")

        if not quote or not str(quote).strip():
            quote_errors.append(name)
            errors.append(f"Field '{name}' is missing a source quote")
        elif _normalize_ws(str(quote)) not in norm_text:
            quote_errors.append(name)
            errors.append(f"Source quote for '{name}' was not found in document text")

    if doc_type in ("Invoice", "Receipt"):
        total_entry = extraction.get("amount") or extraction.get("total_amount") or {}
        total_val = total_entry.get("value") if isinstance(total_entry, dict) else total_entry
        if total_val is not None:
            try:
                if float(str(total_val).replace("$", "").replace(",", "").strip()) < 0:
                    errors.append("Total amount cannot be negative")
            except ValueError:
                pass

    return {
        "is_valid": len(errors) == 0,
        "missing_fields": missing_fields,
        "type_errors": type_errors,
        "quote_errors": quote_errors,
        "errors": errors,
    }
