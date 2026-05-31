"""
bank.py  —  /api/bank/*
-----------------------
Three-step bank connection flow:
  POST /api/bank/connect          → initiate login (returns session_id)
  POST /api/bank/verify-mfa       → submit MFA code
  GET  /api/bank/transactions     → fetch + return scraped transactions
  GET  /api/bank/status/{sid}     → poll session state
  GET  /api/bank/scrape-stream    → SSE real-time step progress
"""

import asyncio
import json
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.services.bank_scraper import (
    initiate_login, verify_mfa, get_transactions,
    get_session, SessionState,
)

router = APIRouter()


# ── Request models ────────────────────────────────────────────────────────────

class ConnectRequest(BaseModel):
    username: str
    password: str

class MFARequest(BaseModel):
    session_id: str
    mfa_code: str

class TransactionRequest(BaseModel):
    session_id: str
    account_type: str = "checking"


# ── Endpoints ─────────────────────────────────────────────────────────────────

@router.post("/connect")
async def connect(body: ConnectRequest):
    """Step 1 — submit credentials, receive session_id."""
    session = await initiate_login(body.username, body.password)
    if session.state == SessionState.FAILED:
        raise HTTPException(status_code=401, detail=session.error)
    return {
        "session_id": session.session_id,
        "state": session.state,
        "message": "Credentials accepted. MFA code sent to registered device.",
    }


@router.post("/verify-mfa")
async def verify(body: MFARequest):
    """Step 2 — submit MFA, complete authentication."""
    try:
        session = await verify_mfa(body.session_id, body.mfa_code)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    if session.state == SessionState.FAILED:
        raise HTTPException(status_code=401, detail=session.error)

    return {
        "session_id": session.session_id,
        "state": session.state,
        "message": "Authentication successful. Ready to fetch transactions.",
    }


@router.get("/transactions")
async def transactions(session_id: str, account_type: str = "checking"):
    """Step 3 — scrape and return transactions."""
    try:
        data = await get_transactions(session_id, account_type)
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))
    return data


@router.get("/status/{session_id}")
async def status(session_id: str):
    """Poll session state."""
    session = get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return {
        "session_id": session.session_id,
        "state": session.state,
        "error": session.error,
    }


@router.get("/scrape-stream")
async def scrape_stream(username: str, password: str, mfa_code: str, account_type: str = "checking"):
    """
    SSE endpoint — runs the full 3-step flow and emits progress events.
    The frontend EventSource connects here and renders a live status log.
    """
    async def event_gen():
        def emit(event: str, data: dict) -> str:
            return f"event: {event}\ndata: {json.dumps(data)}\n\n"

        # Step 1 — Login
        yield emit("progress", {"step": 1, "total": 4, "message": "Connecting to bank portal…", "status": "running"})
        await asyncio.sleep(0.5)

        session = await initiate_login(username, password)
        if session.state == SessionState.FAILED:
            yield emit("error", {"message": session.error or "Login failed"})
            return

        yield emit("progress", {"step": 1, "total": 4, "message": "Credentials verified ✓", "status": "done"})
        await asyncio.sleep(0.3)

        # Step 2 — MFA
        yield emit("progress", {"step": 2, "total": 4, "message": f"Submitting MFA code {mfa_code}…", "status": "running"})
        await asyncio.sleep(0.4)

        session = await verify_mfa(session.session_id, mfa_code)
        if session.state == SessionState.FAILED:
            yield emit("error", {"message": session.error or "MFA failed"})
            return

        yield emit("progress", {"step": 2, "total": 4, "message": "MFA verified ✓", "status": "done"})
        await asyncio.sleep(0.3)

        # Step 3 — Navigate to checking
        yield emit("progress", {"step": 3, "total": 4, "message": f"Navigating to {account_type} account…", "status": "running"})
        await asyncio.sleep(0.6)
        yield emit("progress", {"step": 3, "total": 4, "message": "Account located ✓", "status": "done"})
        await asyncio.sleep(0.2)

        # Step 4 — Scrape transactions
        yield emit("progress", {"step": 4, "total": 4, "message": "Scraping transactions…", "status": "running"})
        data = await get_transactions(session.session_id, account_type)
        count = data["summary"]["transaction_count"]

        yield emit("progress", {"step": 4, "total": 4, "message": f"Scraped {count} transactions ✓", "status": "done"})
        await asyncio.sleep(0.2)

        yield emit("complete", {"data": data})

    return StreamingResponse(event_gen(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
