from fastapi.testclient import TestClient

from app.main import app


def test_pages_origin():
    with TestClient(app) as client:
        for origin in ("https://kisanq.pages.dev", "https://other.invalid"):
            response = client.get("/api/v1/health", headers={"Origin": origin})
            assert response.status_code == 200
            assert response.headers.get("access-control-allow-origin") == (
                origin if origin == "https://kisanq.pages.dev" else None
            )
