import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import * as api from "@/features/books/api";
import * as authApi from "@/features/auth/api";
import * as profilesApi from "@/features/profiles/api";
import { AddBookForm } from "@/app/(main)/books/new/add-book-form";
import { renderWithQuery } from "../test-utils";

// Keep the real COVER_TYPES / COVER_MAX_BYTES; mock only the network calls.
vi.mock("@/features/books/api", async (importOriginal) => ({
  ...(await importOriginal<typeof api>()),
  createBook: vi.fn(),
  uploadCover: vi.fn(),
}));
vi.mock("@/features/auth/api");
vi.mock("@/features/profiles/api");
URL.createObjectURL = vi.fn(() => "blob:preview");
URL.revokeObjectURL = vi.fn();
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
const router = { push: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const type = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const pickCover = (file: File) => fireEvent.change(screen.getByLabelText(/Book cover/), { target: { files: [file] } });
const submitButton = () => screen.getByRole("button", { name: "List my book" });
// The button stays disabled until the profile (with its WhatsApp number) loads.
const submit = async () => {
  await waitFor(() => expect(submitButton().hasAttribute("disabled")).toBe(false));
  fireEvent.click(submitButton());
};

const signIn = (state: "Lagos" | null) => {
  vi.mocked(authApi.getCurrentUser).mockResolvedValue({ id: "u1" } as never);
  vi.mocked(profilesApi.getProfile).mockResolvedValue({ id: "u1", full_name: "Ada Obi", state } as never);
};

beforeEach(() => {
  vi.clearAllMocks();
  // Listing needs a WhatsApp number on the profile.
  vi.mocked(authApi.getCurrentUser).mockResolvedValue({ id: "u1" } as never);
  vi.mocked(profilesApi.getProfile).mockResolvedValue({
    id: "u1",
    state: null,
    phone_number: "0801 234 5678",
  } as never);
});

describe("Add book page", () => {
  it("lists a swap and goes home", async () => {
    vi.mocked(api.createBook).mockResolvedValue({ id: "b1" });
    renderWithQuery(<AddBookForm />);
    type(/Book title/, "  Purple Hibiscus ");
    type(/Author/, "Chimamanda Ngozi Adichie");
    type(/Lending period/, "21");
    await submit();

    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/"));
    expect(vi.mocked(api.createBook).mock.calls[0][0]).toEqual({
      title: "Purple Hibiscus",
      author: "Chimamanda Ngozi Adichie",
      description: null,
      cover_url: null,
      state: null,
      listing_type: "exchange",
      exchange_period_days: 21,
    });
    expect(toast.success).toHaveBeenCalledWith("Your book is listed");
  });

  it("uses the profile state when no state is picked", async () => {
    signIn("Lagos");
    vi.mocked(profilesApi.getProfile).mockResolvedValue({
      id: "u1",
      full_name: "Ada Obi",
      state: "Lagos",
      phone_number: "0801 234 5678",
    } as never);
    vi.mocked(api.createBook).mockResolvedValue({ id: "b4" });
    renderWithQuery(<AddBookForm />);
    await screen.findByRole("option", { name: "Use my profile state (Lagos)", hidden: true });
    type(/Book title/, "Arrow of God");
    type(/Author/, "Achebe");
    await submit();
    await waitFor(() => expect(api.createBook).toHaveBeenCalled());
    expect(vi.mocked(api.createBook).mock.calls[0][0]).toMatchObject({ state: "Lagos" });
  });

  it("saves the picked state over the profile state", async () => {
    signIn("Lagos");
    vi.mocked(profilesApi.getProfile).mockResolvedValue({
      id: "u1",
      full_name: "Ada Obi",
      state: "Lagos",
      phone_number: "0801 234 5678",
    } as never);
    vi.mocked(api.createBook).mockResolvedValue({ id: "b5" });
    renderWithQuery(<AddBookForm />);
    await screen.findByRole("option", { name: "Use my profile state (Lagos)", hidden: true });
    type(/Book title/, "Arrow of God");
    type(/Author/, "Achebe");
    type(/^State/, "Kano");
    await submit();
    await waitFor(() => expect(api.createBook).toHaveBeenCalled());
    expect(vi.mocked(api.createBook).mock.calls[0][0]).toMatchObject({ state: "Kano" });
  });

  it("lists an auction with bid and end time", async () => {
    vi.mocked(api.createBook).mockResolvedValue({ id: "b2" });
    renderWithQuery(<AddBookForm />);
    fireEvent.click(screen.getByLabelText(/Auction/));
    type(/Book title/, "Half of a Yellow Sun");
    type(/Author/, "Adichie");
    type(/Starting bid/, "2500");
    type(/Auction ends/, "2099-01-01T12:00");
    await submit();

    await waitFor(() => expect(api.createBook).toHaveBeenCalled());
    expect(vi.mocked(api.createBook).mock.calls[0][0]).toMatchObject({
      listing_type: "auction",
      start_bid: 2500,
      auction_ends_at: new Date("2099-01-01T12:00").toISOString(),
    });
  });

  it("requires a WhatsApp number before listing a book", async () => {
    signIn(null);
    renderWithQuery(<AddBookForm />);
    type(/Book title/, "A book");
    type(/Author/, "An author");

    expect(await screen.findByText(/Add a WhatsApp number to your/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "profile" }).getAttribute("href")).toBe("/profile");
    expect(submitButton().hasAttribute("disabled")).toBe(true);
    fireEvent.click(submitButton());
    expect(api.createBook).not.toHaveBeenCalled();
  });

  it("previews a picked cover, uploads it on submit and saves its URL", async () => {
    vi.mocked(api.uploadCover).mockResolvedValue("https://res.cloudinary.com/demo/image/upload/c.jpg");
    vi.mocked(api.createBook).mockResolvedValue({ id: "b3" });
    renderWithQuery(<AddBookForm />);
    const file = new File(["img"], "cover.png", { type: "image/png" });
    pickCover(file);

    expect(screen.getByAltText("Book cover preview").getAttribute("src")).toBe("blob:preview");
    expect(api.uploadCover).not.toHaveBeenCalled();

    type(/Book title/, "Americanah");
    type(/Author/, "Adichie");
    await submit();
    await waitFor(() => expect(api.createBook).toHaveBeenCalled());
    expect(vi.mocked(api.uploadCover).mock.calls[0][0]).toBe(file);
    expect(vi.mocked(api.createBook).mock.calls[0][0]).toMatchObject({
      cover_url: "https://res.cloudinary.com/demo/image/upload/c.jpg",
    });
  });

  it("removes a picked cover", () => {
    renderWithQuery(<AddBookForm />);
    pickCover(new File(["img"], "cover.png", { type: "image/png" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(screen.queryByAltText("Book cover preview")).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
  });

  it("rejects non-image and oversized covers", () => {
    renderWithQuery(<AddBookForm />);
    pickCover(new File(["x"], "notes.pdf", { type: "application/pdf" }));
    expect(screen.getByText("Choose a JPG, PNG or WebP image.")).toBeTruthy();
    const big = new File(["x"], "big.jpg", { type: "image/jpeg" });
    Object.defineProperty(big, "size", { value: 6 * 1024 * 1024 });
    pickCover(big);
    expect(screen.getByText("Image must be 5 MB or smaller.")).toBeTruthy();
    expect(screen.queryByAltText("Book cover preview")).toBeNull();
  });

  it("does not save the book when the cover upload fails", async () => {
    vi.mocked(api.uploadCover).mockRejectedValue(new Error("Cover upload failed. Please try again."));
    renderWithQuery(<AddBookForm />);
    pickCover(new File(["img"], "cover.png", { type: "image/png" }));
    type(/Book title/, "A book");
    type(/Author/, "An author");
    await submit();
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Cover upload failed. Please try again."));
    expect(api.createBook).not.toHaveBeenCalled();
  });

  it("rejects a past auction end time without calling the API", async () => {
    renderWithQuery(<AddBookForm />);
    fireEvent.click(screen.getByLabelText(/Auction/));
    type(/Book title/, "Old book");
    type(/Author/, "Someone");
    type(/Starting bid/, "1000");
    type(/Auction ends/, "2000-01-01T12:00");
    await submit();

    expect(screen.getByText("Choose a valid future date and time.")).toBeTruthy();
    expect(api.createBook).not.toHaveBeenCalled();
  });

  it("shows required messages and makes no API call when empty", async () => {
    renderWithQuery(<AddBookForm />);
    await submit();
    expect(screen.getByText("Book title is required")).toBeTruthy();
    expect(screen.getByText("Author is required")).toBeTruthy();
    expect(api.createBook).not.toHaveBeenCalled();
  });

  it("toasts an API failure such as an expired session", async () => {
    vi.mocked(api.createBook).mockRejectedValue(new Error("Your session has expired. Please sign in again."));
    renderWithQuery(<AddBookForm />);
    type(/Book title/, "A book");
    type(/Author/, "An author");
    await submit();
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Your session has expired. Please sign in again."));
    expect(router.push).not.toHaveBeenCalled();
  });
});
