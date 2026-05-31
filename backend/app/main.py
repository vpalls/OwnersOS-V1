from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from app.routers import dashboard, receivables, payables, personal, bank

app = FastAPI(
    title="OwnerOS API",
    description="Financial Intelligence Dashboard — POC v0.1",
    version="0.1.0",
)

origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"])
app.include_router(receivables.router, prefix="/api/receivables", tags=["Receivables"])
app.include_router(payables.router, prefix="/api/payables", tags=["Payables"])
app.include_router(personal.router, prefix="/api/personal", tags=["Personal"])
app.include_router(bank.router,     prefix="/api/bank",     tags=["Bank Scraper"])


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "owneros-api"}


@app.get("/")
def root():
    return {"message": "OwnerOS API v0.1 — visit /docs for Swagger UI"}
