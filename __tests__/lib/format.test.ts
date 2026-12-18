import { describe, expect, it } from "vitest";
import { formatNaira, initials, timeAgo, timeLeft, whatsappUrl } from "@/lib/format";

describe("format helpers", () => {
  const now = new Date("2026-12-01T12:00:00Z").getTime();
  const inMinutes = (m: number) => new Date(now + m * 60_000).toISOString();

  it("formats time left", () => {
    expect(timeLeft(inMinutes(40), now)).toBe("40m");
    expect(timeLeft(inMinutes(5 * 60 + 2), now)).toBe("5h 02m");
    expect(timeLeft(inMinutes(2 * 1440 + 6 * 60 + 30), now)).toBe("2d 6h");
    expect(timeLeft(inMinutes(-1), now)).toBe("Ended");
  });

  it("formats how long ago something happened", () => {
    expect(timeAgo(inMinutes(0), now)).toBe("Just now");
    expect(timeAgo(inMinutes(-5), now)).toBe("5m ago");
    expect(timeAgo(inMinutes(-3 * 60 - 10), now)).toBe("3h ago");
    expect(timeAgo(inMinutes(-2 * 1440), now)).toBe("2d ago");
    expect(timeAgo(inMinutes(-10 * 1440), now)).toBe("21 Nov 2026");
  });

  it("formats naira without decimals", () => {
    expect(formatNaira(18500)).toMatch(/₦\s?18,500$/);
  });

  it("builds up to two initials", () => {
    expect(initials("Ada Obi")).toBe("AO");
    expect(initials("  lagos readers circle ")).toBe("LR");
  });

  it("builds WhatsApp links with the Nigerian country code", () => {
    expect(whatsappUrl("0801 234 5678")).toBe("https://wa.me/2348012345678");
    expect(whatsappUrl("+234 801-234-5678", "Hi & bye")).toBe("https://wa.me/2348012345678?text=Hi%20%26%20bye");
    expect(whatsappUrl(" ")).toBeNull();
  });
});
