import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { toast } from "sonner";
import * as notificationsApi from "@/features/notifications/api";
import type { AppNotification, NotificationType } from "@/features/notifications/api";
import { NotificationBell } from "@/features/notifications/notification-bell";
import { renderWithQuery } from "../test-utils";

vi.mock("@/features/notifications/api");
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

const notification = (over: Partial<AppNotification>): AppNotification => ({
  id: "n1",
  type: "exchange_requested",
  read_at: null,
  created_at: new Date().toISOString(),
  actor: { full_name: "Bola Ade" },
  exchange: { requested: { id: "b1", title: "Things Fall Apart" }, offered: { title: "Purple Hibiscus" } },
  book: null,
  ...over,
});

const openPanel = async () => {
  fireEvent.click(await screen.findByRole("button", { name: /Notifications/ }));
  return screen.getByRole("dialog", { name: "Notifications" });
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(notificationsApi.getUnreadCount).mockResolvedValue(0);
  vi.mocked(notificationsApi.getNotifications).mockResolvedValue([]);
  vi.mocked(notificationsApi.subscribeToNotifications).mockReturnValue(() => {});
});

describe("Notification bell", () => {
  it("shows the unread count and lists requests, acceptances and rejections", async () => {
    vi.mocked(notificationsApi.getUnreadCount).mockResolvedValue(2);
    vi.mocked(notificationsApi.getNotifications).mockResolvedValue([
      notification({}),
      notification({ id: "n2", type: "exchange_accepted", actor: { full_name: "Ada Obi" } }),
      notification({
        id: "n3",
        type: "exchange_declined",
        read_at: "2026-12-01T10:00:00Z",
        actor: null,
        exchange: { requested: { id: "b2", title: "Arrow of God" }, offered: { title: "Efuru" } },
      }),
    ]);
    renderWithQuery(<NotificationBell userId="u1" />);

    const bell = await screen.findByRole("button", { name: "Notifications, 2 unread" });
    expect(bell.textContent).toBe("2");
    expect(notificationsApi.getNotifications).not.toHaveBeenCalled(); // only fetched when opened

    const panel = await openPanel();
    const [requested, accepted, declined] = await within(panel).findAllByRole("link");
    expect(requested.textContent).toContain("Bola Ade wants to swap Purple Hibiscus for Things Fall Apart");
    expect(requested.getAttribute("href")).toBe("/books/b1");
    expect(within(requested).getByText("Unread")).toBeTruthy();
    expect(accepted.textContent).toContain("Ada Obi accepted your swap request for Things Fall Apart");
    expect(declined.textContent).toContain("The owner rejected your swap request for Arrow of God");
    expect(declined.getAttribute("href")).toBe("/books/b2");
    expect(within(declined).queryByText("Unread")).toBeNull();
    expect(notificationsApi.getNotifications).toHaveBeenCalledWith("u1");
  });

  it("lists bids and auction results, linking to the book", async () => {
    const book = { id: "b9", title: "Half of a Yellow Sun" };
    vi.mocked(notificationsApi.getNotifications).mockResolvedValue([
      notification({ id: "n1", type: "bid_placed", exchange: null, book }),
      notification({ id: "n2", type: "auction_won", exchange: null, book, actor: { full_name: "Ada Obi" } }),
      notification({ id: "n3", type: "auction_sold", exchange: null, book }),
    ]);
    renderWithQuery(<NotificationBell userId="u1" />);

    const panel = await openPanel();
    const [bid, won, sold] = await within(panel).findAllByRole("link");
    expect(bid.textContent).toContain("Bola Ade placed a bid on Half of a Yellow Sun");
    expect(won.textContent).toContain("You won the auction for Half of a Yellow Sun");
    expect(sold.textContent).toContain("Bola Ade won your auction for Half of a Yellow Sun");
    for (const link of [bid, won, sold]) expect(link.getAttribute("href")).toBe("/books/b9");
  });

  it("opening an unread notification marks it read and closes the panel", async () => {
    vi.mocked(notificationsApi.getUnreadCount).mockResolvedValue(1);
    vi.mocked(notificationsApi.getNotifications).mockResolvedValue([notification({})]);
    vi.mocked(notificationsApi.markNotificationRead).mockResolvedValue();
    renderWithQuery(<NotificationBell userId="u1" />);

    const panel = await openPanel();
    fireEvent.click(await within(panel).findByRole("link"));
    await waitFor(() => expect(vi.mocked(notificationsApi.markNotificationRead).mock.calls[0][0]).toBe("n1"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("does not mark an already-read notification again", async () => {
    vi.mocked(notificationsApi.getNotifications).mockResolvedValue([notification({ read_at: "2026-12-01T10:00:00Z" })]);
    renderWithQuery(<NotificationBell userId="u1" />);

    const panel = await openPanel();
    expect(within(panel).queryByRole("button", { name: "Mark all as read" })).toBeNull();
    fireEvent.click(await within(panel).findByRole("link"));
    expect(notificationsApi.markNotificationRead).not.toHaveBeenCalled();
  });

  it("marks everything read and clears the badge", async () => {
    vi.mocked(notificationsApi.getUnreadCount).mockResolvedValueOnce(2).mockResolvedValue(0);
    vi.mocked(notificationsApi.getNotifications).mockResolvedValue([notification({}), notification({ id: "n2" })]);
    vi.mocked(notificationsApi.markAllNotificationsRead).mockResolvedValue();
    renderWithQuery(<NotificationBell userId="u1" />);

    await screen.findByRole("button", { name: "Notifications, 2 unread" });
    const panel = await openPanel();
    fireEvent.click(await within(panel).findByRole("button", { name: "Mark all as read" }));
    await waitFor(() => expect(notificationsApi.markAllNotificationsRead).toHaveBeenCalledWith("u1"));
    expect(await screen.findByRole("button", { name: "Notifications" })).toBeTruthy();
  });

  it("toasts when marking read fails", async () => {
    vi.mocked(notificationsApi.getUnreadCount).mockResolvedValue(1);
    vi.mocked(notificationsApi.getNotifications).mockResolvedValue([notification({})]);
    vi.mocked(notificationsApi.markAllNotificationsRead).mockRejectedValue(new Error("Network error"));
    renderWithQuery(<NotificationBell userId="u1" />);

    const panel = await openPanel();
    fireEvent.click(await within(panel).findByRole("button", { name: "Mark all as read" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Network error"));
  });

  it("shows an empty state", async () => {
    renderWithQuery(<NotificationBell userId="u1" />);
    const panel = await openPanel();
    expect(await within(panel).findByText("No notifications yet")).toBeTruthy();
  });

  it("shows an error with a retry", async () => {
    vi.mocked(notificationsApi.getNotifications).mockRejectedValueOnce(new Error("boom")).mockResolvedValue([]);
    renderWithQuery(<NotificationBell userId="u1" />);
    const panel = await openPanel();
    fireEvent.click(await within(panel).findByRole("button", { name: "Try again" }));
    expect(await within(panel).findByText("No notifications yet")).toBeTruthy();
  });

  it("closes on Escape", async () => {
    renderWithQuery(<NotificationBell userId="u1" />);
    await screen.findByRole("button", { name: "Notifications" });
    await openPanel();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("updates live when a new notification arrives and unsubscribes on unmount", async () => {
    let push: (type: NotificationType) => void = () => {};
    const unsubscribe = vi.fn();
    vi.mocked(notificationsApi.subscribeToNotifications).mockImplementation((_, onInsert) => {
      push = onInsert;
      return unsubscribe;
    });
    vi.mocked(notificationsApi.getUnreadCount).mockResolvedValueOnce(0).mockResolvedValue(1);
    const { unmount } = renderWithQuery(<NotificationBell userId="u1" />);

    await screen.findByRole("button", { name: "Notifications" });
    expect(notificationsApi.subscribeToNotifications).toHaveBeenCalledWith("u1", expect.any(Function));
    act(() => push("exchange_accepted"));
    expect(toast.info).toHaveBeenCalledWith("Your swap request was accepted");
    expect(await screen.findByRole("button", { name: "Notifications, 1 unread" })).toBeTruthy();

    unmount();
    expect(unsubscribe).toHaveBeenCalled();
  });
});
