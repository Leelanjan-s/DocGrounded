import asyncio

from app.core.security import get_password_hash
from app.db.database import async_session_maker, init_db
from app.models.models import DocumentType, User
from loguru import logger
from sqlalchemy import select


COMMUNITY_DOCUMENT_TYPES = [
    {
        "name": "Invoice",
        "description": "Commercial invoice document for payments",
        "schema_definition": {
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
                    "description": "Name of the merchant/vendor",
                },
                {
                    "name": "amount",
                    "type": "number",
                    "required": True,
                    "description": "Total amount due",
                },
            ]
        },
    },
    {
        "name": "Receipt",
        "description": "Sales or transaction receipt",
        "schema_definition": {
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
    },
    {
        "name": "Purchase Order",
        "description": "Standard business purchase order",
        "schema_definition": {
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
    },
    {
        "name": "Contract",
        "description": "Legal agreement between parties",
        "schema_definition": {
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
                    "description": "Comma separated list of entities involved",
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
    },
    {
        "name": "Resume",
        "description": "Candidate curriculum vitae or resume",
        "schema_definition": {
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
    },
]


async def seed_data() -> None:
    logger.info("Initializing database schemas...")
    await init_db()

    async with async_session_maker() as session:
        stmt = select(User).where(User.email == "user@example.com")
        res = await session.execute(stmt)
        user = res.scalar_one_or_none()
        if not user:
            logger.info("Seeding default local user: user@example.com...")
            session.add(
                User(
                    email="user@example.com",
                    hashed_password=get_password_hash("changeme123"),
                    is_active=True,
                )
            )

        for dt in COMMUNITY_DOCUMENT_TYPES:
            stmt = select(DocumentType).where(DocumentType.name == dt["name"])
            res = await session.execute(stmt)
            exists = res.scalar_one_or_none()
            if not exists:
                logger.info(f"Seeding DocumentType: {dt['name']}...")
                session.add(
                    DocumentType(
                        name=dt["name"],
                        description=dt["description"],
                        schema_definition=dt["schema_definition"],
                    )
                )

        await session.commit()
        logger.info("Database seeding completed successfully.")


if __name__ == "__main__":
    asyncio.run(seed_data())
