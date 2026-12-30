from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.health import router
from app.api.centres import router as centres_router

app = FastAPI(title="KisanQ API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://kisanq.pages.dev"],
    allow_methods=["GET"],
)
app.include_router(router, prefix="/api/v1")
app.include_router(centres_router, prefix="/api/v1")
