import httpx
from fastapi import APIRouter, HTTPException
from pydantic_settings import BaseSettings, SettingsConfigDict

router = APIRouter()


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    supabase_url: str = ""
    supabase_publishable_key: str = ""


@router.get("/centres")
async def centres():
    config = Settings()
    if not config.supabase_url or not config.supabase_publishable_key:
        raise HTTPException(503, "Supabase is not configured")
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            response = await client.get(
                config.supabase_url.rstrip("/") + "/rest/v1/procurement_centres",
                headers={"apikey": config.supabase_publishable_key},
                params={"select": "id,code,name,district,state", "order": "name.asc"},
            )
            response.raise_for_status()
            rows = response.json()
            if not isinstance(rows, list):
                raise ValueError()
            return rows
    except (httpx.HTTPError, ValueError):
        raise HTTPException(502, "Cannot load Supabase centres") from None
