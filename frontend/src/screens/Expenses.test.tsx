import { render, screen, waitFor, within, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";

import Screen from "./Expenses";

const navigateMock = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
}));

const postMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: {
    POST: (...args: unknown[]) => postMock(...args),
  },
}));

beforeEach(() => {
  navigateMock.mockReset();
  postMock.mockReset();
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
