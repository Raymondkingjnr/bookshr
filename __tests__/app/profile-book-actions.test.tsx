import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { toast } from "sonner";
import * as booksApi from "@/features/books/api";
import type { BookListing } from "@/features/books/api";
import * as exchangesApi from "@/features/exchanges/api";
import { MyBooks } from "@/app/(main)/profile/my-books";
import { renderWithQuery } from "../test-utils";

vi.mock("@/features/auth/api");
vi.mock("@/features/books/api", async (importOriginal) => ({
  ...(await importOriginal<typeof booksApi>()),
  getMyBooks: vi.fn(),
  updateBook: vi.fn(),
  deleteBook: vi.fn(),
  uploadCover: vi.fn(),
}));
vi.mock("@/features/profiles/api");
vi.mock("@/features/exchanges/api");
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

// jsdom may not implement modal dialogs; emulate open/close via the `open` attribute.
HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute("open", "");
};
HTMLDialogElement.prototype.close = function () {
  this.removeAttribute("open");
};

const HOUR = 3_600_000;

const book = (overrides: Partial<BookListing>): BookListing => ({
  id: "b1",
  title: "Things Fall Apart",
  author: "Chinua Achebe",
  description: null,
  cover_url: null,
  listing_type: "exchange",
  status: "available",
  exchange_period_days: 14,
  auction_ends_at: null,
  auction_closed_at: null,
  auction_is_live: false,
  bid_count: 0,
  highest_bid: null,
  start_bid: null,
  winner_id: null,
  winning_bid: null,
  owner_id: "u1",
  owner_name: "Ada Obi",
  owner_state: "Lagos",
  created_at: "2026-12-01T00:00:00Z",
  updated_at: "2026-12-01T00:00:00Z",
  ...overrides,
});

const expiredAuction = book({
  id: "a1",
  title: "Half of a Yellow Sun",
  listing_type: "auction",
  exchange_period_days: null,
  start_bid: 2000,
  auction_ends_at: new Date(Date.now() - HOUR).toISOString(),
  auction_closed_at: new Date(Date.now() - HOUR).toISOString(),
});

const openDialog = () => document.querySelector("dialog[open]") as HTMLElement;

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(booksApi.updateBook).mockResolvedValue();
  vi.mocked(booksApi.deleteBook).mockResolvedValue();
});

describe("Profile book actions: delete", () => {
  it("deletes a withdrawn book after confirming", async () => {
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([book({ status: "withdrawn" })]);
    renderWithQuery(<MyBooks userId="u1" />);

    fireEvent.click(await screen.findByRole("button", { name: "Delete Things Fall Apart" }));
    const dialog = within(openDialog());
    expect(dialog.getByRole("heading", { name: "Delete this book?" })).toBeTruthy();
    fireEvent.click(dialog.getByRole("button", { name: "Delete book" }));

    await waitFor(() => expect(booksApi.deleteBook).toHaveBeenCalledWith("b1"));
    expect(toast.success).toHaveBeenCalledWith("Book deleted");
    await waitFor(() => expect(document.querySelector("dialog[open]")).toBeNull());
  });

  it("explains that a book must be withdrawn first and never calls the API", async () => {
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([book({ status: "available" })]);
    renderWithQuery(<MyBooks userId="u1" />);

    fireEvent.click(await screen.findByRole("button", { name: "Delete Things Fall Apart" }));
    const dialog = within(openDialog());
    expect(dialog.getByRole("heading", { name: "Withdraw it first" })).toBeTruthy();
    expect(dialog.queryByRole("button", { name: "Delete book" })).toBeNull();
    expect(dialog.getByRole("link", { name: "Go to listing" }).getAttribute("href")).toBe("/books/b1");
    expect(booksApi.deleteBook).not.toHaveBeenCalled();
  });

  it("toasts a delete failure and keeps the dialog open", async () => {
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([book({ status: "withdrawn" })]);
    vi.mocked(booksApi.deleteBook).mockRejectedValue(new Error("This book has swap or bid history"));
    renderWithQuery(<MyBooks userId="u1" />);

    fireEvent.click(await screen.findByRole("button", { name: "Delete Things Fall Apart" }));
    fireEvent.click(within(openDialog()).getByRole("button", { name: "Delete book" }));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("This book has swap or bid history"));
    expect(openDialog()).toBeTruthy();
  });
});

describe("Profile book actions: update", () => {
  it("saves edited details without touching the status of a non-withdrawn book", async () => {
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([book({ status: "available" })]);
    renderWithQuery(<MyBooks userId="u1" />);

    fireEvent.click(await screen.findByRole("button", { name: "Update Things Fall Apart" }));
    const dialog = within(openDialog());
    expect(dialog.getByText("Only withdrawn books can change status.")).toBeTruthy();
    expect(dialog.queryByText("This auction ended with no bids")).toBeNull();

    fireEvent.change(dialog.getByLabelText(/Book title/), { target: { value: " Arrow of God " } });
    fireEvent.change(dialog.getByLabelText(/Description/), { target: { value: "First edition" } });
    fireEvent.click(dialog.getByRole("button", { name: "Save changes" }));

    await waitFor(() =>
      expect(booksApi.updateBook).toHaveBeenCalledWith("b1", {
        title: "Arrow of God",
        author: "Chinua Achebe",
        description: "First edition",
      }),
    );
    expect(booksApi.uploadCover).not.toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith("Book updated");
    await waitFor(() => expect(document.querySelector("dialog[open]")).toBeNull());
  });

  it("lets a withdrawn book go back to available", async () => {
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([book({ status: "withdrawn" })]);
    renderWithQuery(<MyBooks userId="u1" />);

    fireEvent.click(await screen.findByRole("button", { name: "Update Things Fall Apart" }));
    const dialog = within(openDialog());
    fireEvent.click(dialog.getByRole("button", { name: "Withdrawn" }));
    // Only the two allowed statuses are offered.
    expect(dialog.getAllByRole("option").map((o) => o.textContent)).toEqual(["Withdrawn", "Available"]);
    fireEvent.click(within(dialog.getByRole("option", { name: "Available" })).getByRole("button"));
    fireEvent.click(dialog.getByRole("button", { name: "Save changes" }));

    await waitFor(() =>
      expect(booksApi.updateBook).toHaveBeenCalledWith("b1", expect.objectContaining({ status: "available" })),
    );
  });

  it("uploads a newly picked cover on save and stores its URL", async () => {
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([book({ cover_url: "https://img.example/old.jpg" })]);
    vi.mocked(booksApi.uploadCover).mockResolvedValue("https://img.example/new.jpg");
    renderWithQuery(<MyBooks userId="u1" />);

    fireEvent.click(await screen.findByRole("button", { name: "Update Things Fall Apart" }));
    const dialog = within(openDialog());
    expect(dialog.getByAltText("Current book cover")).toBeTruthy();

    const file = new File(["x"], "cover.png", { type: "image/png" });
    fireEvent.change(dialog.getByLabelText(/Book cover/), { target: { files: [file] } });
    fireEvent.click(dialog.getByRole("button", { name: "Save changes" }));

    await waitFor(() =>
      expect(booksApi.updateBook).toHaveBeenCalledWith(
        "b1",
        expect.objectContaining({ cover_url: "https://img.example/new.jpg" }),
      ),
    );
    expect(booksApi.uploadCover).toHaveBeenCalledWith(file);
  });

  it("restarts an unbid expired auction from the update form", async () => {
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([expiredAuction]);
    renderWithQuery(<MyBooks userId="u1" />);

    fireEvent.click(await screen.findByRole("button", { name: "Update Half of a Yellow Sun" }));
    const dialog = within(openDialog());
    expect(dialog.getByText("This auction ended with no bids")).toBeTruthy();

    const future = new Date(Date.now() + 48 * HOUR);
    future.setSeconds(0, 0);
    const local = new Date(future.getTime() - future.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
    fireEvent.change(dialog.getByLabelText(/New auction end/), { target: { value: local } });
    fireEvent.click(dialog.getByRole("button", { name: "Save changes" }));

    await waitFor(() =>
      expect(booksApi.updateBook).toHaveBeenCalledWith(
        "a1",
        expect.objectContaining({ auction_ends_at: future.toISOString() }),
      ),
    );
    // books_guard rejects client writes to auction_closed_at, so it must never be sent.
    expect(vi.mocked(booksApi.updateBook).mock.calls[0][1]).not.toHaveProperty("auction_closed_at");
  });

  it("toasts an update failure and keeps the form open", async () => {
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([book({})]);
    vi.mocked(booksApi.updateBook).mockRejectedValue(new Error("Your session has expired. Please sign in again."));
    renderWithQuery(<MyBooks userId="u1" />);

    fireEvent.click(await screen.findByRole("button", { name: "Update Things Fall Apart" }));
    fireEvent.click(within(openDialog()).getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Your session has expired. Please sign in again."));
    expect(openDialog()).toBeTruthy();
  });
});

describe("Profile book actions: expired auction with no bids", () => {
  it("shows the notice only on unbid ended auctions", async () => {
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([
      expiredAuction,
      book({ ...expiredAuction, id: "a2", title: "Purple Hibiscus", bid_count: 2 }),
    ]);
    renderWithQuery(<MyBooks userId="u1" />);

    expect(await screen.findByRole("button", { name: "Set a new end time for Half of a Yellow Sun" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Set a new end time for Purple Hibiscus" })).toBeNull();
    expect(screen.getAllByText("Auction ended")).toHaveLength(2);
  });

  it("rejects a past end time inline without calling the API", async () => {
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([expiredAuction]);
    renderWithQuery(<MyBooks userId="u1" />);

    fireEvent.click(await screen.findByRole("button", { name: "Set a new end time for Half of a Yellow Sun" }));
    const dialog = within(openDialog());
    fireEvent.change(dialog.getByLabelText(/New auction end/), { target: { value: "2020-01-01T10:00" } });
    fireEvent.click(dialog.getByRole("button", { name: "Restart auction" }));

    // The input's min attribute (or our own check) flags it inline.
    const field = dialog.getByLabelText(/New auction end/);
    await waitFor(() => expect(field.getAttribute("aria-invalid")).toBe("true"));
    expect(document.getElementById(field.getAttribute("aria-describedby")!)?.textContent).toBeTruthy();
    expect(booksApi.updateBook).not.toHaveBeenCalled();
  });

  it("restarts the auction with a new end time", async () => {
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([expiredAuction]);
    renderWithQuery(<MyBooks userId="u1" />);

    fireEvent.click(await screen.findByRole("button", { name: "Set a new end time for Half of a Yellow Sun" }));
    const dialog = within(openDialog());
    fireEvent.change(dialog.getByLabelText(/New auction end/), { target: { value: "2099-06-01T12:30" } });
    fireEvent.click(dialog.getByRole("button", { name: "Restart auction" }));

    await waitFor(() =>
      expect(booksApi.updateBook).toHaveBeenCalledWith("a1", {
        auction_ends_at: new Date("2099-06-01T12:30").toISOString(),
      }),
    );
    expect(toast.success).toHaveBeenCalledWith("Auction restarted");
  });
});

describe("Profile book actions: book on exchange", () => {
  it("shows the On exchange badge, Overdue and lets either party mark it returned", async () => {
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([book({ status: "on_exchange" })]);
    vi.mocked(exchangesApi.getActiveSwap).mockResolvedValue({ id: "ex1", due_at: "2026-01-01T10:00:00Z" });
    vi.mocked(exchangesApi.completeSwap).mockResolvedValue();
    renderWithQuery(<MyBooks userId="u1" />);

    expect(await screen.findByText("Overdue")).toBeTruthy();
    // Status badge over the card.
    expect(screen.getAllByText("On exchange").some((el) => el.className.includes("absolute"))).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Mark as returned" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm returned" }));
    await waitFor(() => expect(vi.mocked(exchangesApi.completeSwap).mock.calls[0][0]).toBe("ex1"));
  });

  it("doesn't look up a swap for books that aren't on exchange", async () => {
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([book({ status: "available" })]);
    renderWithQuery(<MyBooks userId="u1" />);
    expect(await screen.findByRole("button", { name: "Update Things Fall Apart" })).toBeTruthy();
    expect(exchangesApi.getActiveSwap).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Mark as returned" })).toBeNull();
  });
});
