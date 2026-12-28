from typing import Any, Dict, Tuple


def compute_confidence(
    doc_type: str,
    validation_results: Dict[str, Any],
    extraction: Dict[str, Dict[str, Any]],
    ocr_quality: float = 1.0,
) -> Tuple[float, str, str]:
    """Compute deterministic confidence score, rationale, and status ('completed' or 'review_needed')."""
    if doc_type == "other":
        return (
            0.40,
            "Unsupported document type; manual review required.",
            "review_needed",
        )

    score = 1.0
    reasons = []

    missing = validation_results.get("missing_fields") or []
    type_errs = validation_results.get("type_errors") or []
    quote_errs = validation_results.get("quote_errors") or []
    other_errs = validation_results.get("errors") or []

    if missing:
        penalty = min(0.5, 0.20 * len(missing))
        score -= penalty
        reasons.append(f"missing required fields: {', '.join(missing)}")

    if type_errs:
        penalty = min(0.3, 0.15 * len(type_errs))
        score -= penalty
        reasons.append(f"type errors: {', '.join(type_errs)}")

    if quote_errs:
        penalty = min(0.4, 0.15 * len(quote_errs))
        score -= penalty
        reasons.append(f"ungrounded quotes: {', '.join(quote_errs)}")

    if ocr_quality < 0.7:
        score -= 0.15
        reasons.append(f"low OCR quality ({ocr_quality:.2f})")

    if other_errs and not (missing or type_errs or quote_errs):
        score -= 0.20
        reasons.append("; ".join(other_errs))

    score = round(max(0.0, min(1.0, score)), 2)
    is_valid = bool(validation_results.get("is_valid", False))
    status = "completed" if (is_valid and score >= 0.80) else "review_needed"
    rationale = (
        "All required fields, formats, and source quotes verified."
        if not reasons
        else "Review checks: " + "; ".join(reasons)
    )
    return score, rationale, status
