import asyncio
import asyncpg
from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
import json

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

async def test():
    conn = await asyncpg.connect(
        host='100.100.30.61',
        port=5488,
        user='postgres',
        password='zju.edu.cn.bj',
        database='ai_market_message'
    )

    company_id = 'ea6b244d-bf67-43b0-84d8-062cb6df2ade'

    query = '''
        SELECT id, name, phone, email, "companyName", address, platform, "profileUrl", source, status, tags
        FROM "Lead"
        WHERE "companyId" = $1
    '''

    print("Fetching leads from database...")
    leads = await conn.fetch(query, company_id)
    print(f"Fetched {len(leads)} leads\n")

    print("Starting conversion to LeadResponse objects...")
    results = []
    for i, r in enumerate(leads):
        row_dict = dict(r)
        print(f"\n--- Processing lead #{i+1} (id={row_dict['id'][:20]}...) ---")
        try:
            lead = LeadResponse(**row_dict)
            results.append(lead)
            print(f"  SUCCESS: id={lead.id}, company={lead.company}, tags={lead.tags}")
        except Exception as e:
            print(f"  ERROR: {type(e).__name__}: {e}")
            print(f"  Row data: {row_dict}")
            break

    print(f"\n\nFinal result: {len(results)} leads converted successfully")

    await conn.close()

asyncio.run(test())