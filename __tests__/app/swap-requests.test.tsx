import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { toast } from "sonner";
import * as authApi from "@/features/auth/api";
import * as booksApi from "@/features/books/api";
import * as exchangesApi from "@/features/exchanges/api";
import * as profilesApi from "@/features/profiles/api";
import type { BookListing } from "@/features/books/api";
import type { BookRequest } from "@/features/exchanges/api";
import { BookDetail } from "@/app/(main)/books/[id]/book-detail";
import { renderWithQuery } from "../test-utils";

vi.mock("@/features/auth/api");
vi.mock("@/features/books/api");
vi.mock("@/features/exchanges/api");
vi.mock("@/features/profiles/api");
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("next/navigation", () => ({ useParams: () => ({ id: "b1" }), usePathname: () => "/books/b1" }));
// eslint-disable-next-line @next/next/no-img-element
vi.mock("next/image", () => ({ default: ({ alt }: { alt: string }) => <img alt={alt} /> }));

const book = {
  id: "b1",
  owner_id: "owner",
  title: "Things Fall Apart",
  author: "Chinua Achebe",
  listing_type: "exchange",
  status: "available",
  exchange_period_days: 14,
} as BookListing;

const request = (over: Partial<BookRequest>): BookRequest => ({
  id: "ex1",
  status: "pending",
  message: "Can meet at Yaba on Saturday",
  period_days: 7,
  created_at: "2026-12-01T10:00:00Z",
  responded_at: null,
  due_at: null,
  requester: { full_name: "Bola Ade", state: "Lagos", phone_number: "0801 234 5678", email: "bola@x.com" },
  offered: { id: "o1", title: "Purple Hibiscus", author: "Chimamanda Adichie", cover_url: null },
  ...over,
});

const signIn = (id: string) => {
  vi.mocked(authApi.getCurrentUser).mockResolvedValue({ id } as never);
  vi.mocked(profilesApi.getProfile).mockResolvedValue({ id, full_name: "Ada Obi", state: "Lagos" } as never);
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(authApi.getCurrentUser).mockResolvedValue(null);
  vi.mocked(booksApi.getBook).mockResolvedValue(book);
  vi.mocked(booksApi.getMyBooks).mockResolvedValue([]);
  vi.mocked(exchangesApi.getMyPendingRequest).mockResolvedValue(null);
});

describe("Owner swap requests", () => {
  it("lists pending and past requests with the pending count", async () => {
    signIn("owner");
    vi.mocked(exchangesApi.getBookRequests).mockResolvedValue([
      request({}),
      request({
        id: "ex2",
        status: "declined",
        offered: { id: "o2", title: "Half of a Yellow Sun", author: "Chimamanda Adichie", cover_url: null },
      }),
    ]);
    renderWithQuery(<BookDetail />);

    expect(await screen.findByRole("heading", { name: "Swap requests" })).toBeTruthy();
    expect(exchangesApi.getBookRequests).toHaveBeenCalledWith("b1", "owner");
    expect(screen.getByText("1 pending")).toBeTruthy();
    const pending = screen.getByRole("heading", { name: "Purple Hibiscus" }).closest("li")!;
    expect(within(pending).getByText("Bola Ade")).toBeTruthy();
    expect(within(pending).getByText("Wants it for 7 days")).toBeTruthy();
    expect(within(pending).getByText("Can meet at Yaba on Saturday")).toBeTruthy();
    expect(within(pending).queryByText("0801 234 5678")).toBeNull(); // contact shows only once accepted
    const past = screen.getByRole("heading", { name: "Half of a Yellow Sun" }).closest("li")!;
    expect(within(past).getByText("Rejected")).toBeTruthy();
    expect(within(past).queryByRole("button", { name: "Accept" })).toBeNull();
  });

  it("accepting updates the request to Accepted and shows the requester's contact", async () => {
    signIn("owner");
    vi.mocked(exchangesApi.getBookRequests).mockResolvedValueOnce([request({})]);
    vi.mocked(exchangesApi.getBookRequests).mockResolvedValue([
      // A freshly accepted swap is due in the future (a past date would show "Overdue").
      request({ status: "accepted", due_at: "2099-12-10T10:00:00Z" }),
    ]);
    vi.mocked(exchangesApi.respondToSwap).mockResolvedValue();
    renderWithQuery(<BookDetail />);

    fireEvent.click(await screen.findByRole("button", { name: "Accept" }));
    await waitFor(() =>
      expect(vi.mocked(exchangesApi.respondToSwap).mock.calls[0][0]).toEqual({ exchangeId: "ex1", accept: true }),
    );
    expect(toast.success).toHaveBeenCalledWith("Swap accepted");
    expect(await screen.findByText("Accepted")).toBeTruthy();
    expect(screen.getByText("0801 234 5678")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Message on WhatsApp" }).getAttribute("href")).toMatch(
      /^https:\/\/wa\.me\/2348012345678\?text=Hi%20Bola%20Ade/,
    );
    expect(screen.queryByText("1 pending")).toBeNull();
  });

  it("rejects a request, and toasts a failure", async () => {
    signIn("owner");
    vi.mocked(exchangesApi.getBookRequests).mockResolvedValue([request({})]);
    vi.mocked(exchangesApi.respondToSwap).mockRejectedValue(new Error("This request is already cancelled"));
    renderWithQuery(<BookDetail />);

    fireEvent.click(await screen.findByRole("button", { name: "Reject" }));
    await waitFor(() =>
      expect(vi.mocked(exchangesApi.respondToSwap).mock.calls[0][0]).toEqual({ exchangeId: "ex1", accept: false }),
    );
    expect(toast.error).toHaveBeenCalledWith("This request is already cancelled");
  });

  it("shows an empty state when nobody has asked yet", async () => {
    signIn("owner");
    vi.mocked(exchangesApi.getBookRequests).mockResolvedValue([]);
    renderWithQuery(<BookDetail />);
    expect(await screen.findByText(/No swap requests yet/)).toBeTruthy();
  });

  it("is hidden from signed-in readers who don't own the book", async () => {
    signIn("u1");
    renderWithQuery(<BookDetail />);
    expect(await screen.findByText(/List a book for swapping first/)).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Swap requests" })).toBeNull();
    expect(exchangesApi.getBookRequests).not.toHaveBeenCalled();
  });

  it("is hidden from signed-out visitors", async () => {
    renderWithQuery(<BookDetail />);
    expect(await screen.findByRole("link", { name: "Request swap" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Swap requests" })).toBeNull();
    expect(exchangesApi.getBookRequests).not.toHaveBeenCalled();
  });
});

describe("Active swap: overdue and mark as returned", () => {
  const onExchange = { ...book, status: "on_exchange" } as BookListing;
  const PAST = "2026-01-01T10:00:00Z";
  const FUTURE = "2099-01-01T10:00:00Z";

  it("a party to an overdue swap sees Overdue and can mark it returned after confirming", async () => {
    signIn("u1");
    vi.mocked(booksApi.getBook).mockResolvedValue(onExchange);
    vi.mocked(exchangesApi.getActiveSwap).mockResolvedValue({ id: "ex1", due_at: PAST });
    vi.mocked(exchangesApi.completeSwap).mockResolvedValue();
    renderWithQuery(<BookDetail />);

    expect(await screen.findByText("Overdue")).toBeTruthy();
    expect(screen.getByText(/Was due back/)).toBeTruthy();
    expect(exchangesApi.getActiveSwap).toHaveBeenCalledWith("b1");

    fireEvent.click(screen.getByRole("button", { name: "Mark as returned" }));
    expect(screen.getByText(/Both books in this swap will be available again/)).toBeTruthy();
    expect(exchangesApi.completeSwap).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Confirm returned" }));

    await waitFor(() => expect(vi.mocked(exchangesApi.completeSwap).mock.calls[0][0]).toBe("ex1"));
    expect(toast.success).toHaveBeenCalledWith("Marked as returned. Both books are available again.");
  });

  it("before the due date shows when it's due, not Overdue", async () => {
    signIn("u1");
    vi.mocked(booksApi.getBook).mockResolvedValue(onExchange);
    vi.mocked(exchangesApi.getActiveSwap).mockResolvedValue({ id: "ex1", due_at: FUTURE });
    renderWithQuery(<BookDetail />);

    expect(await screen.findByText(/^Due back/)).toBeTruthy();
    expect(screen.queryByText("Overdue")).toBeNull();
    expect(screen.getByRole("button", { name: "Mark as returned" })).toBeTruthy();
  });

  it("cancelling the confirm makes no API call", async () => {
    signIn("u1");
    vi.mocked(booksApi.getBook).mockResolvedValue(onExchange);
    vi.mocked(exchangesApi.getActiveSwap).mockResolvedValue({ id: "ex1", due_at: PAST });
    renderWithQuery(<BookDetail />);

    fireEvent.click(await screen.findByRole("button", { name: "Mark as returned" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("button", { name: "Mark as returned" })).toBeTruthy();
    expect(exchangesApi.completeSwap).not.toHaveBeenCalled();
  });

  it("toasts a failure such as the swap already being completed", async () => {
    signIn("u1");
    vi.mocked(booksApi.getBook).mockResolvedValue(onExchange);
    vi.mocked(exchangesApi.getActiveSwap).mockResolvedValue({ id: "ex1", due_at: PAST });
    vi.mocked(exchangesApi.completeSwap).mockRejectedValue(new Error("Only active exchanges can be completed"));
    renderWithQuery(<BookDetail />);

    fireEvent.click(await screen.findByRole("button", { name: "Mark as returned" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm returned" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Only active exchanges can be completed"));
  });

  it("readers outside the swap just see that the book is on exchange", async () => {
    signIn("u9");
    vi.mocked(booksApi.getBook).mockResolvedValue(onExchange);
    vi.mocked(exchangesApi.getActiveSwap).mockResolvedValue(null);
    renderWithQuery(<BookDetail />);

    expect(await screen.findByText(/currently on exchange/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Mark as returned" })).toBeNull();
  });

  it("signed-out visitors don't query the swap", async () => {
    vi.mocked(booksApi.getBook).mockResolvedValue(onExchange);
    renderWithQuery(<BookDetail />);
    expect(await screen.findByText(/currently on exchange/)).toBeTruthy();
    expect(exchangesApi.getActiveSwap).not.toHaveBeenCalled();
  });

  it("the owner's accepted request shows Overdue once the due date passes", async () => {
    signIn("owner");
    vi.mocked(booksApi.getBook).mockResolvedValue(onExchange);
    vi.mocked(exchangesApi.getActiveSwap).mockResolvedValue({ id: "ex1", due_at: PAST });
    vi.mocked(exchangesApi.getBookRequests).mockResolvedValue([request({ status: "accepted", due_at: PAST })]);
    renderWithQuery(<BookDetail />);

    const card = (await screen.findByRole("heading", { name: "Purple Hibiscus" })).closest("li")!;
    expect(within(card).getByText("Overdue")).toBeTruthy();
    expect(within(card).queryByText("Accepted")).toBeNull();
    expect(within(card).getByText(/Was due back/)).toBeTruthy();
  });
});
