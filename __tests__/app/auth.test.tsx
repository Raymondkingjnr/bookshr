import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import * as api from "@/features/auth/api";
import { LoginForm } from "@/app/(auth)/login/login-form";
import { SignupForm } from "@/app/(auth)/signup/signup-form";
import { renderWithQuery } from "../test-utils";

vi.mock("@/features/auth/api");
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
let search = new URLSearchParams();
const router = { replace: vi.fn(), refresh: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => router, useSearchParams: () => search }));

const type = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

beforeEach(() => {
  vi.clearAllMocks();
  search = new URLSearchParams();
});

describe("Login page", () => {
  it("signs in with the typed credentials and returns to ?next", async () => {
    search = new URLSearchParams("next=/books/7");
    vi.mocked(api.signIn).mockResolvedValue({ id: "u1" } as never);
    renderWithQuery(<LoginForm />);
    type(/Email/, "ada@x.com");
    type(/Password/, "secret123");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/books/7"));
    expect(vi.mocked(api.signIn).mock.calls[0][0]).toEqual({ email: "ada@x.com", password: "secret123" });
    expect(screen.getByRole("link", { name: "Create an account" }).getAttribute("href")).toBe(
      "/signup?next=%2Fbooks%2F7",
    );
  });

  it("ignores an off-site ?next", async () => {
    search = new URLSearchParams("next=//evil.com");
    vi.mocked(api.signIn).mockResolvedValue({ id: "u1" } as never);
    renderWithQuery(<LoginForm />);
    type(/Email/, "ada@x.com");
    type(/Password/, "secret123");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/"));
  });

  it("toasts a wrong password", async () => {
    vi.mocked(api.signIn).mockRejectedValue(new Error("Incorrect email or password."));
    renderWithQuery(<LoginForm />);
    type(/Email/, "ada@x.com");
    type(/Password/, "nope");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Incorrect email or password."));
  });

  it("shows required messages and makes no API call when empty", () => {
    renderWithQuery(<LoginForm />);
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(screen.getByText("Email is required")).toBeTruthy();
    expect(screen.getByText("Password is required")).toBeTruthy();
    expect(api.signIn).not.toHaveBeenCalled();
  });

  it("toasts when the Google/email-link callback failed", () => {
    search = new URLSearchParams("error=auth");
    renderWithQuery(<LoginForm />);
    expect(toast.error).toHaveBeenCalledWith("Sign-in didn't work. Please try again.", { id: "auth-callback-error" });
  });

  it("starts Google sign-in", () => {
    vi.mocked(api.signInWithGoogle).mockResolvedValue();
    renderWithQuery(<LoginForm />);
    fireEvent.click(screen.getByRole("button", { name: /Continue with Google/ }));
    return waitFor(() => expect(api.signInWithGoogle).toHaveBeenCalled());
  });
});

describe("Signup page", () => {
  it("creates the account with name, state and phone", async () => {
    vi.mocked(api.signUp).mockResolvedValue({ needsConfirmation: true });
    renderWithQuery(<SignupForm />);
    type(/Full name/, "Ada Obi");
    type(/Email/, "ada@x.com");
    type(/Password/, "password1");
    type(/State/, "Lagos");
    type(/Phone/, "08012345678");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Check your email to confirm your account"));
    expect(api.signUp).toHaveBeenCalledWith(
      { fullName: "Ada Obi", email: "ada@x.com", password: "password1", state: "Lagos", phone: "08012345678" },
      "/",
    );
  });

  it("requires a state and a WhatsApp number", () => {
    renderWithQuery(<SignupForm />);
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(screen.getByText("State is required")).toBeTruthy();
    expect(screen.getByText("Phone / WhatsApp is required")).toBeTruthy();
    expect(api.signUp).not.toHaveBeenCalled();
  });

  it("lists every Nigerian state", () => {
    renderWithQuery(<SignupForm />);
    expect(screen.getByRole("option", { name: "FCT", hidden: true })).toBeTruthy();
    expect(screen.getAllByRole("option", { hidden: true })).toHaveLength(38); // 37 + placeholder
  });
});
