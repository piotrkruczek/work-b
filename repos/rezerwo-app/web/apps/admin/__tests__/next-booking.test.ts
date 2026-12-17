import { describe, expect, it } from "vitest";
import type { Booking } from "@rezerwo/api-client";
import { nextBooking } from "../components/next-booking";

const now = new Date("2026-12-17T12:00:00Z");

function booking(id: string, startsAt: string, endsAt: string, overrides: Partial<Booking> = {}): Booking {
  return { id, roomId: "1", roomName: "Wisła", office: "Warszawa", startsAt, endsAt, title: id, attendees: 2, status: "confirmed", ...overrides };
}

describe("nextBooking", () => {
  it("returns the confirmed booking with the earliest start regardless of input order", () => {
    const later = booking("later", "2026-12-19T09:00:00Z", "2026-12-19T10:00:00Z");
    const soonest = booking("soonest", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z");
    const middle = booking("middle", "2026-12-18T11:00:00Z", "2026-12-18T12:00:00Z");
    expect(nextBooking("1", [later, soonest, middle], now)).toBe(soonest);
  });

  it("treats a meeting in progress as the next booking", () => {
    const ongoing = booking("ongoing", "2026-12-17T11:30:00Z", "2026-12-17T12:30:00Z");
    const upcoming = booking("upcoming", "2026-12-17T13:00:00Z", "2026-12-17T14:00:00Z");
    expect(nextBooking("1", [upcoming, ongoing], now)).toBe(ongoing);
  });

  it("skips a booking that ends exactly now and keeps one that starts exactly now", () => {
    const ended = booking("ended", "2026-12-17T11:00:00Z", "2026-12-17T12:00:00Z");
    const starting = booking("starting", "2026-12-17T12:00:00Z", "2026-12-17T13:00:00Z");
    expect(nextBooking("1", [ended, starting], now)).toBe(starting);
    expect(nextBooking("1", [ended], now)).toBeUndefined();
  });

  it("ignores cancelled bookings", () => {
    const cancelled = booking("cancelled", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", { status: "cancelled" });
    const confirmed = booking("confirmed", "2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z");
    expect(nextBooking("1", [cancelled, confirmed], now)).toBe(confirmed);
  });

  it("returns undefined when the room only has past or cancelled bookings", () => {
    const past = booking("past", "2026-12-16T09:00:00Z", "2026-12-16T10:00:00Z");
    const cancelled = booking("cancelled", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", { status: "cancelled" });
    expect(nextBooking("1", [past, cancelled], now)).toBeUndefined();
    expect(nextBooking("1", [], now)).toBeUndefined();
  });

  it("matches rooms by id, not by name, and tolerates trimmed records from other offices", () => {
    const otherRoomSameName = booking("other", "2026-12-17T13:00:00Z", "2026-12-17T14:00:00Z", { roomId: "11" });
    const trimmed = booking("trimmed", "2026-12-17T12:30:00Z", "2026-12-17T13:00:00Z", { roomId: "7", roomName: "Tejo", office: "Lizbona", title: "", attendees: 0 });
    const own = booking("own", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z");
    expect(nextBooking("1", [otherRoomSameName, trimmed, own], now)).toBe(own);
    expect(nextBooking("7", [otherRoomSameName, trimmed, own], now)).toBe(trimmed);
  });

  it("compares instants, not strings", () => {
    const offsetEarlier = booking("offset", "2026-12-18T10:00:00+02:00", "2026-12-18T11:00:00+02:00");
    const utcLater = booking("utc", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z");
    expect(nextBooking("1", [utcLater, offsetEarlier], now)).toBe(offsetEarlier);
  });
});
