import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import * as authApi from "@/features/auth/api";
import NotFound from "@/app/not-found";
import ErrorPage from "@/app/error";
import { renderWithQuery } from "../test-utils";

vi.mock("@/features/auth/api");
vi.mock("@/features/profiles/api");
vi.mock("next/navigation", () => ({
  usePathname: () => "/missing",
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(authApi.getCurrentUser).mockResolvedValue(null);
});

describe("404 page", () => {
  it("explains the page is missing and offers a way back", async () => {
    renderWithQuery(<NotFound />);
    expect(screen.getByRole("heading", { level: 1, name: "This page is missing from the shelf" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Back to home" }).getAttribute("href")).toBe("/");
    expect(screen.getByRole("link", { name: "Browse books" }).getAttribute("href")).toBe("/books");
    const search = screen.getByRole("searchbox", { name: "Search books or authors" });
    expect(search.closest("form")?.getAttribute("action")).toBe("/books");
    expect(await screen.findByRole("link", { name: "Sign in" })).toBeTruthy();
  });
});

describe("Error page", () => {
  it("lets the reader retry, go home, and see the server error reference", () => {
    const retry = vi.fn();
    vi.spyOn(console, "error").mockImplementation(() => {});
    const error = Object.assign(new Error("boom"), { digest: "abc123" });
    renderWithQuery(<ErrorPage error={error} retry={retry} />);

    expect(screen.getByRole("heading", { level: 1, name: "A book slipped off the shelf" })).toBeTruthy();
    expect(screen.queryByText("boom")).toBeNull();
    expect(screen.getByText("abc123")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Go home" }).getAttribute("href")).toBe("/");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("handles a thrown value that isn't an Error", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    renderWithQuery(<ErrorPage error="oops" retry={vi.fn()} />);
    expect(screen.queryByText(/Error reference/)).toBeNull();
  });
});
