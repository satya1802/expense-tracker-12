"""Default categories for a new account, and their account-scoping.

US-011.4 (AC-031, AC-032, NFR-001): test cases TC-001, TC-002, TC-005, TC-006, TC-007.

The API spec (frontend/src/api/openapi.json) has no POST /auth/register: an account is
made the way the rest of the kit makes one, through `ensure_user` (see
backend/tests/conftest.py and tests/integration/test_auth.py), then signed in through the
real POST /auth/login endpoint, exactly as the test cases' login steps describe.
"""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user
from app.main import app

DEFAULT_CATEGORY_NAMES = {"Food", "Transport", "Housing", "Entertainment"}


def _login(client: TestClient, db_session: Session, email: str) -> TestClient:
    """Create the account `email` (if it does not exist) and sign it in."""
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    response = client.post("/auth/login", json={"email": email, "password": pw})
    assert response.status_code == 200, response.text
    client.headers["Authorization"] = f"Bearer {response.json()['token']}"
    return client


def test_tc001_new_account_has_the_four_default_categories(
    client: TestClient, db_session: Session
) -> None:
    _login(client, db_session, "new.user011@example.com")

    response = client.get("/categories")

    assert response.status_code == 200
    categories = response.json()
    assert len(categories) == 4
    assert {category["name"] for category in categories} == DEFAULT_CATEGORY_NAMES


def test_tc002_a_default_category_can_be_used_to_log_an_expense_right_after_signup(
    client: TestClient, db_session: Session
) -> None:
    _login(client, db_session, "new.user011@example.com")

    categories_response = client.get("/categories")
    assert categories_response.status_code == 200
    categories = {c["name"]: c["id"] for c in categories_response.json()}
    assert "Food" in categories
    food_id = categories["Food"]

    create_response = client.post(
        "/expenses",
        json={
            "categoryId": food_id,
            "amount": 12.50,
            "date": "2026-12-05",
            "note": "Lunch",
        },
    )
    assert create_response.status_code == 201, create_response.text
    created = create_response.json()
    assert created["categoryId"] == food_id

    list_response = client.get("/expenses")
    assert list_response.status_code == 200
    expenses = list_response.json()
    assert any(
        expense["amount"] == 12.50
        and expense["date"] == "2026-12-05"
        and expense["categoryId"] == food_id
        for expense in expenses
    )


def test_tc005_default_categories_are_private_per_account_not_shared(
    client: TestClient, db_session: Session
) -> None:
    alice = _login(client, db_session, "alice011@example.com")
    alice_categories = alice.get("/categories")
    assert alice_categories.status_code == 200
    alice_items = alice_categories.json()
    assert len(alice_items) == 4
    assert {c["name"] for c in alice_items} == DEFAULT_CATEGORY_NAMES
    alice_ids = {c["id"] for c in alice_items}

    bob = TestClient(app)
    bob = _login(bob, db_session, "bob011@example.com")
    bob_categories = bob.get("/categories")
    assert bob_categories.status_code == 200
    bob_items = bob_categories.json()
    assert len(bob_items) == 4
    assert {c["name"] for c in bob_items} == DEFAULT_CATEGORY_NAMES
    bob_ids = {c["id"] for c in bob_items}

    assert alice_ids.isdisjoint(bob_ids)


def test_tc006_a_user_cannot_rename_another_users_category(
    client: TestClient, db_session: Session
) -> None:
    alice = _login(client, db_session, "alice012@example.com")
    alice_categories = alice.get("/categories")
    assert alice_categories.status_code == 200
    food = next(c for c in alice_categories.json() if c["name"] == "Food")
    original_name = food["name"]

    bob = TestClient(app)
    bob = _login(bob, db_session, "bob012@example.com")

    patch_response = bob.patch(f"/categories/{food['id']}", json={"name": "Bob's Food"})
    assert patch_response.status_code in (403, 404)

    alice_categories_after = alice.get("/categories")
    assert alice_categories_after.status_code == 200
    food_after = next(c for c in alice_categories_after.json() if c["id"] == food["id"])
    assert food_after["name"] == original_name


def test_tc007_another_users_categories_are_never_returned_in_a_users_category_list(
    client: TestClient, db_session: Session
) -> None:
    alice = _login(client, db_session, "alice014@example.com")
    alice_categories = alice.get("/categories")
    assert alice_categories.status_code == 200
    alice_items = alice_categories.json()
    assert len(alice_items) == 4
    alice_ids = {c["id"] for c in alice_items}
    alice_food_id = next(c["id"] for c in alice_items if c["name"] == "Food")

    bob = TestClient(app)
    bob = _login(bob, db_session, "bob014@example.com")
    bob_categories = bob.get("/categories")
    assert bob_categories.status_code == 200
    bob_items = bob_categories.json()
    assert len(bob_items) == 4
    bob_ids = {c["id"] for c in bob_items}

    assert alice_food_id not in bob_ids
    assert alice_ids.isdisjoint(bob_ids)
