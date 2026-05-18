import asyncio
import asyncpg
from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
import json

async def get_db_connection():
    return await asyncpg.connect(
        host='100.100.30.61',
        port=5488,
        user='postgres',
        password='zju.edu.cn.bj',
        database='ai_market_message'
    )

class LeadResponse(BaseModel):
    model_config = {"populate_by_name": True}

    id: str
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    company: Optional[str] = Field(default=None, validation_alias="companyName")
    address: Optional[str] = None
    platform: Optional[str] = None
    profile_url: Optional[str] = Field(default=None, validation_alias="profileUrl")
    source: Optional[str] = None
    status: str
    tags: List[str] = []

    @field_validator('tags', mode='before')
    @classmethod
    def parse_tags(cls, v):
        print(f"  [DEBUG] parse_tags called with: {repr(v)} (type: {type(v).__name__})")
        if isinstance(v, list):
            print(f"  [DEBUG] tags is list, returning as-is")
            return v
        if isinstance(v, str):
            print(f"  [DEBUG] tags is string, parsing JSON")
            try:
                result = json.loads(v)
                print(f"  [DEBUG] parsed successfully: {result}")
                return result
            except Exception as e:
                print(f"  [DEBUG] JSON parse failed: {e}")
                return []
        print(f"  [DEBUG] tags is unknown type, returning empty list")
        return []

async def main():
    company_id = 'ea6b244d-bf67-43b0-84d8-062cb6df2ade'

    # Mimic the exact same pattern as business.py
    db = await get_db_connection()

    query = """
        SELECT id, name, phone, email, "companyName", address, platform, "profileUrl", source, status, tags
        FROM "Lead"
        WHERE "companyId" = $1
    """

    print("Fetching leads using db.fetch (like the API does)...")
    leads = await db.fetch(query, company_id)
    print(f"Fetched {len(leads)} leads\n")

    print("Converting to LeadResponse using list comprehension (like the API does)...")
    try:
        result = [LeadResponse(**dict(r)) for r in leads]
        print(f"\nSUCCESS: {len(result)} leads converted")
    except Exception as e:
        print(f"\nERROR: {type(e).__name__}: {e}")

    await db.close()

asyncio.run(main())