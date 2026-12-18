import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import * as authApi from "@/features/auth/api";
import * as booksApi from "@/features/books/api";
import * as exchangesApi from "@/features/exchanges/api";
import * as profilesApi from "@/features/profiles/api";
import type { BookListing } from "@/features/books/api";
import { BooksBrowser } from "@/app/(main)/books/books-browser";
import { BookDetail } from "@/app/(main)/books/[id]/book-detail";
import { BookCard } from "@/features/books/book-card";
import { ProfileView } from "@/app/(main)/profile/profile-view";
import { renderWithQuery } from "../test-utils";

vi.mock("@/features/auth/api");
vi.mock("@/features/books/api");
vi.mock("@/features/exchanges/api");
vi.mock("@/features/profiles/api");
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
let search = new URLSearchParams();
let pathname = "/books";
const router = { replace: vi.fn(), push: vi.fn(), refresh: vi.fn() };
vi.mock("next/navigation", () => ({
  useRouter: () => router,
  useSearchParams: () => search,
  usePathname: () => pathname,
  useParams: () => ({ id: "b1" }),
}));
// eslint-disable-next-line @next/next/no-img-element
vi.mock("next/image", () => ({ default: ({ alt }: { alt: string }) => <img alt={alt} /> }));

const book = (over: Partial<BookListing> = {}): BookListing =>
  ({
    id: "b1",
    owner_id: "owner",
    owner_name: null,
    owner_state: null,
    title: "Things Fall Apart",
    author: "Chinua Achebe",
    description: null,
    cover_url: null,
    listing_type: "exchange",
    status: "available",
    exchange_period_days: 14,
    highest_bid: null,
    bid_count: 0,
    start_bid: null,
    auction_ends_at: null,
    auction_is_live: false,
    ...over,
  }) as BookListing;

const auction = (over: Partial<BookListing> = {}) =>
  book({
    listing_type: "auction",
    exchange_period_days: null,
    start_bid: 2000,
    auction_ends_at: "2099-01-01T00:00:00Z",
    auction_is_live: true,
    ...over,
  });

const signIn = (state: string | null = "Lagos", id = "u1") => {
  vi.mocked(authApi.getCurrentUser).mockResolvedValue({ id, email: "ada@x.com" } as never);
  vi.mocked(profilesApi.getProfile).mockResolvedValue({
    id,
    full_name: "Ada Obi",
    email: "ada@x.com",
    phone_number: null,
    state,
    avatar_url: null,
  } as never);
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(authApi.getCurrentUser).mockResolvedValue(null);
  vi.mocked(booksApi.getBids).mockResolvedValue([]);
  search = new URLSearchParams();
  pathname = "/books";
});

describe("Browse books", () => {
  it("reads filters from the URL and ignores state while signed out", async () => {
    search = new URLSearchParams("q=achebe&type=auction&state=Lagos");
    vi.mocked(booksApi.getBooks).mockResolvedValue([auction()]);
    renderWithQuery(<BooksBrowser />);
    expect(await screen.findByRole("heading", { name: "Things Fall Apart" })).toBeTruthy();
    expect(booksApi.getBooks).toHaveBeenCalledWith({ q: "achebe", type: "auction", state: undefined }, 0);
    expect((screen.getByLabelText("State") as HTMLSelectElement).disabled).toBe(true);
  });

  it("signed in: filters by state and type through the URL", async () => {
    signIn();
    search = new URLSearchParams("state=Kano&type=bogus");
    vi.mocked(booksApi.getBooks).mockResolvedValue([]);
    renderWithQuery(<BooksBrowser />);
    await waitFor(() =>
      expect(booksApi.getBooks).toHaveBeenCalledWith({ q: undefined, type: undefined, state: "Kano" }, 0),
    );
    expect(await screen.findByText("No books match these filters")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Swaps" }));
    expect(router.replace).toHaveBeenCalledWith("/books?state=Kano&type=exchange", { scroll: false });
    fireEvent.change(screen.getByLabelText("Search by title or author"), { target: { value: " adichie " } });
    fireEvent.submit(screen.getByRole("search"));
    expect(router.replace).toHaveBeenLastCalledWith("/books?state=Kano&type=bogus&q=adichie", { scroll: false });
  });

  it("loads the next page when a page is full", async () => {
    vi.mocked(booksApi.getBooks).mockImplementation(async (_f, page = 0) =>
      Array.from({ length: page === 0 ? booksApi.BOOKS_PAGE_SIZE : 1 }, (_, i) =>
        book({ id: `p${page}-${i}`, title: `Book ${page}-${i}` }),
      ),
    );
    renderWithQuery(<BooksBrowser />);
    fireEvent.click(await screen.findByRole("button", { name: "Load more" }));
    expect(await screen.findByRole("heading", { name: "Book 1-0" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
  });
});

describe("Book card location", () => {
  it("asks a signed-in reader without a state to add one", async () => {
    signIn(null);
    renderWithQuery(<BookCard book={book()} />);
    expect(await screen.findByText("Add your state to see location")).toBeTruthy();
  });

  it("says the lister hasn't added a location when the reader has one", async () => {
    signIn("Lagos");
    renderWithQuery(<BookCard book={book()} />);
    expect(await screen.findByText("Location not added")).toBeTruthy();
  });
});

describe("Single book page", () => {
  it("shows not found", async () => {
    vi.mocked(booksApi.getBook).mockResolvedValue(null);
    renderWithQuery(<BookDetail />);
    expect(await screen.findByText("Book not found")).toBeTruthy();
  });

  it("signed out: shows the auction and sends Place bid to sign in", async () => {
    pathname = "/books/b1";
    vi.mocked(booksApi.getBook).mockResolvedValue(auction({ highest_bid: 2500, bid_count: 1 }));
    vi.mocked(booksApi.getBids).mockResolvedValue([
      { id: "x", amount: 2500, created_at: "2026-12-01T10:00:00Z", bidder: null },
    ] as never);
    renderWithQuery(<BookDetail />);
    expect(await screen.findByText("Highest bid")).toBeTruthy();
    expect(await screen.findByText("A reader")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Place bid" }).getAttribute("href")).toBe("/login?next=%2Fbooks%2Fb1");
    expect(screen.getByText("Sign in to see who listed this")).toBeTruthy();
    expect(booksApi.placeBid).not.toHaveBeenCalled();
  });

  it("signed in without a WhatsApp number: asks for one instead of showing the bid form", async () => {
    signIn();
    vi.mocked(booksApi.getBook).mockResolvedValue(auction({ highest_bid: 2500, bid_count: 1 }));
    renderWithQuery(<BookDetail />);
    expect(await screen.findByText(/Add a WhatsApp number to your profile to bid/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Add WhatsApp number" }).getAttribute("href")).toBe("/profile");
    expect(screen.queryByLabelText(/Your bid/)).toBeNull();
    expect(screen.queryByRole("button", { name: "Place bid" })).toBeNull();
    expect(booksApi.placeBid).not.toHaveBeenCalled();
  });

  it("signed in: places a bid above the highest", async () => {
    signIn();
    vi.mocked(profilesApi.getProfile).mockResolvedValue({
      id: "u1",
      full_name: "Ada Obi",
      state: "Lagos",
      phone_number: "0803 111 2222",
    } as never);
    vi.mocked(booksApi.getBook).mockResolvedValue(auction({ highest_bid: 2500, bid_count: 1 }));
    vi.mocked(booksApi.placeBid).mockResolvedValue();
    renderWithQuery(<BookDetail />);
    const input = await screen.findByLabelText(/Your bid/);
    expect(input.getAttribute("min")).toBe("2501");
    fireEvent.change(input, { target: { value: "3000" } });
    fireEvent.click(screen.getByRole("button", { name: "Place bid" }));
    await waitFor(() => expect(booksApi.placeBid).toHaveBeenCalledWith({ bookId: "b1", amount: 3000 }));
    expect(toast.success).toHaveBeenCalledWith("Bid placed");
  });

  it("owner can withdraw after confirming, but not once bids exist", async () => {
    signIn("Lagos", "owner");
    vi.mocked(booksApi.getBook).mockResolvedValue(book());
    vi.mocked(booksApi.withdrawBook).mockResolvedValue();
    renderWithQuery(<BookDetail />);
    fireEvent.click(await screen.findByRole("button", { name: "Withdraw listing" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm withdraw" }));
    await waitFor(() => expect(booksApi.withdrawBook).toHaveBeenCalledWith("b1"));
  });

  it("owner of an auction with bids can't withdraw", async () => {
    signIn("Lagos", "owner");
    vi.mocked(booksApi.getBook).mockResolvedValue(auction({ highest_bid: 2500, bid_count: 1 }));
    renderWithQuery(<BookDetail />);
    expect(await screen.findByText("You can't withdraw an auction after bids have been placed.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Withdraw listing" })).toBeNull();
  });

  it("owner of an available auction that ended with no bids can still withdraw it", async () => {
    signIn("Lagos", "owner");
    vi.mocked(booksApi.getBook).mockResolvedValue(
      auction({
        auction_ends_at: "2020-01-01T00:00:00Z",
        auction_closed_at: "2020-01-01T00:01:00Z",
        auction_is_live: false,
      }),
    );
    vi.mocked(booksApi.withdrawBook).mockResolvedValue();
    renderWithQuery(<BookDetail />);
    expect(await screen.findByText("Auction ended")).toBeTruthy();
    expect(screen.getByText(/ended with no bids/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Withdraw listing" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm withdraw" }));
    await waitFor(() => expect(booksApi.withdrawBook).toHaveBeenCalledWith("b1"));
    expect(toast.success).toHaveBeenCalledWith("Listing withdrawn");
  });

  it("readers don't see Withdraw on an ended auction with no bids", async () => {
    signIn("Lagos", "u9");
    vi.mocked(booksApi.getBook).mockResolvedValue(
      auction({ auction_ends_at: "2020-01-01T00:00:00Z", auction_is_live: false }),
    );
    renderWithQuery(<BookDetail />);
    expect(await screen.findByText("Auction ended")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Withdraw listing" })).toBeNull();
  });

  it("owner of a sold auction can message the winner on WhatsApp", async () => {
    signIn("Lagos", "owner");
    vi.mocked(profilesApi.getProfile).mockImplementation(async (id) =>
      id === "w1"
        ? ({ id, full_name: "Bola Ade", phone_number: "0802 000 1111" } as never)
        : ({ id, full_name: "Ada Obi", state: "Lagos" } as never),
    );
    vi.mocked(booksApi.getBook).mockResolvedValue(
      auction({
        status: "sold",
        auction_is_live: false,
        winner_id: "w1",
        winning_bid: 3000,
        highest_bid: 3000,
        bid_count: 2,
      }),
    );
    renderWithQuery(<BookDetail />);
    expect(await screen.findByText("Won by Bola Ade")).toBeTruthy();
    const link = screen.getByRole("link", { name: "Message the winner on WhatsApp" });
    expect(link.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/2348020001111\?text=/);
    expect(decodeURIComponent(link.getAttribute("href")!)).toContain('you won my auction for "Things Fall Apart"');
  });

  it("winner of a sold auction is told they won", async () => {
    signIn("Lagos", "w1");
    vi.mocked(booksApi.getBook).mockResolvedValue(
      auction({ status: "sold", auction_is_live: false, winner_id: "w1", winning_bid: 3000, bid_count: 1 }),
    );
    renderWithQuery(<BookDetail />);
    expect(await screen.findByText("You won this auction")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Message the winner on WhatsApp" })).toBeNull();
  });

  it("other readers don't see the auction result box", async () => {
    signIn("Lagos", "u9");
    vi.mocked(booksApi.getBook).mockResolvedValue(
      auction({ status: "sold", auction_is_live: false, winner_id: "w1", winning_bid: 3000, bid_count: 1 }),
    );
    renderWithQuery(<BookDetail />);
    expect(await screen.findByText("Sold", { selector: "p" })).toBeTruthy();
    expect(screen.queryByText("You won this auction")).toBeNull();
    expect(screen.queryByText(/Won by/)).toBeNull();
  });

  it("signed out: Request swap sends to sign in", async () => {
    pathname = "/books/b1";
    vi.mocked(booksApi.getBook).mockResolvedValue(book());
    renderWithQuery(<BookDetail />);
    expect((await screen.findByRole("link", { name: "Request swap" })).getAttribute("href")).toBe(
      "/login?next=%2Fbooks%2Fb1",
    );
    expect(exchangesApi.requestSwap).not.toHaveBeenCalled();
  });

  it("signed in: links to the owner's WhatsApp with the book in the message", async () => {
    signIn();
    vi.mocked(profilesApi.getProfile).mockImplementation(async (id) =>
      id === "owner" ? ({ id, phone_number: "0801 234 5678" } as never) : ({ id, state: "Lagos" } as never),
    );
    vi.mocked(booksApi.getBook).mockResolvedValue(book());
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([]);
    vi.mocked(exchangesApi.getMyPendingRequest).mockResolvedValue(null);
    renderWithQuery(<BookDetail />);
    const link = await screen.findByRole("link", { name: "Chat with owner on WhatsApp" });
    expect(link.getAttribute("href")).toBe(
      `https://wa.me/2348012345678?text=${encodeURIComponent('Hi, I\'m interested in your book "Things Fall Apart" on Bookshr.')}`,
    );
  });

  it("signed out: the WhatsApp link sends to sign in", async () => {
    pathname = "/books/b1";
    vi.mocked(booksApi.getBook).mockResolvedValue(book());
    renderWithQuery(<BookDetail />);
    expect((await screen.findByRole("link", { name: "Sign in to chat on WhatsApp" })).getAttribute("href")).toBe(
      "/login?next=%2Fbooks%2Fb1",
    );
    expect(profilesApi.getProfile).not.toHaveBeenCalled();
  });

  it("signed in: requests a swap offering one of my available swap books", async () => {
    signIn();
    vi.mocked(booksApi.getBook).mockResolvedValue(book());
    vi.mocked(exchangesApi.getMyPendingRequest).mockResolvedValue(null);
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([
      book({ id: "mine1", owner_id: "u1", title: "My swap book" }),
      book({ id: "mine2", owner_id: "u1", title: "My auction", listing_type: "auction" }),
    ]);
    vi.mocked(exchangesApi.requestSwap).mockResolvedValue();
    renderWithQuery(<BookDetail />);
    const select = await screen.findByLabelText(/Book you'll offer/);
    expect(screen.queryByRole("option", { name: "My auction" })).toBeNull();
    fireEvent.change(select, { target: { value: "mine1" } });
    fireEvent.change(screen.getByLabelText(/Days/), { target: { value: "7" } });
    fireEvent.click(screen.getByRole("button", { name: "Request swap" }));
    await waitFor(() =>
      expect(vi.mocked(exchangesApi.requestSwap).mock.calls[0][0]).toEqual({
        requestedBookId: "b1",
        ownerId: "owner",
        offeredBookId: "mine1",
        periodDays: 7,
        message: "",
      }),
    );
  });

  it("signed in with a pending request: can cancel it", async () => {
    signIn();
    vi.mocked(booksApi.getBook).mockResolvedValue(book());
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([]);
    vi.mocked(exchangesApi.getMyPendingRequest).mockResolvedValue({
      id: "ex1",
      period_days: 14,
      offered_book_id: "mine1",
    });
    vi.mocked(exchangesApi.cancelSwap).mockResolvedValue();
    renderWithQuery(<BookDetail />);
    fireEvent.click(await screen.findByRole("button", { name: "Cancel request" }));
    await waitFor(() => expect(vi.mocked(exchangesApi.cancelSwap).mock.calls[0][0]).toBe("ex1"));
  });

  it("signed in with nothing to offer: prompts to list a book", async () => {
    signIn();
    vi.mocked(booksApi.getBook).mockResolvedValue(book());
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([]);
    vi.mocked(exchangesApi.getMyPendingRequest).mockResolvedValue(null);
    renderWithQuery(<BookDetail />);
    expect(await screen.findByText(/List a book for swapping first/)).toBeTruthy();
  });
});

describe("Profile page", () => {
  it("lists my books", async () => {
    signIn();
    vi.mocked(booksApi.getMyBooks).mockResolvedValue([book({ owner_id: "u1", status: "withdrawn" })]);
    renderWithQuery(<ProfileView />);
    expect(await screen.findByRole("heading", { name: "Things Fall Apart" })).toBeTruthy();
    expect(screen.getByText("Withdrawn")).toBeTruthy();
  });
});
