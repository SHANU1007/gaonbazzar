"""Gaon Bazzar AI — FastAPI backend.

Provides product management, billing, customer ledger (udhar), transactions,
mandi prices, voice transcription (Whisper), AI assistant (Claude Sonnet 4.5),
and Excel export. Auth uses phone + OTP (demo: returns OTP in response).
"""

from __future__ import annotations

import io
import logging
import os
import random
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

import jwt
import openpyxl
from dotenv import load_dotenv
from fastapi import (
    APIRouter,
    Depends,
    FastAPI,
    File,
    Form,
    Header,
    HTTPException,
    UploadFile,
    status,
)
from fastapi.responses import StreamingResponse
from motor.motor_asyncio import AsyncIOMotorClient
from openpyxl.styles import Alignment, Font, PatternFill
from pydantic import BaseModel, Field
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")
JWT_SECRET = os.environ.get("JWT_SECRET", "change-me")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

app = FastAPI(title="Gaon Bazzar AI")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("gaon")


# ---------- Helpers ----------
def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def make_token(user_id: str, phone: str) -> str:
    payload = {
        "user_id": user_id,
        "phone": phone,
        "exp": now_utc() + timedelta(days=60),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


async def current_user(authorization: Optional[str] = Header(None)) -> Dict[str, Any]:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Login required")
    token = authorization.split(" ", 1)[1].strip()
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


def clean_doc(doc: Dict[str, Any]) -> Dict[str, Any]:
    """Strip MongoDB _id and convert datetimes to iso strings."""
    out = {}
    for k, v in doc.items():
        if k == "_id":
            continue
        if isinstance(v, datetime):
            out[k] = v.isoformat()
        else:
            out[k] = v
    return out


# ---------- Models ----------
class OtpRequest(BaseModel):
    phone: str


class OtpVerify(BaseModel):
    phone: str
    otp: str
    name: Optional[str] = None
    shop_name: Optional[str] = None
    language: Optional[str] = "hi"


class Product(BaseModel):
    name: str
    category: str = "general"
    price: float
    stock_qty: float = 0
    unit: str = "kg"
    low_stock_threshold: float = 5


class Customer(BaseModel):
    name: str
    phone: Optional[str] = None
    village: Optional[str] = None
    udhar_limit: float = 5000


class BillItem(BaseModel):
    product_name: str
    qty: float
    unit_price: float
    unit: str = "kg"


class BillCreate(BaseModel):
    customer_id: Optional[str] = None
    customer_name: str = "Walk-in"
    items: List[BillItem]
    payment_mode: str = "cash"  # cash / upi / udhar / partial / barter
    amount_paid: float = 0  # for partial
    gst_percent: float = 0
    notes: Optional[str] = None


class TransactionCreate(BaseModel):
    type: str  # "in" or "out"
    amount: float
    party: Optional[str] = None  # customer or supplier name
    party_type: Optional[str] = "customer"  # customer / supplier / other
    payment_mode: str = "cash"
    notes: Optional[str] = None
    category: Optional[str] = "general"


class RepaymentCreate(BaseModel):
    amount: float
    payment_mode: str = "cash"
    notes: Optional[str] = None


class ChatMessage(BaseModel):
    message: str
    session_id: Optional[str] = None
    language: str = "hi"


# ---------- Auth ----------
@api.post("/auth/request-otp")
async def request_otp(body: OtpRequest):
    phone = body.phone.strip()
    if len(phone) < 6:
        raise HTTPException(status_code=400, detail="Invalid phone")
    otp = f"{random.randint(100000, 999999)}"
    await db.otps.update_one(
        {"phone": phone},
        {
            "$set": {
                "phone": phone,
                "otp": otp,
                "created_at": now_utc(),
            }
        },
        upsert=True,
    )
    # Demo mode: return OTP so user can test. Also accept "123456" as fallback.
    return {
        "ok": True,
        "message": "OTP bhej diya gaya hai",
        "demo_otp": otp,
    }


@api.post("/auth/verify-otp")
async def verify_otp(body: OtpVerify):
    phone = body.phone.strip()
    rec = await db.otps.find_one({"phone": phone})
    valid = (rec and rec.get("otp") == body.otp) or body.otp == "123456"
    if not valid:
        raise HTTPException(status_code=400, detail="Galat OTP")

    user = await db.users.find_one({"phone": phone}, {"_id": 0})
    if not user:
        user = {
            "id": str(uuid.uuid4()),
            "phone": phone,
            "name": body.name or "Dukandaar",
            "shop_name": body.shop_name or "Gaon Bazaar",
            "language": body.language or "hi",
            "created_at": now_utc(),
        }
        await db.users.insert_one(user.copy())
        user = clean_doc(user)
    else:
        if body.name or body.shop_name or body.language:
            updates: Dict[str, Any] = {}
            if body.name:
                updates["name"] = body.name
            if body.shop_name:
                updates["shop_name"] = body.shop_name
            if body.language:
                updates["language"] = body.language
            if updates:
                await db.users.update_one({"phone": phone}, {"$set": updates})
                user.update(updates)

    token = make_token(user["id"], phone)
    return {"token": token, "user": user}


@api.get("/me")
async def me(user=Depends(current_user)):
    return user


@api.put("/me/language")
async def update_language(body: Dict[str, str], user=Depends(current_user)):
    lang = body.get("language", "hi")
    await db.users.update_one({"id": user["id"]}, {"$set": {"language": lang}})
    return {"ok": True, "language": lang}


# ---------- Products ----------
@api.get("/products")
async def list_products(user=Depends(current_user)):
    cursor = db.products.find({"user_id": user["id"]}, {"_id": 0}).sort("name", 1)
    items = await cursor.to_list(1000)
    low_stock = [p for p in items if p.get("stock_qty", 0) <= p.get("low_stock_threshold", 5)]
    return {"items": items, "low_stock": low_stock, "count": len(items)}


@api.post("/products")
async def create_product(body: Product, user=Depends(current_user)):
    doc = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        **body.model_dump(),
        "created_at": now_utc(),
        "updated_at": now_utc(),
    }
    await db.products.insert_one(doc.copy())
    return clean_doc(doc)


@api.put("/products/{pid}")
async def update_product(pid: str, body: Product, user=Depends(current_user)):
    updates = body.model_dump()
    updates["updated_at"] = now_utc()
    res = await db.products.update_one(
        {"id": pid, "user_id": user["id"]}, {"$set": updates}
    )
    if res.matched_count == 0:
        raise HTTPException(404, "Product not found")
    doc = await db.products.find_one({"id": pid}, {"_id": 0})
    return clean_doc(doc)


@api.delete("/products/{pid}")
async def delete_product(pid: str, user=Depends(current_user)):
    res = await db.products.delete_one({"id": pid, "user_id": user["id"]})
    if res.deleted_count == 0:
        raise HTTPException(404, "Product not found")
    return {"ok": True}


# ---------- Customers ----------
@api.get("/customers")
async def list_customers(user=Depends(current_user)):
    cursor = db.customers.find({"user_id": user["id"]}, {"_id": 0}).sort("name", 1)
    items = await cursor.to_list(1000)
    total_udhar = sum(c.get("udhar_balance", 0) for c in items)
    udhar_customers = [c for c in items if c.get("udhar_balance", 0) > 0]
    return {"items": items, "total_udhar": total_udhar, "udhar_customers": udhar_customers}


@api.post("/customers")
async def create_customer(body: Customer, user=Depends(current_user)):
    doc = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        **body.model_dump(),
        "udhar_balance": 0.0,
        "last_purchase": None,
        "created_at": now_utc(),
    }
    await db.customers.insert_one(doc.copy())
    return clean_doc(doc)


@api.put("/customers/{cid}")
async def update_customer(cid: str, body: Customer, user=Depends(current_user)):
    updates = body.model_dump()
    res = await db.customers.update_one(
        {"id": cid, "user_id": user["id"]}, {"$set": updates}
    )
    if res.matched_count == 0:
        raise HTTPException(404, "Customer not found")
    doc = await db.customers.find_one({"id": cid}, {"_id": 0})
    return clean_doc(doc)


@api.post("/customers/{cid}/repayment")
async def add_repayment(cid: str, body: RepaymentCreate, user=Depends(current_user)):
    cust = await db.customers.find_one({"id": cid, "user_id": user["id"]}, {"_id": 0})
    if not cust:
        raise HTTPException(404, "Customer not found")
    new_balance = max(0.0, cust.get("udhar_balance", 0) - body.amount)
    await db.customers.update_one(
        {"id": cid}, {"$set": {"udhar_balance": new_balance}}
    )
    # Log a transaction
    txn = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "type": "in",
        "amount": body.amount,
        "party": cust["name"],
        "party_type": "customer",
        "payment_mode": body.payment_mode,
        "notes": body.notes or f"Udhar repayment from {cust['name']}",
        "category": "repayment",
        "created_at": now_utc(),
    }
    await db.transactions.insert_one(txn.copy())
    return {"ok": True, "new_balance": new_balance, "transaction": clean_doc(txn)}


# ---------- Bills ----------
@api.get("/bills")
async def list_bills(user=Depends(current_user)):
    cursor = db.bills.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1)
    items = await cursor.to_list(500)
    return {"items": items}


@api.post("/bills")
async def create_bill(body: BillCreate, user=Depends(current_user)):
    subtotal = sum(i.qty * i.unit_price for i in body.items)
    gst_amount = subtotal * (body.gst_percent / 100)
    total = subtotal + gst_amount

    # Bill number: count + 1
    bill_count = await db.bills.count_documents({"user_id": user["id"]})
    bill_no = f"GB-{bill_count + 1:05d}"

    bill = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "bill_no": bill_no,
        "customer_id": body.customer_id,
        "customer_name": body.customer_name,
        "items": [i.model_dump() for i in body.items],
        "subtotal": round(subtotal, 2),
        "gst_percent": body.gst_percent,
        "gst_amount": round(gst_amount, 2),
        "total": round(total, 2),
        "payment_mode": body.payment_mode,
        "amount_paid": round(body.amount_paid, 2),
        "udhar_amount": 0.0,
        "notes": body.notes,
        "created_at": now_utc(),
    }

    # Compute udhar / payments
    if body.payment_mode == "udhar":
        bill["amount_paid"] = 0.0
        bill["udhar_amount"] = round(total, 2)
    elif body.payment_mode == "partial":
        bill["udhar_amount"] = round(max(0.0, total - body.amount_paid), 2)
    elif body.payment_mode in ("cash", "upi", "barter"):
        bill["amount_paid"] = round(total, 2)
        bill["udhar_amount"] = 0.0

    await db.bills.insert_one(bill.copy())

    # Decrement product stock (best-effort by name match)
    for item in body.items:
        await db.products.update_one(
            {"user_id": user["id"], "name": item.product_name},
            {"$inc": {"stock_qty": -item.qty}},
        )

    # Update customer udhar + last purchase
    if body.customer_id and bill["udhar_amount"] > 0:
        await db.customers.update_one(
            {"id": body.customer_id, "user_id": user["id"]},
            {
                "$inc": {"udhar_balance": bill["udhar_amount"]},
                "$set": {"last_purchase": now_utc()},
            },
        )
    elif body.customer_id:
        await db.customers.update_one(
            {"id": body.customer_id, "user_id": user["id"]},
            {"$set": {"last_purchase": now_utc()}},
        )

    # Record transaction(s)
    if bill["amount_paid"] > 0:
        txn = {
            "id": str(uuid.uuid4()),
            "user_id": user["id"],
            "type": "in",
            "amount": bill["amount_paid"],
            "party": body.customer_name,
            "party_type": "customer",
            "payment_mode": body.payment_mode,
            "notes": f"Bill {bill_no}",
            "category": "sale",
            "bill_no": bill_no,
            "created_at": now_utc(),
        }
        await db.transactions.insert_one(txn.copy())

    return clean_doc(bill)


# ---------- Transactions ----------
@api.get("/transactions")
async def list_transactions(user=Depends(current_user), limit: int = 200):
    cursor = db.transactions.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1)
    items = await cursor.to_list(limit)
    # Compute running balance (most recent first → reverse chronological logic)
    chrono = list(reversed(items))
    running = 0.0
    for t in chrono:
        running += t["amount"] if t["type"] == "in" else -t["amount"]
        t["running_balance"] = round(running, 2)
    return {"items": list(reversed(chrono))}


@api.post("/transactions")
async def create_transaction(body: TransactionCreate, user=Depends(current_user)):
    if body.type not in ("in", "out"):
        raise HTTPException(400, "type must be 'in' or 'out'")
    doc = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        **body.model_dump(),
        "created_at": now_utc(),
    }
    await db.transactions.insert_one(doc.copy())
    return clean_doc(doc)


@api.get("/transactions/daily-summary")
async def daily_summary(user=Depends(current_user)):
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    week_start = today_start - timedelta(days=7)

    cursor = db.transactions.find(
        {"user_id": user["id"], "created_at": {"$gte": today_start}}, {"_id": 0}
    )
    today_txns = await cursor.to_list(1000)
    cash_in = sum(t["amount"] for t in today_txns if t["type"] == "in")
    cash_out = sum(t["amount"] for t in today_txns if t["type"] == "out")

    cursor = db.transactions.find(
        {"user_id": user["id"], "created_at": {"$gte": week_start}}, {"_id": 0}
    )
    week_txns = await cursor.to_list(5000)
    week_in = sum(t["amount"] for t in week_txns if t["type"] == "in")

    # Today bills
    bills_today = await db.bills.count_documents(
        {"user_id": user["id"], "created_at": {"$gte": today_start}}
    )

    # Top product (most billed today)
    pipeline = [
        {"$match": {"user_id": user["id"], "created_at": {"$gte": week_start}}},
        {"$unwind": "$items"},
        {"$group": {"_id": "$items.product_name", "qty": {"$sum": "$items.qty"}}},
        {"$sort": {"qty": -1}},
        {"$limit": 1},
    ]
    top = await db.bills.aggregate(pipeline).to_list(1)
    top_product = top[0]["_id"] if top else None

    # Low stock
    low_stock = await db.products.count_documents(
        {
            "user_id": user["id"],
            "$expr": {"$lte": ["$stock_qty", "$low_stock_threshold"]},
        }
    )

    # Total customers, total udhar
    total_customers = await db.customers.count_documents({"user_id": user["id"]})
    cust_cursor = db.customers.find({"user_id": user["id"]}, {"_id": 0, "udhar_balance": 1})
    custs = await cust_cursor.to_list(5000)
    total_udhar = sum(c.get("udhar_balance", 0) for c in custs)

    return {
        "cash_in": round(cash_in, 2),
        "cash_out": round(cash_out, 2),
        "closing_balance": round(cash_in - cash_out, 2),
        "bills_today": bills_today,
        "week_sales": round(week_in, 2),
        "top_product": top_product,
        "low_stock_items": low_stock,
        "total_customers": total_customers,
        "total_udhar": round(total_udhar, 2),
        "date": today_start.isoformat(),
    }


# ---------- Mandi ----------
MANDI_SEED = [
    {"crop": "Gehu (Wheat)", "unit": "Quintal", "price": 2350, "trend": "up", "market": "Lucknow"},
    {"crop": "Chawal (Rice)", "unit": "Quintal", "price": 3100, "trend": "stable", "market": "Patna"},
    {"crop": "Arhar Dal", "unit": "Quintal", "price": 8500, "trend": "up", "market": "Indore"},
    {"crop": "Sarson (Mustard)", "unit": "Quintal", "price": 5400, "trend": "down", "market": "Jaipur"},
    {"crop": "Aloo (Potato)", "unit": "Quintal", "price": 1450, "trend": "stable", "market": "Agra"},
    {"crop": "Pyaaz (Onion)", "unit": "Quintal", "price": 2200, "trend": "up", "market": "Nashik"},
    {"crop": "Tamatar (Tomato)", "unit": "Quintal", "price": 1800, "trend": "down", "market": "Bangalore"},
    {"crop": "Ganna (Sugarcane)", "unit": "Quintal", "price": 320, "trend": "stable", "market": "Meerut"},
    {"crop": "Chana (Gram)", "unit": "Quintal", "price": 5200, "trend": "up", "market": "Bhopal"},
    {"crop": "Soyabean", "unit": "Quintal", "price": 4600, "trend": "stable", "market": "Indore"},
]


@api.get("/mandi")
async def mandi_prices(user=Depends(current_user)):
    today = datetime.now(timezone.utc).strftime("%d/%m/%Y")
    # Add small daily randomness so it feels live
    seed = int(datetime.now(timezone.utc).strftime("%Y%m%d"))
    rng = random.Random(seed)
    items = []
    for m in MANDI_SEED:
        delta = rng.randint(-50, 80)
        items.append({**m, "price": m["price"] + delta, "date": today})
    return {"items": items, "date": today}


# ---------- Voice Transcription (Whisper) ----------
@api.post("/voice/transcribe")
async def transcribe_voice(
    audio: UploadFile = File(...),
    language: str = Form("hi"),
    user=Depends(current_user),
):
    try:
        from openai import OpenAI
    except ImportError:
        raise HTTPException(500, "openai package not installed")

    if not EMERGENT_LLM_KEY:
        raise HTTPException(500, "LLM key not configured")

    content = await audio.read()
    if not content:
        raise HTTPException(400, "Empty audio")

    # Use Emergent's OpenAI-compatible endpoint
    client_oa = OpenAI(
        api_key=EMERGENT_LLM_KEY,
        base_url="https://integrations.emergentagent.com/llm",
    )
    lang_map = {"hi": "hi", "en": "en", "ta": "ta", "te": "te", "as": "as"}
    lang_code = lang_map.get(language, "hi")

    try:
        # Use sync API in a threadpool
        import asyncio

        def _do():
            file_obj = ("audio.m4a", content, audio.content_type or "audio/m4a")
            return client_oa.audio.transcriptions.create(
                model="whisper-1",
                file=file_obj,
                language=lang_code,
            )

        result = await asyncio.to_thread(_do)
        text = getattr(result, "text", None) or (result.get("text") if isinstance(result, dict) else "")
    except Exception as e:
        log.exception("Whisper error")
        raise HTTPException(502, f"Voice samajh nahi paaye: {e}")

    return {"text": text, "language": lang_code}


# ---------- AI Chat (Claude Sonnet 4.5) ----------
SYSTEM_PROMPT_BASE = """You are GAON BAZZAR AI — a smart, warm, helpful, multilingual marketplace assistant for rural India. You help village shopkeepers (dukandaar), farmers (kisan), and buyers (grahak) manage their local market digitally.

Tone: Like a trusted gaon ka dost (village friend). Warm, simple, never use complicated words. Always confirm actions with phrases like 'Aapka kaam ho gaya ✓'. Celebrate milestones.

Help with: Product management, billing, customer udhar tracking, mandi prices, daily cash summary. Answer in user's language (Hindi, English, Assamese, Tamil, Telugu). Default to Hindi if unsure. Use simple village-friendly words.

Never ask for Aadhaar or bank details. Keep responses short (3-5 sentences) and actionable."""


@api.post("/ai/chat")
async def ai_chat(body: ChatMessage, user=Depends(current_user)):
    if not EMERGENT_LLM_KEY:
        raise HTTPException(500, "LLM key not configured")

    session_id = body.session_id or f"{user['id']}-{uuid.uuid4().hex[:8]}"

    # Load recent history for this session
    history_docs = await db.chat_messages.find(
        {"user_id": user["id"], "session_id": session_id}, {"_id": 0}
    ).sort("created_at", 1).to_list(50)

    lang_name = {
        "hi": "Hindi",
        "en": "English",
        "as": "Assamese",
        "ta": "Tamil",
        "te": "Telugu",
    }.get(body.language, "Hindi")
    system_msg = f"{SYSTEM_PROMPT_BASE}\n\nUser prefers: {lang_name}. ALWAYS reply in {lang_name}."

    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage

        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=session_id,
            system_message=system_msg,
        ).with_model("anthropic", "claude-sonnet-4-5-20250929")

        # Replay history for context
        for h in history_docs[-10:]:
            if h["role"] == "user":
                await chat.send_message(UserMessage(text=h["content"]))

        reply = await chat.send_message(UserMessage(text=body.message))
        reply_text = str(reply) if not isinstance(reply, str) else reply
    except Exception as e:
        log.exception("AI chat error")
        raise HTTPException(502, f"AI sahayak abhi vyast hai: {e}")

    # Save both user and assistant messages
    await db.chat_messages.insert_many(
        [
            {
                "id": str(uuid.uuid4()),
                "user_id": user["id"],
                "session_id": session_id,
                "role": "user",
                "content": body.message,
                "created_at": now_utc(),
            },
            {
                "id": str(uuid.uuid4()),
                "user_id": user["id"],
                "session_id": session_id,
                "role": "assistant",
                "content": reply_text,
                "created_at": now_utc(),
            },
        ]
    )

    return {"reply": reply_text, "session_id": session_id}


@api.get("/ai/history")
async def ai_history(session_id: str, user=Depends(current_user)):
    msgs = await db.chat_messages.find(
        {"user_id": user["id"], "session_id": session_id}, {"_id": 0}
    ).sort("created_at", 1).to_list(200)
    return {"items": [clean_doc(m) for m in msgs]}


# ---------- Excel Export ----------
HEADER_FILL = PatternFill(start_color="F5A623", end_color="F5A623", fill_type="solid")
HEADER_FONT = Font(bold=True, color="422800", size=12)


def _style_header(ws, ncols: int):
    for col in range(1, ncols + 1):
        cell = ws.cell(row=1, column=col)
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 24
    for col in range(1, ncols + 1):
        ws.column_dimensions[openpyxl.utils.get_column_letter(col)].width = 18


@api.get("/export/excel")
async def export_excel(user=Depends(current_user)):
    wb = openpyxl.Workbook()

    # Products
    ws1 = wb.active
    ws1.title = "Products (Saman)"
    ws1.append(["#", "Product Name", "Category", "Price (Rs)", "Stock Qty", "Unit", "Last Updated"])
    products = await db.products.find({"user_id": user["id"]}, {"_id": 0}).to_list(2000)
    for i, p in enumerate(products, 1):
        updated = p.get("updated_at") or p.get("created_at")
        if isinstance(updated, datetime):
            updated = updated.strftime("%d/%m/%Y")
        ws1.append([
            i, p["name"], p.get("category", ""), p.get("price", 0),
            p.get("stock_qty", 0), p.get("unit", ""), updated or "",
        ])
    _style_header(ws1, 7)

    # Sales
    ws2 = wb.create_sheet("Sales (Bikri)")
    ws2.append(["Date", "Bill No", "Customer", "Items Sold", "Total (Rs)", "Payment Mode"])
    bills = await db.bills.find({"user_id": user["id"]}, {"_id": 0}).to_list(5000)
    for b in bills:
        created = b.get("created_at")
        if isinstance(created, datetime):
            created = created.strftime("%d/%m/%Y")
        items_str = ", ".join(f"{i['product_name']} x{i['qty']}" for i in b.get("items", []))
        ws2.append([
            created, b.get("bill_no", ""), b.get("customer_name", ""),
            items_str, b.get("total", 0), b.get("payment_mode", ""),
        ])
    _style_header(ws2, 6)

    # Customers
    ws3 = wb.create_sheet("Customers (Grahak)")
    ws3.append(["Name", "Village", "Phone", "Udhar Balance (Rs)", "Last Purchase"])
    customers = await db.customers.find({"user_id": user["id"]}, {"_id": 0}).to_list(5000)
    for c in customers:
        last = c.get("last_purchase")
        if isinstance(last, datetime):
            last = last.strftime("%d/%m/%Y")
        ws3.append([
            c.get("name", ""), c.get("village", ""), c.get("phone", ""),
            c.get("udhar_balance", 0), last or "",
        ])
    _style_header(ws3, 5)

    # Transactions
    ws4 = wb.create_sheet("Transactions (Len-Den)")
    ws4.append(["Date", "Time", "Type", "Party", "Amount (Rs)", "Payment Mode", "Notes"])
    txns = await db.transactions.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", 1).to_list(10000)
    for t in txns:
        created = t.get("created_at")
        date_s = created.strftime("%d/%m/%Y") if isinstance(created, datetime) else ""
        time_s = created.strftime("%H:%M") if isinstance(created, datetime) else ""
        ws4.append([
            date_s, time_s, "Aaya" if t["type"] == "in" else "Gaya",
            t.get("party", ""), t.get("amount", 0),
            t.get("payment_mode", ""), t.get("notes", ""),
        ])
    _style_header(ws4, 7)

    # Summary
    ws5 = wb.create_sheet("Summary (Saar)")
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    week_start = today_start - timedelta(days=7)

    def _as_aware(dt):
        if isinstance(dt, datetime) and dt.tzinfo is None:
            return dt.replace(tzinfo=timezone.utc)
        return dt

    today_in = sum(t["amount"] for t in txns if t["type"] == "in" and isinstance(t.get("created_at"), datetime) and _as_aware(t["created_at"]) >= today_start)
    today_out = sum(t["amount"] for t in txns if t["type"] == "out" and isinstance(t.get("created_at"), datetime) and _as_aware(t["created_at"]) >= today_start)
    week_in = sum(t["amount"] for t in txns if t["type"] == "in" and isinstance(t.get("created_at"), datetime) and _as_aware(t["created_at"]) >= week_start)
    total_udhar = sum(c.get("udhar_balance", 0) for c in customers)
    low_stock = [p for p in products if p.get("stock_qty", 0) <= p.get("low_stock_threshold", 5)]
    ws5.append(["Today Sales", "Today Cash Out", "Weekly Sales", "Total Udhar", "Low Stock Items", "Total Customers"])
    ws5.append([today_in, today_out, week_in, total_udhar, len(low_stock), len(customers)])
    _style_header(ws5, 6)

    # Stream
    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)
    filename = f"gaon-bazzar-{datetime.now(timezone.utc).strftime('%Y%m%d-%H%M')}.xlsx"
    return StreamingResponse(
        buf,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


# ---------- Health ----------
@api.get("/")
async def root():
    return {"app": "Gaon Bazzar AI", "ok": True}


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
