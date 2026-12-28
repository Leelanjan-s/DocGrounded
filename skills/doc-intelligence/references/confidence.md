# Deterministic Confidence Scoring

Confidence is computed deterministically from verifiable checks, never from a model's self-reported score:

- **Unsupported document type (`other`)**: `0.40` -> `review_needed`
- **Starting score**: `1.00`
- **Missing required fields**: `-0.20` per missing field (max penalty `0.50`)
- **Type or business rule errors**: `-0.15` per type error (max penalty `0.30`), `-0.20` for business math errors (e.g. negative total)
- **Missing or unverified source quotes**: `-0.15` per ungrounded field (max penalty `0.40`)
- **Low OCR quality (`< 0.70`)**: `-0.15`

## Routing
- `completed` (exit code `0`): `is_valid == true` AND `confidence_score >= 0.80`
- `review_needed` (exit code `3`): otherwise
