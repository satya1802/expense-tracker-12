"""Error codes the API returns, one per error an endpoint can produce.

Each is a status code and a short, generic message. Routes declare them in their
`responses=` so the OpenAPI document (and the client generated from it) show every
error an endpoint can return, not just its 200.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class ErrorCode:
    status_code: int
    message: str

    def response(self) -> dict[str, str]:
        """What to put under this status in a route's `responses=`."""
        return {"description": self.message}


# AC-005 / NFR-004: a wrong email and a wrong password look identical to the caller, so
# the message names neither.
INVALID_CREDENTIALS = ErrorCode(401, "The email or password is incorrect.")

# AC-006 / AC-007: no session, a revoked one, or one past the idle lifetime all read the
# same way to a protected route: sign in again.
NOT_AUTHENTICATED = ErrorCode(401, "Sign in first, or your session has expired.")

# AC-015 / AC-016: a missing amount, date or category, or an amount that is not a valid
# non-negative number or has more decimal places than the currency allows.
INVALID_EXPENSE = ErrorCode(
    400, "The expense could not be saved: check the amount, date, and category."
)

# AC-035: a blank name, or one that duplicates another of the signed-in user's own
# existing categories, on either add or rename.
INVALID_CATEGORY = ErrorCode(
    400, "The category name cannot be blank and must not duplicate an existing category."
)

# AC-034 / NFR-001: renaming a category that does not exist, or belongs to another
# account, is denied the same way so it never reveals whether the category exists.
CATEGORY_NOT_FOUND = ErrorCode(404, "Category not found.")
