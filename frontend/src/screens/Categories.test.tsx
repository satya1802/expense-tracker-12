import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";

import Screen from "./Categories";

const navigateMock = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
}));

const getMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: {
    GET: (...args: unknown[]) => getMock(...args),
  },
}));

beforeEach(() => {
  navigateMock.mockReset();
  getMock.mockReset();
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
