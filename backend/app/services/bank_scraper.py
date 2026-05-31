"""
bank_scraper.py
---------------
Simulates a bank login + MFA + account scraping workflow.

In the POC this is fully mock — no real HTTP calls are made.
The structure mirrors what a real Playwright/Selenium scraper would do:
  1. POST credentials  → session token
  2. POST MFA code     → authenticated session
  3. GET account list  → find the checking account
  4. GET transactions  → return parsed rows

When you graduate from POC to production, replace the `_mock_*`
methods with real Playwright page interactions against your bank's
web portal. The public interface (login / verify_mfa / get_transactions)
stays identical so the router never changes.
"""

import asyncio
import uuid
import json
import os
from datetime import datetime, timedelta
from typing import Optional
from enum import Enum


# ── Session state ────────────────────────────────────────────────────────────

class SessionState(str, Enum):
    IDLE         = "idle"
    AWAITING_MFA = "awaiting_mfa"
    AUTHENTICATED = "authenticated"
    FAILED       = "failed"


class BankSession:
    def __init__(self):
        self.session_id: str = str(uuid.uuid4())
        self.state: SessionState = SessionState.IDLE
        self.username: Optional[str] = None
        self.created_at: datetime = datetime.utcnow()
        self.authenticated_at: Optional[datetime] = None
        self.error: Optional[str] = None


# In-memory session store (POC only — use Redis in production)
_sessions: dict[str, BankSession] = {}


# ── Preconfigured credentials (POC) ─────────────────────────────────────────

MOCK_CREDENTIALS = {
    "username": os.getenv("BANK_USER", "owner_demo"),
    "password": os.getenv("BANK_PASS", "SecurePass123"),
    "mfa_code": os.getenv("BANK_MFA",  "00000"),
}


# ── Public interface ─────────────────────────────────────────────────────────

async def initiate_login(username: str, password: str) -> BankSession:
    """Step 1 — validate credentials and create a pending-MFA session."""
    await asyncio.sleep(0.6)   # simulate network latency

    session = BankSession()
    session.username = username

    if username == MOCK_CREDENTIALS["username"] and password == MOCK_CREDENTIALS["password"]:
        session.state = SessionState.AWAITING_MFA
    else:
        session.state = SessionState.FAILED
        session.error = "Invalid username or password"

    _sessions[session.session_id] = session
    return session


async def verify_mfa(session_id: str, mfa_code: str) -> BankSession:
    """Step 2 — submit MFA code to complete authentication."""
    await asyncio.sleep(0.4)

    session = _sessions.get(session_id)
    if not session:
        raise ValueError("Session not found")

    if session.state != SessionState.AWAITING_MFA:
        session.state = SessionState.FAILED
        session.error = "Session is not awaiting MFA"
        return session

    if mfa_code == MOCK_CREDENTIALS["mfa_code"]:
        session.state = SessionState.AUTHENTICATED
        session.authenticated_at = datetime.utcnow()
    else:
        session.state = SessionState.FAILED
        session.error = "Invalid MFA code"

    return session


async def get_transactions(session_id: str, account_type: str = "checking") -> dict:
    """Step 3 — scrape transactions from the specified account type."""
    await asyncio.sleep(0.8)

    session = _sessions.get(session_id)
    if not session or session.state != SessionState.AUTHENTICATED:
        raise ValueError("Not authenticated")

    transactions = _generate_mock_transactions()
    balance = _compute_running_balance(transactions)

    return {
        "session_id": session_id,
        "scraped_at": datetime.utcnow().isoformat(),
        "account": {
            "type": account_type,
            "name": "Business Checking — ****4821",
            "institution": "First National Bank (Mock)",
            "current_balance": balance,
            "available_balance": balance - 1500,   # typical hold reserve
            "currency": "USD",
        },
        "transactions": transactions,
        "summary": _summarize(transactions),
    }


def get_session(session_id: str) -> Optional[BankSession]:
    return _sessions.get(session_id)


# ── Mock data generation ─────────────────────────────────────────────────────

def _generate_mock_transactions() -> list[dict]:
    """
    25 realistic checking-account transactions for a staffing augmentation firm.
    Mix of credits (client payments) and debits (payroll, AP, overhead).
    """
    today = datetime(2026, 5, 15)

    raw = [
        # ── CREDITS — client invoice payments ────────────────────────────
        {
            "date_offset": -1,
            "description": "ACH CREDIT - TECHCORP INC PAYMENT INV-001",
            "amount": 18400.00,
            "type": "credit",
            "category": "Client Payment",
            "reference": "ACH20260514-TC001",
            "counterparty": "TechCorp Inc",
        },
        {
            "date_offset": -3,
            "description": "WIRE CREDIT - MERIDIAN GROUP CONSULTING FEES",
            "amount": 22500.00,
            "type": "credit",
            "category": "Client Payment",
            "reference": "WIRE20260512-MG002",
            "counterparty": "Meridian Group",
        },
        {
            "date_offset": -5,
            "description": "ACH CREDIT - APEX STAFFING SOLUTIONS WK04",
            "amount": 11300.00,
            "type": "credit",
            "category": "Client Payment",
            "reference": "ACH20260510-AS003",
            "counterparty": "Apex Staffing Solutions",
        },
        {
            "date_offset": -7,
            "description": "ACH CREDIT - GLOBALTECH INC STAFF AUG MAY",
            "amount": 14200.00,
            "type": "credit",
            "category": "Client Payment",
            "reference": "ACH20260508-GT005",
            "counterparty": "GlobalTech Inc",
        },
        {
            "date_offset": -10,
            "description": "ACH CREDIT - NEXUS CONSULTING GROUP INV-APR",
            "amount": 9750.00,
            "type": "credit",
            "category": "Client Payment",
            "reference": "ACH20260505-NC006",
            "counterparty": "Nexus Consulting Group",
        },
        {
            "date_offset": -14,
            "description": "WIRE CREDIT - HEALTHCARE SYSTEMS LLC INVOICE",
            "amount": 31200.00,
            "type": "credit",
            "category": "Client Payment",
            "reference": "WIRE20260501-HS007",
            "counterparty": "Healthcare Systems LLC",
        },
        # ── DEBITS — payroll ──────────────────────────────────────────────
        {
            "date_offset": -1,
            "description": "PAYCHEX PAYROLL DIR DEP MAY 15 RUN",
            "amount": -30650.00,
            "type": "debit",
            "category": "Payroll",
            "reference": "PAYCHEX20260514-A",
            "counterparty": "Paychex Inc",
        },
        {
            "date_offset": -1,
            "description": "PAYCHEX TAX FILING MAY 15 PERIOD",
            "amount": -6842.00,
            "type": "debit",
            "category": "Payroll Tax",
            "reference": "PAYCHEX20260514-T",
            "counterparty": "Paychex Inc",
        },
        {
            "date_offset": -16,
            "description": "PAYCHEX PAYROLL DIR DEP MAY 1 RUN",
            "amount": -29800.00,
            "type": "debit",
            "category": "Payroll",
            "reference": "PAYCHEX20260501-A",
            "counterparty": "Paychex Inc",
        },
        {
            "date_offset": -16,
            "description": "PAYCHEX TAX FILING MAY 1 PERIOD",
            "amount": -6650.00,
            "type": "debit",
            "category": "Payroll Tax",
            "reference": "PAYCHEX20260501-T",
            "counterparty": "Paychex Inc",
        },
        # ── DEBITS — rent & facilities ────────────────────────────────────
        {
            "date_offset": -15,
            "description": "ACH DEBIT - OFFICE LEASE MAY 2026",
            "amount": -3800.00,
            "type": "debit",
            "category": "Rent",
            "reference": "LEASE20260501-OF",
            "counterparty": "Harbor Properties LLC",
        },
        # ── DEBITS — insurance ────────────────────────────────────────────
        {
            "date_offset": -15,
            "description": "ACH DEBIT - HARTFORD BUSINESS INSURANCE",
            "amount": -1240.00,
            "type": "debit",
            "category": "Insurance",
            "reference": "HRTFRD20260501",
            "counterparty": "Hartford Financial",
        },
        # ── DEBITS — job boards & recruiting ──────────────────────────────
        {
            "date_offset": -8,
            "description": "INDEED.COM POSTING FEE MAY",
            "amount": -850.00,
            "type": "debit",
            "category": "Recruiting",
            "reference": "INDEEDMAY2026",
            "counterparty": "Indeed Inc",
        },
        {
            "date_offset": -8,
            "description": "LINKEDIN TALENT SOLUTIONS MONTHLY",
            "amount": -1200.00,
            "type": "debit",
            "category": "Recruiting",
            "reference": "LINKEDIN20260507",
            "counterparty": "LinkedIn Corp",
        },
        # ── DEBITS — software & subscriptions ────────────────────────────
        {
            "date_offset": -2,
            "description": "QUICKBOOKS ONLINE MONTHLY SUBSCRIPTION",
            "amount": -85.00,
            "type": "debit",
            "category": "Software",
            "reference": "QBO20260513",
            "counterparty": "Intuit Inc",
        },
        {
            "date_offset": -2,
            "description": "MICROSOFT 365 BUSINESS PLAN",
            "amount": -220.00,
            "type": "debit",
            "category": "Software",
            "reference": "MSFT20260513",
            "counterparty": "Microsoft Corp",
        },
        {
            "date_offset": -4,
            "description": "BULLHORN ATS MONTHLY LICENSE",
            "amount": -490.00,
            "type": "debit",
            "category": "Software",
            "reference": "BULLHORN20260511",
            "counterparty": "Bullhorn Inc",
        },
        # ── DEBITS — utilities ────────────────────────────────────────────
        {
            "date_offset": -12,
            "description": "COMCAST BUSINESS INTERNET MAY",
            "amount": -310.00,
            "type": "debit",
            "category": "Utilities",
            "reference": "CMCST20260503",
            "counterparty": "Comcast Business",
        },
        {
            "date_offset": -12,
            "description": "AT&T BUSINESS PHONE LINES MAY",
            "amount": -185.00,
            "type": "debit",
            "category": "Utilities",
            "reference": "ATT20260503",
            "counterparty": "AT&T Inc",
        },
        # ── DEBITS — professional services ───────────────────────────────
        {
            "date_offset": -6,
            "description": "CPA FIRM - MONTHLY BOOKKEEPING RETAINER",
            "amount": -1500.00,
            "type": "debit",
            "category": "Professional Services",
            "reference": "CPA20260509",
            "counterparty": "Smith & Chen CPA LLC",
        },
        {
            "date_offset": -6,
            "description": "EMPLOYMENT LAW COUNSEL - MONTHLY RETAINER",
            "amount": -750.00,
            "type": "debit",
            "category": "Professional Services",
            "reference": "LAW20260509",
            "counterparty": "Davis Employment Law",
        },
        # ── DEBITS — misc. operating ──────────────────────────────────────
        {
            "date_offset": -9,
            "description": "STAPLES OFFICE SUPPLIES",
            "amount": -145.00,
            "type": "debit",
            "category": "Office Supplies",
            "reference": "STPL20260506",
            "counterparty": "Staples Inc",
        },
        {
            "date_offset": -11,
            "description": "FEDEX - DOCUMENT DELIVERY",
            "amount": -38.50,
            "type": "debit",
            "category": "Shipping",
            "reference": "FEDEX20260504",
            "counterparty": "FedEx Corp",
        },
        # ── CREDIT — owner capital injection (bridge) ─────────────────────
        {
            "date_offset": -13,
            "description": "OWNER TRANSFER - CAPITAL INJECTION",
            "amount": 15000.00,
            "type": "credit",
            "category": "Owner Contribution",
            "reference": "OWNXFR20260502",
            "counterparty": "JS Personal Account",
        },
        # ── DEBIT — estimated tax payment ────────────────────────────────
        {
            "date_offset": -15,
            "description": "IRS ESTIMATED TAX Q2 2026",
            "amount": -4500.00,
            "type": "debit",
            "category": "Tax Payment",
            "reference": "IRS20260501-Q2",
            "counterparty": "US Treasury / IRS",
        },
    ]

    txns = []
    for i, r in enumerate(raw):
        txn_date = today + timedelta(days=r["date_offset"])
        txns.append({
            "txn_id": f"TXN-{str(i+1).zfill(3)}",
            "date": txn_date.strftime("%Y-%m-%d"),
            "description": r["description"],
            "amount": r["amount"],
            "type": r["type"],
            "category": r["category"],
            "reference": r["reference"],
            "counterparty": r["counterparty"],
            "status": "posted",
        })

    # sort newest first
    txns.sort(key=lambda x: x["date"], reverse=True)
    return txns


def _compute_running_balance(transactions: list[dict]) -> float:
    """Derive current balance from transactions (POC: seed from known value)."""
    seed_balance = 48750.00
    return round(seed_balance, 2)


def _summarize(transactions: list[dict]) -> dict:
    credits = [t for t in transactions if t["type"] == "credit"]
    debits  = [t for t in transactions if t["type"] == "debit"]
    by_category: dict[str, float] = {}
    for t in transactions:
        by_category[t["category"]] = round(
            by_category.get(t["category"], 0) + abs(t["amount"]), 2
        )
    return {
        "total_credits": round(sum(t["amount"] for t in credits), 2),
        "total_debits":  round(sum(abs(t["amount"]) for t in debits), 2),
        "transaction_count": len(transactions),
        "credit_count": len(credits),
        "debit_count":  len(debits),
        "by_category": by_category,
    }
