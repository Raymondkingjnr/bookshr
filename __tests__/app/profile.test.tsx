import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import * as authApi from "@/features/auth/api";
import * as booksApi from "@/features/books/api";
import * as profilesApi from "@/features/profiles/api";
import { ProfileView } from "@/app/(main)/profile/profile-view";
import { renderWithQuery } from "../test-utils";

vi.mock("@/features/auth/api");
vi.mock("@/features/books/api");
vi.mock("@/features/profiles/api");
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

// jsdom may not implement modal dialogs; emulate open/close via the `open` attribute.
HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute("open", "");
};
HTMLDialogElement.prototype.close = function () {
  this.removeAttribute("open");
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(authApi.getCurrentUser).mockResolvedValue({ id: "u1" } as never);
  vi.mocked(profilesApi.getProfile).mockResolvedValue({
    id: "u1",
    full_name: "Ada Obi",
    email: "ada@example.com",
    phone_number: null,
    state: null,
    avatar_url: null,
  });
  vi.mocked(booksApi.getMyBooks).mockResolvedValue([]);
});

describe("Profile page", () => {
  it("shows the profile and opens the edit dialog", async () => {
    renderWithQuery(<ProfileView />);
    expect(await screen.findByRole("heading", { name: "Ada Obi" })).toBeTruthy();
    expect(await screen.findByText("0 books listed · 0 active")).toBeTruthy();

    const dialog = document.querySelector("dialog")!;
    expect(dialog.open).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Edit profile" }));
    expect(dialog.open).toBe(true);
  });

  it("saves changes and closes the dialog", async () => {
    vi.mocked(profilesApi.updateProfile).mockResolvedValue();
    renderWithQuery(<ProfileView />);
    fireEvent.click(await screen.findByRole("button", { name: "Edit profile" }));

    fireEvent.change(screen.getByLabelText(/State/), {
      target: { value: "Lagos" },
    });
    fireEvent.change(screen.getByLabelText(/Phone/), {
      target: { value: " 0801 234 5678 " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() =>
      expect(profilesApi.updateProfile).toHaveBeenCalledWith("u1", {
        full_name: "Ada Obi",
        state: "Lagos",
        phone_number: "0801 234 5678",
      }),
    );
    await waitFor(() => expect(document.querySelector("dialog")!.open).toBe(false));
    expect(toast.success).toHaveBeenCalledWith("Profile updated");
  });
});
