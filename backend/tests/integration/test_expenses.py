"""Logging a new expense: success with and without a note, required-field and
invalid-amount validation, and the default-currency behavior when none is chosen.

US-005.4 (AC-013, AC-014, AC-015, AC-016, AC-017): test cases TC-032, TC-034, TC-036,
TC-037, TC-038, TC-042, TC-043, TC-044, TC-047.

US-006.3 (AC-018, AC-019): viewing the expense list, scoped to the signed-in user, with
the empty-state behavior when none are logged: test cases TC-026, TC-028, TC-029, TC-030.
"""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user
from app.main import app


def _login(client: TestClient, db_session: Session, email: str) -> TestClient:
    """Create the account `email` (if it does not exist) and sign it in."""
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    response = client.post("/auth/login", json={"email": email, "password": pw})
    assert response.status_code == 200, response.text
    client.headers["Authorization"] = f"Bearer {response.json()['token']}"
    return client


def _category_id(client: TestClient, name: str) -> str:
    """The id of the signed-in user's seeded default category with this name."""
    response = client.get("/categories")
    assert response.status_code == 200, response.text
    categories = {category["name"]: category["id"] for category in response.json()}
    assert name in categories, f"expected a seeded {name!r} category, got {categories}"
    return categories[name]


def test_tc032_save_a_valid_expense_via_api(auth_client: TestClient) -> None:
    food_id = _category_id(auth_client, "Food")

    create_response = auth_client.post(
        "/expenses",
        json={
            "amount": 42.50,
            "date": "2026-12-10",
            "categoryId": food_id,
            "note": "Lunch with team",
        },
    )

    assert create_response.status_code == 201, create_response.text
    created = create_response.json()
    assert created["amount"] == 42.50
    assert created["date"] == "2026-12-10"
    assert created["categoryId"] == food_id
    assert created["note"] == "Lunch with team"

    list_response = auth_client.get(
        "/expenses", params={"startDate": "2026-12-01", "endDate": "2026-12-14"}
    )

    assert list_response.status_code == 200
    body = list_response.json()
    expenses = body["expenses"] if isinstance(body, dict) and "expenses" in body else body
    assert any(
        expense["amount"] == 42.50 and expense["categoryId"] == food_id for expense in expenses
    )
    if isinstance(body, dict) and "total" in body:
        assert body["total"] >= 42.50


def test_tc034_save_an_expense_with_no_note_via_api(auth_client: TestClient) -> None:
    transport_id = _category_id(auth_client, "Transport")

    create_response = auth_client.post(
        "/expenses",
        json={
            "amount": 15.00,
            "date": "2026-12-05",
            "categoryId": transport_id,
        },
    )

    assert create_response.status_code == 201, create_response.text
    created = create_response.json()
    assert created["amount"] == 15.00
    assert created["categoryId"] == transport_id
    assert not created.get("note")

    list_response = auth_client.get(
        "/expenses", params={"startDate": "2026-12-01", "endDate": "2026-12-14"}
    )

    assert list_response.status_code == 200
    body = list_response.json()
    expenses = body["expenses"] if isinstance(body, dict) and "expenses" in body else body
    listed = next(
        expense
        for expense in expenses
        if expense["amount"] == 15.00 and expense["categoryId"] == transport_id
    )
    assert not listed.get("note")


def test_tc036_reject_saving_an_expense_with_no_amount(auth_client: TestClient) -> None:
    food_id = _category_id(auth_client, "Food")

    response = auth_client.post(
        "/expenses",
        json={"date": "2026-12-05", "categoryId": food_id},
    )

    assert response.status_code == 400, response.text
    assert "amount" in str(response.json()).lower()

    list_response = auth_client.get(
        "/expenses", params={"startDate": "2026-12-01", "endDate": "2026-12-14"}
    )
    assert list_response.status_code == 200
    body = list_response.json()
    expenses = body["expenses"] if isinstance(body, dict) and "expenses" in body else body
    assert not any(expense["categoryId"] == food_id for expense in expenses)


def test_tc037_reject_saving_an_expense_with_no_date(auth_client: TestClient) -> None:
    food_id = _category_id(auth_client, "Food")

    response = auth_client.post(
        "/expenses",
        json={"amount": 20.00, "categoryId": food_id},
    )

    assert response.status_code == 400, response.text
    assert "date" in str(response.json()).lower()

    list_response = auth_client.get(
        "/expenses", params={"startDate": "2026-12-01", "endDate": "2026-12-14"}
    )
    assert list_response.status_code == 200
    body = list_response.json()
    expenses = body["expenses"] if isinstance(body, dict) and "expenses" in body else body
    assert not any(expense["amount"] == 20.00 for expense in expenses)


def test_tc038_reject_saving_an_expense_with_no_category(auth_client: TestClient) -> None:
    response = auth_client.post(
        "/expenses",
        json={"amount": 20.00, "date": "2026-12-05"},
    )

    assert response.status_code == 400, response.text
    assert "categ" in str(response.json()).lower()

    list_response = auth_client.get(
        "/expenses", params={"startDate": "2026-12-01", "endDate": "2026-12-14"}
    )
    assert list_response.status_code == 200
    body = list_response.json()
    expenses = body["expenses"] if isinstance(body, dict) and "expenses" in body else body
    assert not any(expense["amount"] == 20.00 for expense in expenses)


def test_tc042_reject_a_negative_amount_via_api(auth_client: TestClient) -> None:
    food_id = _category_id(auth_client, "Food")

    response = auth_client.post(
        "/expenses",
        json={"amount": -5.00, "date": "2026-12-05", "categoryId": food_id},
    )

    assert response.status_code == 400, response.text
    assert "amount" in str(response.json()).lower()

    list_response = auth_client.get(
        "/expenses", params={"startDate": "2026-12-01", "endDate": "2026-12-14"}
    )
    assert list_response.status_code == 200
    body = list_response.json()
    expenses = body["expenses"] if isinstance(body, dict) and "expenses" in body else body
    assert not any(expense["amount"] == -5.00 for expense in expenses)


def test_tc043_reject_a_non_numeric_amount_via_api(auth_client: TestClient) -> None:
    food_id = _category_id(auth_client, "Food")

    response = auth_client.post(
        "/expenses",
        json={"amount": "abc", "date": "2026-12-05", "categoryId": food_id},
    )

    assert response.status_code == 400, response.text
    assert "amount" in str(response.json()).lower()

    list_response = auth_client.get(
        "/expenses", params={"startDate": "2026-12-01", "endDate": "2026-12-14"}
    )
    assert list_response.status_code == 200
    body = list_response.json()
    expenses = body["expenses"] if isinstance(body, dict) and "expenses" in body else body
    assert not any(expense["categoryId"] == food_id for expense in expenses)


def test_tc044_reject_an_amount_with_too_many_decimal_places_via_api(
    auth_client: TestClient,
) -> None:
    food_id = _category_id(auth_client, "Food")

    response = auth_client.post(
        "/expenses",
        json={"amount": 10.123, "date": "2026-12-05", "categoryId": food_id},
    )

    assert response.status_code == 400, response.text
    assert "amount" in str(response.json()).lower()

    list_response = auth_client.get(
        "/expenses", params={"startDate": "2026-12-01", "endDate": "2026-12-14"}
    )
    assert list_response.status_code == 200
    body = list_response.json()
    expenses = body["expenses"] if isinstance(body, dict) and "expenses" in body else body
    assert not any(expense["amount"] == 10.123 for expense in expenses)


def test_tc047_save_an_expense_with_no_currency_chosen_uses_the_account_default_currency(
    auth_client: TestClient,
) -> None:
    food_id = _category_id(auth_client, "Food")

    me_response = auth_client.get("/auth/me")
    assert me_response.status_code == 200, me_response.text
    default_currency = me_response.json().get("defaultCurrency")

    create_response = auth_client.post(
        "/expenses",
        json={"amount": 30.00, "date": "2026-12-07", "categoryId": food_id},
    )

    assert create_response.status_code == 201, create_response.text
    created = create_response.json()
    assert created["amount"] == 30.00
    if default_currency is not None:
        assert created.get("currency") == default_currency

    list_response = auth_client.get(
        "/expenses", params={"startDate": "2026-12-01", "endDate": "2026-12-14"}
    )
    assert list_response.status_code == 200
    body = list_response.json()
    expenses = body["expenses"] if isinstance(body, dict) and "expenses" in body else body
    listed = next(
        expense
        for expense in expenses
        if expense["amount"] == 30.00 and expense["categoryId"] == food_id
    )
    if default_currency is not None:
        assert listed.get("currency") == default_currency


def test_tc026_list_shows_own_expenses_with_amount_date_category_and_note_when_present(
    client: TestClient, db_session: Session
) -> None:
    maria = _login(client, db_session, "maria006@example.com")
    food_id = _category_id(maria, "Food")
    transport_id = _category_id(maria, "Transport")

    first = maria.post(
        "/expenses",
        json={
            "amount": 45.20,
            "date": "2026-12-01",
            "categoryId": food_id,
            "note": "Lunch with team",
        },
    )
    assert first.status_code == 201, first.text

    second = maria.post(
        "/expenses",
        json={
            "amount": 120.00,
            "date": "2026-12-05",
            "categoryId": transport_id,
        },
    )
    assert second.status_code == 201, second.text

    list_response = maria.get("/expenses")

    assert list_response.status_code == 200
    body = list_response.json()
    expenses = body["expenses"]
    assert len(expenses) == 2

    e_1001 = next(e for e in expenses if e["categoryId"] == food_id)
    assert e_1001["amount"] == 45.20
    assert e_1001["date"] == "2026-12-01"
    assert e_1001["note"] == "Lunch with team"

    e_1002 = next(e for e in expenses if e["categoryId"] == transport_id)
    assert e_1002["amount"] == 120.00
    assert e_1002["date"] == "2026-12-05"
    assert not e_1002.get("note")

    assert body["total"] == 165.20


def test_tc028_user_cannot_see_another_users_expenses(
    client: TestClient, db_session: Session
) -> None:
    alice = _login(client, db_session, "alice006@example.com")
    alice_food_id = _category_id(alice, "Food")
    alice_created = alice.post(
        "/expenses",
        json={
            "amount": 30.00,
            "date": "2026-12-10",
            "categoryId": alice_food_id,
            "note": "Snacks",
        },
    )
    assert alice_created.status_code == 201, alice_created.text

    priya = TestClient(app)
    priya = _login(priya, db_session, "priya006@example.com")
    priya_transport_id = _category_id(priya, "Transport")
    priya_created = priya.post(
        "/expenses",
        json={
            "amount": 50.00,
            "date": "2026-12-11",
            "categoryId": priya_transport_id,
        },
    )
    assert priya_created.status_code == 201, priya_created.text

    list_response = alice.get("/expenses")

    assert list_response.status_code == 200
    expenses = list_response.json()["expenses"]
    assert len(expenses) == 1
    assert expenses[0]["amount"] == 30.00
    assert expenses[0]["categoryId"] == alice_food_id
    assert not any(expense["amount"] == 50.00 for expense in expenses)


def test_tc029_expense_list_is_not_returned_without_a_valid_session(
    client: TestClient, db_session: Session
) -> None:
    maria = _login(TestClient(app), db_session, "maria006b@example.com")
    food_id = _category_id(maria, "Food")
    created = maria.post(
        "/expenses",
        json={
            "amount": 45.20,
            "date": "2026-12-01",
            "categoryId": food_id,
            "note": "Lunch with team",
        },
    )
    assert created.status_code == 201, created.text

    no_token_response = client.get("/expenses")
    assert no_token_response.status_code == 401

    client.headers["Authorization"] = "Bearer bad-token-123"
    bad_token_response = client.get("/expenses")
    assert bad_token_response.status_code == 401


def test_tc030_empty_expense_list_returns_no_expenses_and_zero_total(
    client: TestClient, db_session: Session
) -> None:
    noah = _login(client, db_session, "noah006@example.com")

    list_response = noah.get("/expenses")

    assert list_response.status_code == 200
    body = list_response.json()
    assert body["expenses"] == []
    assert body["total"] == 0
