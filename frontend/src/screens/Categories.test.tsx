import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";

import Screen from "./Categories";

const navigateMock = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
}));

const getMock = vi.fn();
const postMock = vi.fn();
const patchMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: {
    GET: (...args: unknown[]) => getMock(...args),
    POST: (...args: unknown[]) => postMock(...args),
    PATCH: (...args: unknown[]) => patchMock(...args),
  },
}));

beforeEach(() => {
  navigateMock.mockReset();
  getMock.mockReset();
  postMock.mockReset();
  patchMock.mockReset();
});

describe("Categories list", () => {
  it("[AC-031] loads and shows the default categories from GET /categories", async () => {
    getMock.mockResolvedValue({
      data: [
        { id: "cat_1", name: "Food" },
        { id: "cat_2", name: "Transport" },
        { id: "cat_3", name: "Housing" },
        { id: "cat_4", name: "Entertainment" },
      ],
    });

    render(<Screen />);

    expect(screen.getByTestId("categories-title")).toHaveTextContent("Categories");
    await waitFor(() => expect(getMock).toHaveBeenCalledWith("/categories"));

    const table = await screen.findByTestId("your-categories-table");
    expect(table).toHaveTextContent("Food");
    expect(table).toHaveTextContent("Transport");
    expect(table).toHaveTextContent("Housing");
    expect(table).toHaveTextContent("Entertainment");
    expect(screen.getByTestId("list-1")).toHaveTextContent("Food");
  });

  it("[AC-032] shows only the categories returned for the signed-in user, nothing from another account", async () => {
    getMock.mockResolvedValue({
      data: [{ id: "cat_1", name: "Food" }],
    });

    render(<Screen />);

    await waitFor(() =>
      expect(screen.getByTestId("your-categories-table")).toHaveTextContent("Food"),
    );
    expect(screen.getByTestId("your-categories-table")).not.toHaveTextContent(
      "SomeoneElsesCategory",
    );
    expect(getMock).toHaveBeenCalledTimes(1);
  });

  it("[AC-031] shows an error state and lets the user retry when the categories fail to load", async () => {
    getMock.mockResolvedValueOnce({ error: { detail: "boom" } });
    getMock.mockResolvedValueOnce({
      data: [{ id: "cat_1", name: "Food" }],
    });

    const user = userEvent.setup();
    render(<Screen />);

    await screen.findByText("Your categories did not load");
    await user.click(screen.getByText("Load categories again"));

    await waitFor(() => expect(getMock).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(screen.getByTestId("your-categories-table")).toHaveTextContent("Food"),
    );
  });
});

describe("Add category", () => {
  it("[AC-033] saves a new, non-duplicate category via POST /categories and shows it in the list", async () => {
    getMock.mockResolvedValue({ data: [{ id: "cat_1", name: "Food" }] });
    postMock.mockResolvedValue({ data: { id: "cat_9", name: "Books" } });

    const user = userEvent.setup();
    render(<Screen />);

    await screen.findByTestId("your-categories-table");
    await user.type(screen.getByTestId("new-category-name-input"), "Books");
    await user.click(screen.getByTestId("add-category-btn"));

    await waitFor(() =>
      expect(postMock).toHaveBeenCalledWith("/categories", { body: { name: "Books" } }),
    );
    await screen.findByText("Category saved");
    expect(screen.getByTestId("your-categories-table")).toHaveTextContent("Books");
  });

  it("[AC-035] rejects a blank new category name without calling the API", async () => {
    getMock.mockResolvedValue({ data: [{ id: "cat_1", name: "Food" }] });

    const user = userEvent.setup();
    render(<Screen />);

    await screen.findByTestId("your-categories-table");
    await user.click(screen.getByTestId("add-category-btn"));

    expect(await screen.findByText("Category name cannot be blank")).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });

  it("[AC-035] rejects a new category name that duplicates an existing one without calling the API", async () => {
    getMock.mockResolvedValue({ data: [{ id: "cat_1", name: "Food" }] });

    const user = userEvent.setup();
    render(<Screen />);

    await screen.findByTestId("your-categories-table");
    await user.type(screen.getByTestId("new-category-name-input"), "Food");
    await user.click(screen.getByTestId("add-category-btn"));

    expect(
      await screen.findByText("You already have a category with that name"),
    ).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });
});

describe("Rename category", () => {
  it("[AC-034] renames an existing category via PATCH /categories/{id} and reflects the new name", async () => {
    getMock.mockResolvedValue({
      data: [
        { id: "cat_1", name: "Food" },
        { id: "cat_2", name: "Transport" },
      ],
    });
    patchMock.mockResolvedValue({ data: { id: "cat_1", name: "Groceries" } });

    const user = userEvent.setup();
    render(<Screen />);

    await screen.findByTestId("your-categories-table");
    await user.click(screen.getAllByText("Rename")[0]);

    const modal = await screen.findByTestId("rename-category-modal");
    const field = modal.querySelector("input") as HTMLInputElement;
    await user.clear(field);
    await user.type(field, "Groceries");
    await user.click(screen.getByTestId("save-name-btn"));

    await waitFor(() =>
      expect(patchMock).toHaveBeenCalledWith("/categories/{category_id}", {
        params: { path: { category_id: "cat_1" } },
        body: { name: "Groceries" },
      }),
    );
    await screen.findByText("Category saved");
    expect(screen.getByTestId("your-categories-table")).toHaveTextContent("Groceries");
  });

  it("[AC-035] rejects a blank rename without calling the API", async () => {
    getMock.mockResolvedValue({ data: [{ id: "cat_1", name: "Food" }] });

    const user = userEvent.setup();
    render(<Screen />);

    await screen.findByTestId("your-categories-table");
    await user.click(screen.getByText("Rename"));

    const modal = await screen.findByTestId("rename-category-modal");
    const field = modal.querySelector("input") as HTMLInputElement;
    await user.clear(field);
    await user.click(screen.getByTestId("save-name-btn"));

    expect(await screen.findByText("Category name cannot be blank")).toBeInTheDocument();
    expect(patchMock).not.toHaveBeenCalled();
  });

  it("[AC-035] rejects a rename that duplicates another existing category without calling the API", async () => {
    getMock.mockResolvedValue({
      data: [
        { id: "cat_1", name: "Food" },
        { id: "cat_2", name: "Transport" },
      ],
    });

    const user = userEvent.setup();
    render(<Screen />);

    await screen.findByTestId("your-categories-table");
    const renameButtons = screen.getAllByText("Rename");
    await user.click(renameButtons[1]);

    const modal = await screen.findByTestId("rename-category-modal");
    const field = modal.querySelector("input") as HTMLInputElement;
    await user.clear(field);
    await user.type(field, "Food");
    await user.click(screen.getByTestId("save-name-btn"));

    expect(
      await screen.findByText("You already have a category with that name"),
    ).toBeInTheDocument();
    expect(patchMock).not.toHaveBeenCalled();
  });

  it("[AC-034] cancel closes the modal without saving", async () => {
    getMock.mockResolvedValue({ data: [{ id: "cat_1", name: "Food" }] });

    const user = userEvent.setup();
    render(<Screen />);

    await screen.findByTestId("your-categories-table");
    await user.click(screen.getByText("Rename"));
    await screen.findByTestId("rename-category-modal");
    await user.click(screen.getByTestId("cancel-btn"));

    expect(screen.queryByTestId("rename-category-modal")).not.toBeInTheDocument();
    expect(patchMock).not.toHaveBeenCalled();
  });
});
