from typing import Any, Dict, Optional

SCHEMA_VERSION = "1.0.0"

COMMUNITY_TYPES = ("Invoice", "Receipt", "Purchase Order", "Contract", "Resume")

COMMUNITY_SCHEMAS: Dict[str, Dict[str, Any]] = {
    "Invoice": {
        "fields": [
            {
                "name": "invoice_number",
                "type": "string",
                "required": True,
                "description": "The unique invoice number identifier",
            },
            {
                "name": "invoice_date",
                "type": "string",
                "required": True,
                "description": "Date of the invoice",
            },
            {
                "name": "vendor_name",
                "type": "string",
                "required": True,
                "description": "Name of the merchant or vendor",
            },
            {
                "name": "amount",
                "type": "number",
                "required": True,
                "description": "Total amount due",
            },
        ]
    },
    "Receipt": {
        "fields": [
            {
                "name": "receipt_number",
                "type": "string",
                "required": False,
                "description": "Unique transaction number",
            },
            {
                "name": "date",
                "type": "string",
                "required": True,
                "description": "Transaction date",
            },
            {
                "name": "vendor_name",
                "type": "string",
                "required": True,
                "description": "Vendor or merchant name",
            },
            {
                "name": "total_amount",
                "type": "number",
                "required": True,
                "description": "Total amount paid",
            },
        ]
    },
    "Purchase Order": {
        "fields": [
            {
                "name": "po_number",
                "type": "string",
                "required": True,
                "description": "Unique purchase order number",
            },
            {
                "name": "po_date",
                "type": "string",
                "required": True,
                "description": "Date the PO was generated",
            },
            {
                "name": "vendor_name",
                "type": "string",
                "required": True,
                "description": "Vendor supplying the items",
            },
            {
                "name": "total_amount",
                "type": "number",
                "required": True,
                "description": "Total purchase order amount",
            },
        ]
    },
    "Contract": {
        "fields": [
            {
                "name": "contract_id",
                "type": "string",
                "required": False,
                "description": "Unique contract reference number",
            },
            {
                "name": "parties",
                "type": "string",
                "required": True,
                "description": "Entities involved in the agreement",
            },
            {
                "name": "effective_date",
                "type": "string",
                "required": True,
                "description": "Date contract becomes active",
            },
            {
                "name": "expiration_date",
                "type": "string",
                "required": False,
                "description": "Date contract expires",
            },
            {
                "name": "total_value",
                "type": "number",
                "required": False,
                "description": "Total financial value of the contract",
            },
        ]
    },
    "Resume": {
        "fields": [
            {
                "name": "candidate_name",
                "type": "string",
                "required": True,
                "description": "Full name of the candidate",
            },
            {
                "name": "email",
                "type": "string",
                "required": False,
                "description": "Contact email address",
            },
            {
                "name": "skills",
                "type": "string",
                "required": True,
                "description": "Key skills listed",
            },
            {
                "name": "education",
                "type": "string",
                "required": False,
                "description": "Education background",
            },
            {
                "name": "experience",
                "type": "string",
                "required": False,
                "description": "Work experience summary",
            },
        ]
    },
}


def normalize_doc_type(raw_type: Optional[str]) -> str:
    if not raw_type:
        return "other"
    cleaned = raw_type.strip().lower()
    for valid in COMMUNITY_TYPES:
        if valid.lower() == cleaned:
            return valid
    return "other"


def get_schema(doc_type: str) -> Optional[Dict[str, Any]]:
    return COMMUNITY_SCHEMAS.get(doc_type)
