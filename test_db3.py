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
        if isinstance(v, list):
            return v
        if isinstance(v, str):
            try:
                return json.loads(v)
            except:
                return []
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

    leads = await conn.fetch(query, company_id)
    print(f"Found {len(leads)} leads")

    results = []
    for r in leads:
        row_dict = dict(r)
        try:
            lead = LeadResponse(**row_dict)
            results.append(lead)
        except Exception as e:
            print(f"\nError parsing row: {e}")
            print(f"Row data: {row_dict}")
            break

    print(f"\nSuccessfully parsed {len(results)} leads")

    # Test serialization
    if results:
        first = results[0]
        print(f"\nFirst lead: id={first.id}, company={first.company}, tags={first.tags}")
        print(f"Model dict: {first.model_dump()}")

    await conn.close()

asyncio.run(test())