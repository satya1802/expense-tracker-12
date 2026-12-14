"""Logging a new expense: success with and without a note, required-field and
invalid-amount validation, and the default-currency behavior when none is chosen.

US-005.4 (AC-013, AC-014, AC-015, AC-016, AC-017): test cases TC-032, TC-034, TC-036,
TC-037, TC-038, TC-042, TC-043, TC-044, TC-047.
"""

from fastapi.testclient import TestClient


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
