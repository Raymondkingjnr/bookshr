import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { toast } from "sonner";
import * as authApi from "@/features/auth/api";
import * as booksApi from "@/features/books/api";
import * as clubsApi from "@/features/clubs/api";
import * as notificationsApi from "@/features/notifications/api";
import * as profilesApi from "@/features/profiles/api";
import type { BookListing } from "@/features/books/api";
import type { ClubOverview } from "@/features/clubs/api";
import { Hero } from "@/app/(main)/_home/hero";
import { AuctionsSection, ClubsSection, SwapsSection } from "@/app/(main)/_home/sections";
import { SiteHeader } from "@/components/layout/site-header";
import { ShelfBanner } from "@/app/(main)/_home/shelf-banner";
import { renderWithQuery } from "../test-utils";

vi.mock("@/features/auth/api");
vi.mock("@/features/books/api");
vi.mock("@/features/clubs/api");
vi.mock("@/features/notifications/api");
vi.mock("@/features/profiles/api");
const router = { replace: vi.fn(), refresh: vi.fn() };
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => router }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
// eslint-disable-next-line @next/next/no-img-element
vi.mock("next/image", () => ({ default: ({ alt }: { alt: string }) => <img alt={alt} /> }));

const book = (over: Partial<BookListing>): BookListing =>
  ({
    id: "b1",
    title: "Things Fall Apart",
    author: "Chinua Achebe",
    cover_url: null,
    listing_type: "exchange",
    status: "available",
    exchange_period_days: 14,
    owner_state: null,
    highest_bid: null,
    start_bid: null,
    auction_ends_at: null,
    ...over,
  }) as BookListing;

const signIn = (state: string | null = "Lagos") => {
  vi.mocked(authApi.getCurrentUser).mockResolvedValue({ id: "u1", email: "ada@x.com" } as never);
  vi.mocked(profilesApi.getProfile).mockResolvedValue({
    id: "u1",
    full_name: "Ada Obi",
    state,
    avatar_url: null,
  } as never);
};
const signOut = () => vi.mocked(authApi.getCurrentUser).mockResolvedValue(null);

beforeEach(() => {
  vi.clearAllMocks();
  signOut();
  vi.mocked(notificationsApi.getUnreadCount).mockResolvedValue(0);
  vi.mocked(notificationsApi.subscribeToNotifications).mockReturnValue(() => {});
});

describe("Auctions section", () => {
  it("shows live auctions with countdown and current price", async () => {
    vi.mocked(booksApi.getEndingAuctions).mockResolvedValue([
      book({
        listing_type: "auction",
        title: "The Famished Road",
        highest_bid: 6200,
        start_bid: 3000,
        auction_ends_at: new Date(Date.now() + 3 * 3600_000).toISOString(),
      }),
    ]);
    renderWithQuery(<AuctionsSection />);
    const card = await screen.findByRole("link", { name: /The Famished Road/ });
    expect(within(card).getByText("Auction")).toBeTruthy();
    expect(within(card).getByText(/Ends in 2h|Ends in 3h/)).toBeTruthy();
    expect(within(card).getByText(/6,200/)).toBeTruthy();
    expect(card.getAttribute("href")).toBe("/books/b1");
  });

  it("shows an empty state when there are none", async () => {
    vi.mocked(booksApi.getEndingAuctions).mockResolvedValue([]);
    renderWithQuery(<AuctionsSection />);
    expect(await screen.findByText("No live auctions right now")).toBeTruthy();
  });

  it("shows an error state that retries", async () => {
    vi.mocked(booksApi.getEndingAuctions).mockRejectedValueOnce(new Error("down")).mockResolvedValueOnce([]);
    renderWithQuery(<AuctionsSection />);
    fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect(await screen.findByText("No live auctions right now")).toBeTruthy();
    expect(booksApi.getEndingAuctions).toHaveBeenCalledTimes(2);
  });
});

describe("Swaps section", () => {
  it("signed out: lists all states and hides owner location", async () => {
    vi.mocked(booksApi.getSwapListings).mockResolvedValue([book({})]);
    renderWithQuery(<SwapsSection />);
    expect(await screen.findByText("Sign in to see location")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Available to swap" })).toBeTruthy();
    expect(booksApi.getSwapListings).toHaveBeenCalledWith({ state: undefined });
  });

  it("signed in: filters to the reader's state", async () => {
    signIn("Lagos");
    vi.mocked(booksApi.getSwapListings).mockResolvedValue([book({ owner_state: "Lagos", status: "on_exchange" })]);
    renderWithQuery(<SwapsSection />);
    expect(await screen.findByText("On exchange")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Available to swap near you" })).toBeTruthy();
    expect(booksApi.getSwapListings).toHaveBeenCalledTimes(1);
    expect(booksApi.getSwapListings).toHaveBeenCalledWith({ state: "Lagos" });
  });

  it("empty state's List a book sends signed-out visitors to sign in", async () => {
    vi.mocked(booksApi.getSwapListings).mockResolvedValue([]);
    renderWithQuery(<SwapsSection />);
    const link = await screen.findByRole("link", { name: "List a book" });
    await waitFor(() => expect(link.getAttribute("href")).toBe("/login?next=%2F"));
  });
});

describe("Clubs section", () => {
  it("shows fee, free and full clubs", async () => {
    const club = (over: Partial<ClubOverview>) =>
      ({
        id: "c",
        name: "Club",
        state: "Lagos",
        meeting_location: null,
        description: null,
        membership_fee: 0,
        membership_limit: null,
        member_count: 3,
        is_full: false,
        ...over,
      }) as ClubOverview;
    vi.mocked(clubsApi.getClubs).mockResolvedValue([
      club({ id: "c1", name: "Lagos Readers Circle", membership_fee: 5000, membership_limit: 20, member_count: 12 }),
      club({ id: "c2", name: "Lekki Lit Collective", member_count: 34 }),
      club({ id: "c3", name: "Surulere Sunday Readers", membership_limit: 20, member_count: 20, is_full: true }),
    ]);
    renderWithQuery(<ClubsSection />);
    expect(await screen.findByText(/5,000 to join/)).toBeTruthy();
    expect(screen.getByText("12 / 20 members")).toBeTruthy();
    expect(screen.getByText("Free")).toBeTruthy();
    expect(screen.getByText("34 members")).toBeTruthy();
    expect(screen.getByText("Full")).toBeTruthy();
  });
});

describe("Header and hero", () => {
  it("signed out: List a book goes to sign in and a Sign in link shows", async () => {
    renderWithQuery(<SiteHeader />);
    expect(await screen.findByRole("link", { name: "Sign in" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /List a book/ }).getAttribute("href")).toBe("/login?next=%2F");
    expect(screen.queryByRole("button", { name: /Notifications/ })).toBeNull();
    expect(notificationsApi.getUnreadCount).not.toHaveBeenCalled();
  });

  it("signed in: List a book opens the form and the initials open a Profile / Log out menu", async () => {
    signIn();
    renderWithQuery(<SiteHeader />);
    const avatar = await screen.findByRole("button", { name: "Account menu" });
    expect(avatar.textContent).toBe("AO");
    expect(screen.getByRole("button", { name: "Notifications" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /List a book/ }).getAttribute("href")).toBe("/books/new");
    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.click(avatar);
    expect(screen.getByRole("menuitem", { name: "Profile" }).getAttribute("href")).toBe("/profile");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("signed in: Log out signs out and goes home", async () => {
    signIn();
    vi.mocked(authApi.signOut).mockImplementation(async () => void signOut());
    renderWithQuery(<SiteHeader />);
    fireEvent.click(await screen.findByRole("button", { name: "Account menu" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Log out" }));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/"));
    expect(authApi.signOut).toHaveBeenCalled();
    expect(await screen.findByRole("link", { name: "Sign in" })).toBeTruthy();
  });

  it("signed in: a failed log out shows an error and stays signed in", async () => {
    signIn();
    vi.mocked(authApi.signOut).mockRejectedValue(new Error("Network error"));
    renderWithQuery(<SiteHeader />);
    fireEvent.click(await screen.findByRole("button", { name: "Account menu" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Log out" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Network error"));
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("hero shows the headline and sends signed-out visitors to sign in to list", async () => {
    vi.mocked(booksApi.getAvailableBookCount).mockResolvedValue(0);
    renderWithQuery(<Hero />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("A place to discover your next great read.");
    expect(screen.getByRole("link", { name: "Explore books" }).getAttribute("href")).toBe("/books");
    await waitFor(() =>
      expect(screen.getByRole("link", { name: "List your book" }).getAttribute("href")).toBe("/login?next=%2F"),
    );
  });

  it("hero shows the real count of books in the reader's state", async () => {
    signIn("Lagos");
    vi.mocked(booksApi.getAvailableBookCount).mockResolvedValue(1240);
    renderWithQuery(<Hero />);
    expect(await screen.findByText("1,240 books are ready to swap or bid on in Lagos right now.")).toBeTruthy();
    expect(booksApi.getAvailableBookCount).toHaveBeenCalledWith("Lagos");
  });

  it("hero makes no count claim when there are no books", async () => {
    vi.mocked(booksApi.getAvailableBookCount).mockResolvedValue(0);
    renderWithQuery(<Hero />);
    await waitFor(() => expect(booksApi.getAvailableBookCount).toHaveBeenCalled());
    expect(screen.getByText("Readers in all 36 states and the FCT can list, swap and bid on books.")).toBeTruthy();
  });
});

describe("Shelf banner", () => {
  it("shows the shelf invitation", () => {
    renderWithQuery(<ShelfBanner />);
    expect(
      screen.getByRole("heading", { name: "Your next favourite book might be on someone else's shelf." }),
    ).toBeTruthy();
  });
});
