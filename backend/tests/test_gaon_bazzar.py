"""End-to-end backend test for Gaon Bazzar AI.

Order matters: auth -> products -> customers -> bills -> repayment ->
transactions -> daily-summary -> mandi -> excel -> ai-chat -> ai-history.
"""
import os
import io
import zipfile
import pytest
import requests
from conftest import BASE_URL


# ---------- Auth ----------
def test_01_request_otp(api_client):
    r = api_client.post(f"{BASE_URL}/api/auth/request-otp", json={"phone": "9999999999"}, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data.get("ok") is True
    assert data.get("demo_otp")
    assert len(data["demo_otp"]) == 6


def test_02_verify_otp_returns_token(api_client, state):
    r = api_client.post(
        f"{BASE_URL}/api/auth/verify-otp",
        json={"phone": "9999999999", "otp": "123456", "name": "Tester",
              "shop_name": "Demo Shop", "language": "hi"},
        timeout=20,
    )
    assert r.status_code == 200, r.text
    data = r.json()
    assert "token" in data and data["token"]
    assert "user" in data
    user = data["user"]
    assert user["phone"] == "9999999999"
    assert "id" in user
    state["token"] = data["token"]
    state["user_id"] = user["id"]


def test_03_me_returns_user(api_client, auth_headers):
    r = api_client.get(f"{BASE_URL}/api/me", headers=auth_headers, timeout=20)
    assert r.status_code == 200, r.text
    u = r.json()
    assert u["phone"] == "9999999999"
    assert u["name"] == "Tester"
    assert "id" in u


def test_03b_me_requires_auth(api_client):
    r = api_client.get(f"{BASE_URL}/api/me", timeout=20)
    assert r.status_code == 401


# ---------- Products ----------
def test_04_create_products(api_client, auth_headers, state):
    products = [
        {"name": "Arhar Dal", "category": "दाल", "price": 120, "stock_qty": 10,
         "unit": "kg", "low_stock_threshold": 3},
        {"name": "Gehu", "category": "अनाज", "price": 30, "stock_qty": 50,
         "unit": "kg", "low_stock_threshold": 10},
        {"name": "Chawal", "category": "अनाज", "price": 60, "stock_qty": 2,
         "unit": "kg", "low_stock_threshold": 5},
    ]
    created = []
    for p in products:
        r = api_client.post(f"{BASE_URL}/api/products", json=p, headers=auth_headers, timeout=20)
        assert r.status_code == 200, r.text
        body = r.json()
        assert body["name"] == p["name"]
        assert body["price"] == p["price"]
        assert "id" in body
        created.append(body)
    state["products"] = created


def test_05_list_products_has_low_stock(api_client, auth_headers, state):
    r = api_client.get(f"{BASE_URL}/api/products", headers=auth_headers, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "items" in data and "low_stock" in data and "count" in data
    assert data["count"] >= 3
    names = [p["name"] for p in data["items"]]
    assert "Arhar Dal" in names
    # Chawal stock 2 <= threshold 5
    low_names = [p["name"] for p in data["low_stock"]]
    assert "Chawal" in low_names


def test_06_update_product(api_client, auth_headers, state):
    p = state["products"][1]  # Gehu
    payload = {"name": "Gehu", "category": "अनाज", "price": 35,
               "stock_qty": 45, "unit": "kg", "low_stock_threshold": 10}
    r = api_client.put(f"{BASE_URL}/api/products/{p['id']}", json=payload,
                       headers=auth_headers, timeout=20)
    assert r.status_code == 200, r.text
    updated = r.json()
    assert updated["price"] == 35
    assert updated["stock_qty"] == 45

    # GET verify
    r2 = api_client.get(f"{BASE_URL}/api/products", headers=auth_headers, timeout=20)
    items = r2.json()["items"]
    gehu = next(x for x in items if x["name"] == "Gehu")
    assert gehu["price"] == 35


# ---------- Customers ----------
def test_07_create_customer(api_client, auth_headers, state):
    r = api_client.post(
        f"{BASE_URL}/api/customers",
        json={"name": "Raju", "phone": "9876543210", "village": "Bhiwani", "udhar_limit": 5000},
        headers=auth_headers, timeout=20,
    )
    assert r.status_code == 200, r.text
    c = r.json()
    assert c["name"] == "Raju"
    assert c["udhar_balance"] == 0.0
    assert "id" in c
    state["customer"] = c


def test_08_list_customers(api_client, auth_headers, state):
    r = api_client.get(f"{BASE_URL}/api/customers", headers=auth_headers, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "items" in data and "total_udhar" in data
    assert any(c["name"] == "Raju" for c in data["items"])


# ---------- Bills ----------
def test_09_create_bill_udhar(api_client, auth_headers, state):
    cust = state["customer"]
    body = {
        "customer_id": cust["id"],
        "customer_name": cust["name"],
        "items": [
            {"product_name": "Arhar Dal", "qty": 2, "unit_price": 120, "unit": "kg"},
            {"product_name": "Gehu", "qty": 5, "unit_price": 35, "unit": "kg"},
        ],
        "payment_mode": "udhar",
        "gst_percent": 5,
    }
    r = api_client.post(f"{BASE_URL}/api/bills", json=body, headers=auth_headers, timeout=20)
    assert r.status_code == 200, r.text
    bill = r.json()
    expected_subtotal = 2 * 120 + 5 * 35  # 415
    expected_gst = round(expected_subtotal * 0.05, 2)  # 20.75
    expected_total = round(expected_subtotal + expected_gst, 2)  # 435.75
    assert bill["subtotal"] == expected_subtotal
    assert bill["gst_amount"] == expected_gst
    assert bill["total"] == expected_total
    assert bill["payment_mode"] == "udhar"
    assert bill["udhar_amount"] == expected_total
    assert bill["amount_paid"] == 0.0
    assert bill["bill_no"].startswith("GB-")
    state["bill"] = bill
    state["expected_total"] = expected_total

    # Verify product stock decremented: Arhar Dal 10 -> 8, Gehu 45 -> 40
    r2 = api_client.get(f"{BASE_URL}/api/products", headers=auth_headers, timeout=20)
    items = {p["name"]: p for p in r2.json()["items"]}
    assert items["Arhar Dal"]["stock_qty"] == 8
    assert items["Gehu"]["stock_qty"] == 40

    # Verify customer udhar_balance increased
    r3 = api_client.get(f"{BASE_URL}/api/customers", headers=auth_headers, timeout=20)
    raju = next(c for c in r3.json()["items"] if c["name"] == "Raju")
    assert raju["udhar_balance"] == expected_total
    state["udhar_after_bill"] = raju["udhar_balance"]


def test_10_list_bills(api_client, auth_headers, state):
    r = api_client.get(f"{BASE_URL}/api/bills", headers=auth_headers, timeout=20)
    assert r.status_code == 200, r.text
    items = r.json()["items"]
    assert len(items) >= 1
    bill_nos = [b["bill_no"] for b in items]
    assert any(bn.startswith("GB-") and len(bn) == 8 for bn in bill_nos)
    assert state["bill"]["bill_no"] in bill_nos


# ---------- Repayment ----------
def test_11_repayment_reduces_udhar(api_client, auth_headers, state):
    cust = state["customer"]
    repay_amount = 100.0
    r = api_client.post(
        f"{BASE_URL}/api/customers/{cust['id']}/repayment",
        json={"amount": repay_amount, "payment_mode": "cash"},
        headers=auth_headers, timeout=20,
    )
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["ok"] is True
    expected_new = round(state["udhar_after_bill"] - repay_amount, 2)
    assert abs(data["new_balance"] - expected_new) < 0.01
    assert data["transaction"]["type"] == "in"
    assert data["transaction"]["amount"] == repay_amount


# ---------- Transactions ----------
def test_12_list_transactions_has_running_balance(api_client, auth_headers):
    r = api_client.get(f"{BASE_URL}/api/transactions", headers=auth_headers, timeout=20)
    assert r.status_code == 200, r.text
    items = r.json()["items"]
    assert len(items) >= 1
    for t in items:
        assert "running_balance" in t
        assert t["type"] in ("in", "out")


def test_13_create_manual_transaction(api_client, auth_headers):
    r = api_client.post(
        f"{BASE_URL}/api/transactions",
        json={"type": "in", "amount": 500, "party": "Cash sale", "payment_mode": "cash"},
        headers=auth_headers, timeout=20,
    )
    assert r.status_code == 200, r.text
    t = r.json()
    assert t["type"] == "in"
    assert t["amount"] == 500


def test_14_daily_summary(api_client, auth_headers):
    r = api_client.get(f"{BASE_URL}/api/transactions/daily-summary", headers=auth_headers, timeout=20)
    assert r.status_code == 200, r.text
    s = r.json()
    for k in ["cash_in", "cash_out", "closing_balance", "bills_today",
              "week_sales", "top_product", "low_stock_items",
              "total_customers", "total_udhar"]:
        assert k in s, f"missing {k}"
    assert s["bills_today"] >= 1
    assert s["total_customers"] >= 1
    assert s["cash_in"] >= 500  # at least the manual txn + repayment


# ---------- Mandi ----------
def test_15_mandi_prices(api_client, auth_headers):
    r = api_client.get(f"{BASE_URL}/api/mandi", headers=auth_headers, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "items" in data and "date" in data
    assert len(data["items"]) == 10
    for it in data["items"]:
        assert all(k in it for k in ["crop", "price", "trend", "market", "date"])


# ---------- Excel Export ----------
def test_16_export_excel(auth_headers):
    # use direct requests so we don't have JSON content-type set
    headers = {"Authorization": auth_headers["Authorization"]}
    r = requests.get(f"{BASE_URL}/api/export/excel", headers=headers, timeout=30)
    assert r.status_code == 200, r.text[:300]
    ct = r.headers.get("content-type", "")
    assert "spreadsheetml" in ct, f"unexpected content-type {ct}"
    # xlsx is zip => starts with PK
    assert r.content[:2] == b"PK"
    # verify it's a valid zip with at least one xml inside
    z = zipfile.ZipFile(io.BytesIO(r.content))
    names = z.namelist()
    assert any(n.startswith("xl/") for n in names)


# ---------- AI Chat ----------
def test_17_ai_chat_hindi(api_client, auth_headers, state):
    r = api_client.post(
        f"{BASE_URL}/api/ai/chat",
        json={"message": "Mera aaj ka hisab kya hai?", "language": "hi"},
        headers=auth_headers, timeout=90,
    )
    assert r.status_code == 200, r.text
    data = r.json()
    assert "reply" in data and "session_id" in data
    assert data["reply"] and len(data["reply"].strip()) > 0
    state["session_id"] = data["session_id"]


def test_18_ai_history(api_client, auth_headers, state):
    sid = state.get("session_id")
    if not sid:
        pytest.skip("no session_id from chat test")
    r = api_client.get(f"{BASE_URL}/api/ai/history",
                       params={"session_id": sid},
                       headers=auth_headers, timeout=20)
    assert r.status_code == 200, r.text
    items = r.json()["items"]
    assert len(items) >= 2
    roles = [m["role"] for m in items]
    assert "user" in roles and "assistant" in roles


# ---------- Voice Transcribe (NA — no sample audio) ----------
@pytest.mark.skip(reason="No sample audio file available — endpoint marked NA per request")
def test_19_voice_transcribe():
    pass
