import { describe, expect, it } from "vitest";
import { formatNaira, initials, timeLeft } from "@/lib/format";

describe("format helpers", () => {
  const now = new Date("2026-12-01T12:00:00Z").getTime();
  const inMinutes = (m: number) => new Date(now + m * 60_000).toISOString();

  it("formats time left", () => {
    expect(timeLeft(inMinutes(40), now)).toBe("40m");
    expect(timeLeft(inMinutes(5 * 60 + 2), now)).toBe("5h 02m");
    expect(timeLeft(inMinutes(2 * 1440 + 6 * 60 + 30), now)).toBe("2d 6h");
    expect(timeLeft(inMinutes(-1), now)).toBe("Ended");
  });

  it("formats naira without decimals", () => {
    expect(formatNaira(18500)).toMatch(/₦\s?18,500$/);
  });

  it("builds up to two initials", () => {
    expect(initials("Ada Obi")).toBe("AO");
    expect(initials("  lagos readers circle ")).toBe("LR");
  });
});
