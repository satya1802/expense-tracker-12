import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";

import Screen from "./SignIn";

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
  window.sessionStorage.clear();
});

async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByTestId("email-input"), "sam@example.com");
  await user.type(screen.getByTestId("password-input"), "correct-horse");
  await user.click(screen.getByTestId("sign-in-btn"));
}

describe("SignIn", () => {
  it("[AC-004] signs in and redirects to the expense list on correct credentials", async () => {
    const token = crypto.randomUUID();
    postMock.mockResolvedValue({ data: { token } });
    const user = userEvent.setup();

    render(<Screen />);
    await fillAndSubmit(user);

    await waitFor(() =>
      expect(postMock).toHaveBeenCalledWith("/auth/login", {
        body: { email: "sam@example.com", password: "correct-horse" },
      }),
    );
    expect(window.localStorage.getItem("session_token")).toBe(token);
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("expenses"), { timeout: 2000 });
  });

  it("[AC-005] shows the generic invalid-credentials message on a wrong email or password", async () => {
    postMock.mockResolvedValue({ data: undefined, error: { detail: "Wrong email or password." } });
    const user = userEvent.setup();

    render(<Screen />);
    await fillAndSubmit(user);

    expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
    expect(window.localStorage.getItem("session_token")).toBeNull();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("[AC-005] shows the generic invalid-credentials message when the request itself fails", async () => {
    postMock.mockRejectedValue(new Error("network down"));
    const user = userEvent.setup();

    render(<Screen />);
    await fillAndSubmit(user);

    expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
  });

  it("[AC-007] shows the session-expired message after an idle session has expired", async () => {
    window.sessionStorage.setItem("session_expired", "1");

    render(<Screen />);

    expect(
      await screen.findByText("Your session has expired, please sign in again"),
    ).toBeInTheDocument();
    // The notice is shown once: a later mount (e.g. after a plain sign-in failure) does
    // not repeat it.
    expect(window.sessionStorage.getItem("session_expired")).toBeNull();
  });
});
