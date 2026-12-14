import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { setSessionToken } from "@/lib/api";

import Screen from "./Settings";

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
  window.localStorage.clear();
});

describe("Settings sign-out", () => {
  it("[AC-006] signs out: calls /auth/logout, clears the session and routes to sign in", async () => {
    setSessionToken(crypto.randomUUID());
    postMock.mockResolvedValue({ data: { detail: "Signed out." } });
    const user = userEvent.setup();

    render(<Screen />);
    await user.click(screen.getByTestId("sign-out-btn"));

    await waitFor(() => expect(postMock).toHaveBeenCalledWith("/auth/logout"));
    await waitFor(() => expect(window.localStorage.getItem("session_token")).toBeNull());
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("sign-in"));
  });

  it("[AC-006] still clears the session and routes to sign in if the logout call fails", async () => {
    setSessionToken(crypto.randomUUID());
    postMock.mockRejectedValue(new Error("network down"));
    const user = userEvent.setup();

    render(<Screen />);
    await user.click(screen.getByTestId("sign-out-btn"));

    await waitFor(() => expect(window.localStorage.getItem("session_token")).toBeNull());
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("sign-in"));
  });
});
