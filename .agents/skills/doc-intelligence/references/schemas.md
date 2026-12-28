# Community Document Schemas

Only the 5 document types below are supported. Any other document type must be classified as `other` (which routes to `review_needed`).

## 1. Invoice
- `invoice_number` (`string`, required): The unique invoice number identifier
- `invoice_date` (`string`, required): Date of the invoice
- `vendor_name` (`string`, required): Name of the merchant or vendor
- `amount` (`number`, required): Total amount due

## 2. Receipt
- `receipt_number` (`string`, optional): Unique transaction number
- `date` (`string`, required): Transaction date
- `vendor_name` (`string`, required): Vendor or merchant name
- `total_amount` (`number`, required): Total amount paid

## 3. Purchase Order
- `po_number` (`string`, required): Unique purchase order number
- `po_date` (`string`, required): Date the PO was generated
- `vendor_name` (`string`, required): Vendor supplying the items
- `total_amount` (`number`, required): Total purchase order amount

## 4. Contract
- `contract_id` (`string`, optional): Unique contract reference number
- `parties` (`string`, required): Entities involved in the agreement
- `effective_date` (`string`, required): Date contract becomes active
- `expiration_date` (`string`, optional): Date contract expires
- `total_value` (`number`, optional): Total financial value of the contract

## 5. Resume
- `candidate_name` (`string`, required): Full name of the candidate
- `email` (`string`, optional): Contact email address
- `skills` (`string`, required): Key skills listed
- `education` (`string`, optional): Education background
- `experience` (`string`, optional): Work experience summary

## Extraction Format (`extraction.json`)
```json
{
  "invoice_number": {"value": "INV-2026-001", "quote": "Invoice Number: INV-2026-001", "page": 1}
}
```
