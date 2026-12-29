from unittest.mock import AsyncMock, patch

import httpx
from fastapi.testclient import TestClient

from app.main import app


def test_centres(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", "")
    with TestClient(app) as client:
        assert client.get("/api/v1/centres").status_code == 503
        monkeypatch.setenv("SUPABASE_URL", "https://example.test")
        monkeypatch.setenv("SUPABASE_PUBLISHABLE_KEY", "demo")
        with patch("httpx.AsyncClient.get", new_callable=AsyncMock) as get:
            get.return_value = httpx.Response(
                200, json=[{"name": "Demo"}], request=httpx.Request("GET", "https://example.test")
            )
            assert client.get("/api/v1/centres").json() == [{"name": "Demo"}]
            assert get.call_args.kwargs["headers"] == {"apikey": "demo"}
            get.side_effect = httpx.ConnectError("offline")
            assert client.get("/api/v1/centres").status_code == 502
