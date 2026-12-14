import { render, screen, waitFor, within, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";

import Screen from "./Expenses";

const navigateMock = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
}));

const postMock = vi.fn();
const getMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: {
    POST: (...args: unknown[]) => postMock(...args),
    GET: (...args: unknown[]) => getMock(...args),
  },
}));

beforeEach(() => {
  navigateMock.mockReset();
  postMock.mockReset();
  getMock.mockReset();
  getMock.mockResolvedValue({ data: { expenses: [], total: 0 } });
});

async function openModal(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByTestId("add-expense-btn"));
  return within(screen.getByTestId("edit-expense-modal"));
}

describe("Add-expense form", () => {
  it("[AC-013] saves a complete expense through POST /expenses and shows it in the list", async () => {
    postMock.mockResolvedValue({
      data: {
        id: "exp_9001",
        amount: 24.5,
        date: "2026-12-14",
        category_id: "cat_food",
        category_name: "Food",
        note: "Lunch",
        currency: "USD",
      },
    });
    const user = userEvent.setup();
    render(<Screen />);

    const modal = await openModal(user);
    await user.type(modal.getByLabelText(/Amount/), "24.50");
    await user.selectOptions(modal.getByLabelText("Category"), "cat_food");
    await user.type(modal.getByLabelText(/Note/), "Lunch");
    await user.click(modal.getByTestId("save-expense-btn"));

    await waitFor(() =>
      expect(postMock).toHaveBeenCalledWith("/expenses", {
        body: {
          amount: 24.5,
          date: "2026-12-14",
          category_id: "cat_food",
          note: "Lunch",
        },
      }),
    );
    expect(await screen.findByText("Expense saved")).toBeInTheDocument();
    expect(screen.getByTestId("your-expenses-table")).toHaveTextContent("Lunch");
  });

  it("[AC-014] saves with no note because the note is optional", async () => {
    postMock.mockResolvedValue({
      data: {
        id: "exp_9002",
        amount: 10,
        date: "2026-12-14",
        category_id: "cat_food",
        category_name: "Food",
        note: null,
        currency: "USD",
      },
    });
    const user = userEvent.setup();
    render(<Screen />);

    const modal = await openModal(user);
    await user.type(modal.getByLabelText(/Amount/), "10");
    await user.selectOptions(modal.getByLabelText("Category"), "cat_food");
    await user.click(modal.getByTestId("save-expense-btn"));

    await waitFor(() =>
      expect(postMock).toHaveBeenCalledWith("/expenses", {
        body: {
          amount: 10,
          date: "2026-12-14",
          category_id: "cat_food",
          note: undefined,
        },
      }),
    );
    expect(await screen.findByText("Expense saved")).toBeInTheDocument();
  });

  it("[AC-015] shows a validation message for each missing required field and does not save", async () => {
    const user = userEvent.setup();
    render(<Screen />);

    const modal = await openModal(user);
    fireEvent.change(modal.getByLabelText("Date"), { target: { value: "" } });
    await user.click(modal.getByTestId("save-expense-btn"));

    expect(await modal.findByText("Amount is required")).toBeInTheDocument();
    expect(modal.getByText("Date is required")).toBeInTheDocument();
    expect(modal.getByText("Category is required")).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });

  it("[AC-016] shows a validation message for an amount that is not a valid non-negative number", async () => {
    const user = userEvent.setup();
    render(<Screen />);

    const modal = await openModal(user);
    await user.type(modal.getByLabelText(/Amount/), "-5");
    await user.selectOptions(modal.getByLabelText("Category"), "cat_food");
    await user.click(modal.getByTestId("save-expense-btn"));

    expect(await modal.findByText("Enter a valid amount")).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });

  it("[AC-016] shows a validation message for an amount with more decimals than the currency allows", async () => {
    const user = userEvent.setup();
    render(<Screen />);

    const modal = await openModal(user);
    await user.type(modal.getByLabelText(/Amount/), "12.345");
    await user.selectOptions(modal.getByLabelText("Category"), "cat_food");
    await user.click(modal.getByTestId("save-expense-btn"));

    expect(await modal.findByText("Enter a valid amount")).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });

  it("[AC-017] sends no currency so the server records the expense in the default currency with no conversion", async () => {
    postMock.mockResolvedValue({
      data: {
        id: "exp_9003",
        amount: 15,
        date: "2026-12-14",
        category_id: "cat_food",
        category_name: "Food",
        note: null,
        currency: "USD",
      },
    });
    const user = userEvent.setup();
    render(<Screen />);

    const modal = await openModal(user);
    await user.type(modal.getByLabelText(/Amount/), "15");
    await user.selectOptions(modal.getByLabelText("Category"), "cat_food");
    await user.click(modal.getByTestId("save-expense-btn"));

    await waitFor(() => expect(postMock).toHaveBeenCalled());
    const body = postMock.mock.calls[0][1].body;
    expect(body).not.toHaveProperty("currency");
  });

  it("[AC-015] closes without saving on Cancel and keeps the list unchanged", async () => {
    const user = userEvent.setup();
    render(<Screen />);

    await openModal(user);
    await user.click(screen.getByTestId("cancel-btn"));

    expect(screen.queryByTestId("edit-expense-modal")).not.toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });
});

describe("Expense list", () => {
  it("[AC-018] shows each of the signed-in user's expenses with amount, date, category, and note", async () => {
    getMock.mockResolvedValue({
      data: {
        expenses: [
          {
            id: "exp_1",
            amount: 16.4,
            date: "2026-12-14",
            category_id: "cat_food",
            category_name: "Food",
            note: "Lunch at Tartine",
            currency: "USD",
          },
          {
            id: "exp_2",
            amount: 40,
            date: "2026-12-12",
            category_id: "cat_transport",
            category_name: "Transport",
            note: null,
            currency: "USD",
          },
        ],
        total: 56.4,
      },
    });
    render(<Screen />);

    const table = await screen.findByTestId("your-expenses-table");
    expect(table).toHaveTextContent("16.40");
    expect(table).toHaveTextContent("14 Dec 2026");
    expect(table).toHaveTextContent("Food");
    expect(table).toHaveTextContent("Lunch at Tartine");
    expect(table).toHaveTextContent("40.00");
    expect(table).toHaveTextContent("12 Dec 2026");
    expect(table).toHaveTextContent("Transport");
  });

  it("[AC-019] shows the empty-state message inviting the user to add their first expense when they have logged none", async () => {
    getMock.mockResolvedValue({ data: { expenses: [], total: 0 } });
    render(<Screen />);

    expect(await screen.findByTestId("no-expenses-yet-add-your-first-exp-empty")).toHaveTextContent(
      "No expenses yet — add your first expense",
    );
    expect(screen.queryByTestId("your-expenses-table")).not.toBeInTheDocument();
  });

  it("[AC-018] shows an error state when the expense list fails to load", async () => {
    getMock.mockResolvedValue({ error: { detail: "nope" } });
    render(<Screen />);

    expect(await screen.findByText(/We could not/)).toBeInTheDocument();
  });
});
