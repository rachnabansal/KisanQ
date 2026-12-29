"""Read-only demo smoke check. Run from backend after seeding."""
import httpx
from dotenv import dotenv_values
from fastapi.testclient import TestClient

from app.api.centres import Settings
from app.main import app


def check(condition, label):
    if not condition:
        raise SystemExit("FAIL " + label)
    print("PASS " + label)


def main():
    settings = Settings()
    web = dotenv_values("../frontend/.env")
    key = settings.supabase_publishable_key
    url = settings.supabase_url.rstrip("/")
    check(url.startswith("https://") and url.endswith(".supabase.co") and
          web.get("VITE_SUPABASE_URL", "").rstrip("/") == url and
          key.startswith("sb_publishable_") and web.get("VITE_SUPABASE_PUBLISHABLE_KEY") == key,
          "frontend and backend agree on hosted project and publishable key")
    with TestClient(app) as client:
        res = client.get("/api/v1/centres")
        check(res.status_code == 200, "FastAPI GET /api/v1/centres returned 200 using live Supabase")
        check({"DEMO-MAN", "DEMO-MYS"} <= {r["code"] for r in res.json()}, "both demo centres")
    with httpx.Client(base_url=url + "/rest/v1/", headers={"apikey": key}) as client:
        res = client.get("crops?select=name")
        check(res.status_code == 200 and {"Paddy", "Ragi", "Maize"} <=
              {r["name"] for r in res.json()}, "three demo crops")
        for table in ("profiles", "slots", "bookings", "payments", "queue_tokens",
                      "notifications", "procurements", "queue_history"):
            res = client.get(table, params={"select": "*", "limit": 0})
            check(res.status_code in (401, 403) and res.json().get("code") == "42501",
                  "anonymous SELECT denied on " + table)


if __name__ == "__main__":
    try:
        main()
    except httpx.HTTPError:
        raise SystemExit("Hosted request failed. Check network access.") from None
