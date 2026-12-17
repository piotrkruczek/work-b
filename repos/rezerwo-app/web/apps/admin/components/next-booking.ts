import type { Booking } from "@rezerwo/api-client";

type BookingSlot = Pick<Booking, "roomId" | "startsAt" | "endsAt" | "status">;

/**
 * The room's next booking: the confirmed booking with the earliest start that has not ended yet.
 * A meeting in progress still counts; one that ends exactly at `now` does not.
 */
export function nextBooking<T extends BookingSlot>(roomId: string, bookings: readonly T[], now: Date): T | undefined {
  let next: T | undefined;
  for (const booking of bookings) {
    if (booking.roomId !== roomId || booking.status !== "confirmed") continue;
    if (Date.parse(booking.endsAt) <= now.getTime()) continue;
    if (!next || Date.parse(booking.startsAt) < Date.parse(next.startsAt)) next = booking;
  }
  return next;
}
