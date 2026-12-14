"""Adding and renaming personal categories: success, validation and ownership scoping.

US-012.3 (AC-033, AC-034, AC-035, NFR-001): test cases TC-049, TC-052, TC-054, TC-055,
TC-056, TC-057, TC-058, TC-059.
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


def test_tc049_add_new_category_and_use_it_on_an_expense(auth_client: TestClient) -> None:
    create_response = auth_client.post("/categories", json={"name": "Groceries"})

    assert create_response.status_code == 201, create_response.text
    created = create_response.json()
    assert created["name"] == "Groceries"
    groceries_id = created["id"]
    assert groceries_id

    list_response = auth_client.get("/categories")
    assert list_response.status_code == 200
    names = {category["name"] for category in list_response.json()}
    assert "Groceries" in names
    assert {"Food", "Transport", "Housing", "Entertainment"}.issubset(names)

    expense_response = auth_client.post(
        "/expenses",
        json={
            "amount": 25.00,
            "date": "2026-12-10",
            "categoryId": groceries_id,
            "note": "Weekly shop",
        },
    )

    assert expense_response.status_code == 201, expense_response.text
    created_expense = expense_response.json()
    assert created_expense["categoryId"] == groceries_id
    assert created_expense["categoryName"] == "Groceries"


def test_tc052_rename_category_and_verify_existing_expense_shows_new_name(
    auth_client: TestClient,
) -> None:
    entertainment_id = _category_id(auth_client, "Entertainment")

    expense_response = auth_client.post(
        "/expenses",
        json={
            "amount": 40.00,
            "date": "2026-12-05",
            "categoryId": entertainment_id,
        },
    )
    assert expense_response.status_code == 201, expense_response.text
    expense_id = expense_response.json()["id"]

    rename_response = auth_client.patch(
        f"/categories/{entertainment_id}", json={"name": "Movies & Shows"}
    )

    assert rename_response.status_code == 200, rename_response.text
    assert rename_response.json()["name"] == "Movies & Shows"

    list_response = auth_client.get("/expenses", params={"categoryId": entertainment_id})

    assert list_response.status_code == 200
    body = list_response.json()
    expense = next(e for e in body["expenses"] if e["id"] == expense_id)
    assert expense["categoryName"] == "Movies & Shows"
    assert body["total"] == 40.00


def test_tc054_user_cannot_rename_another_users_category(
    client: TestClient, db_session: Session
) -> None:
    mia = _login(client, db_session, "mia012@example.com")
    mia_food_id = _category_id(mia, "Food")

    noah = _login(TestClient(app), db_session, "noah012@example.com")

    patch_response = noah.patch(f"/categories/{mia_food_id}", json={"name": "NotFood"})

    assert patch_response.status_code in (403, 404)

    mia_categories = mia.get("/categories")
    assert mia_categories.status_code == 200
    food_after = next(c for c in mia_categories.json() if c["id"] == mia_food_id)
    assert food_after["name"] == "Food"


def test_tc055_user_cannot_view_or_retrieve_data_for_another_users_category(
    client: TestClient, db_session: Session
) -> None:
    mia = _login(client, db_session, "mia012b@example.com")
    create_response = mia.post("/categories", json={"name": "Groceries"})
    assert create_response.status_code == 201, create_response.text
    groceries_id = create_response.json()["id"]

    noah = _login(TestClient(app), db_session, "noah012b@example.com")

    noah_categories = noah.get("/categories")
    assert noah_categories.status_code == 200
    noah_items = noah_categories.json()
    assert len(noah_items) == 4
    noah_ids = {c["id"] for c in noah_items}
    assert groceries_id not in noah_ids

    expenses_response = noah.get("/expenses", params={"categoryId": groceries_id})

    assert expenses_response.status_code == 200
    body = expenses_response.json()
    assert body["expenses"] == []
    assert body["total"] == 0.00


def test_tc056_reject_adding_a_category_with_a_blank_name(auth_client: TestClient) -> None:
    before = auth_client.get("/categories")
    assert before.status_code == 200
    count_before = len(before.json())

    response = auth_client.post("/categories", json={"name": ""})

    assert response.status_code == 400, response.text
    assert "blank" in str(response.json()).lower() or "name" in str(response.json()).lower()

    after = auth_client.get("/categories")
    assert after.status_code == 200
    assert len(after.json()) == count_before


def test_tc057_reject_adding_a_category_that_duplicates_an_existing_name(
    auth_client: TestClient,
) -> None:
    response = auth_client.post("/categories", json={"name": "Food"})

    assert response.status_code == 400, response.text
    assert "dup" in str(response.json()).lower() or "name" in str(response.json()).lower()

    after = auth_client.get("/categories")
    assert after.status_code == 200
    food_categories = [c for c in after.json() if c["name"] == "Food"]
    assert len(food_categories) == 1


def test_tc058_reject_renaming_a_category_to_a_blank_name(auth_client: TestClient) -> None:
    housing_id = _category_id(auth_client, "Housing")

    response = auth_client.patch(f"/categories/{housing_id}", json={"name": ""})

    assert response.status_code == 400, response.text
    assert "blank" in str(response.json()).lower() or "name" in str(response.json()).lower()

    after = auth_client.get("/categories")
    assert after.status_code == 200
    housing_after = next(c for c in after.json() if c["id"] == housing_id)
    assert housing_after["name"] == "Housing"


def test_tc059_reject_renaming_a_category_to_a_name_that_duplicates_another_category(
    auth_client: TestClient,
) -> None:
    transport_id = _category_id(auth_client, "Transport")

    response = auth_client.patch(f"/categories/{transport_id}", json={"name": "Food"})

    assert response.status_code == 400, response.text
    assert "dup" in str(response.json()).lower() or "name" in str(response.json()).lower()

    after = auth_client.get("/categories")
    assert after.status_code == 200
    categories = {c["id"]: c["name"] for c in after.json()}
    assert categories[transport_id] == "Transport"
    assert "Food" in categories.values()
