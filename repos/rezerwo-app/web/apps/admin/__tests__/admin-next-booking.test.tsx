import React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Booking, Office, Room } from "@rezerwo/api-client";

const rooms: Room[] = [
  { id: "1", name: "Wisła", office: "Warszawa", capacity: 12, equipment: ["projektor"], hourlyRateMinor: 12000, weeklyBookingCount: 0 },
  { id: "2", name: "Odra", office: "Warszawa", capacity: 8, equipment: null, hourlyRateMinor: 8000, weeklyBookingCount: 0 },
  { id: "5", name: "Pilica", office: "Warszawa", capacity: 2, equipment: null, hourlyRateMinor: 2000, weeklyBookingCount: 0 },
  { id: "7", name: "Tejo", office: "Lizbona", capacity: 10, equipment: null, hourlyRateMinor: 10000, weeklyBookingCount: 0 },
  { id: "8", name: "Douro", office: "Lizbona", capacity: 6, equipment: null, hourlyRateMinor: 6000, weeklyBookingCount: 0 },
];
const offices: Office[] = [
  { id: "1", code: "WAW", name: "Warszawa", timeZone: "Europe/Warsaw" },
  { id: "2", code: "LIS", name: "Lizbona", timeZone: "Europe/Lisbon" },
];
const bookingDefaults = { title: "Spotkanie", attendees: 2, status: "confirmed" as const };
const bookings: Booking[] = [
  { ...bookingDefaults, id: "b1", roomId: "1", roomName: "Wisła", office: "Warszawa", startsAt: "2026-12-19T11:00:00Z", endsAt: "2026-12-19T12:00:00Z" },
  { ...bookingDefaults, id: "b2", roomId: "1", roomName: "Wisła", office: "Warszawa", startsAt: "2026-12-18T09:00:00Z", endsAt: "2026-12-18T10:00:00Z" },
  { ...bookingDefaults, id: "b3", roomId: "1", roomName: "Wisła", office: "Warszawa", startsAt: "2026-12-17T08:00:00Z", endsAt: "2026-12-17T09:00:00Z", status: "cancelled" },
  { ...bookingDefaults, id: "b4", roomId: "2", roomName: "Odra", office: "Warszawa", startsAt: "2026-12-16T09:00:00Z", endsAt: "2026-12-16T10:00:00Z" },
  { ...bookingDefaults, id: "b5", roomId: "7", roomName: "Tejo", office: "Lizbona", startsAt: "2026-12-18T10:00:00Z", endsAt: "2026-12-18T11:00:00Z" },
];

const api = vi.hoisted(() => ({ getRooms: vi.fn(), getBookings: vi.fn(), getOffices: vi.fn() }));
vi.mock("@rezerwo/api-client", async (importOriginal) => ({ ...(await importOriginal<typeof import("@rezerwo/api-client")>()), ...api }));

import AdminPage from "../components/AdminPage";

function roomsTable() {
  return within(screen.getByRole("heading", { name: "Sale biura" }).closest("section") as HTMLElement).getByRole("table");
}
function nextBookingCell(roomName: string) {
  const row = within(roomsTable()).getByRole("row", { name: new RegExp(roomName) });
  return within(row).getAllByRole("cell").at(-1);
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-17T07:00:00Z"));
  api.getRooms.mockResolvedValue(rooms);
  api.getBookings.mockResolvedValue(bookings);
  api.getOffices.mockResolvedValue(offices);
});
afterEach(() => { vi.useRealTimers(); vi.clearAllMocks(); });

describe("admin rooms table: next booking", () => {
  it("adds the column last and keeps the other columns in order", async () => {
    render(<AdminPage />);
    await waitFor(() => within(roomsTable()).getByRole("row", { name: /Wisła/ }));
    expect(within(roomsTable()).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Sala", "Pojemność", "Stawka", "Wyposażenie", "Najbliższa rezerwacja"]);
  });

  it("shows the next confirmed booking in office time, or 'brak'", async () => {
    render(<AdminPage />);
    await waitFor(() => expect(nextBookingCell("Wisła")).toHaveTextContent("18 gru, 10:00–11:00"));
    expect(nextBookingCell("Odra")).toHaveTextContent(/^brak$/);
    expect(nextBookingCell("Pilica")).toHaveTextContent(/^brak$/);
  });

  it("recalculates rows in the Lisbon time zone after switching office", async () => {
    render(<AdminPage />);
    await waitFor(() => within(roomsTable()).getByRole("row", { name: /Wisła/ }));
    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(nextBookingCell("Tejo")).toHaveTextContent("18 gru, 10:00–11:00");
    expect(nextBookingCell("Douro")).toHaveTextContent(/^brak$/);
  });

  it("keeps the value from when the panel was opened", async () => {
    render(<AdminPage />);
    await waitFor(() => expect(nextBookingCell("Wisła")).toHaveTextContent("18 gru, 10:00–11:00"));
    vi.setSystemTime(new Date("2026-12-18T10:30:00Z"));
    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    fireEvent.click(screen.getByRole("button", { name: "Warszawa" }));
    expect(nextBookingCell("Wisła")).toHaveTextContent("18 gru, 10:00–11:00");
  });

  it("falls back to known office time zones when offices cannot be loaded", async () => {
    api.getOffices.mockRejectedValue(new Error("offline"));
    render(<AdminPage />);
    await waitFor(() => within(roomsTable()).getByRole("row", { name: /Wisła/ }));
    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(nextBookingCell("Tejo")).toHaveTextContent("18 gru, 10:00–11:00");
  });

  it("shows an alert and an empty table when the API fails", async () => {
    api.getRooms.mockRejectedValue(new Error("offline"));
    render(<AdminPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Nie udało się pobrać danych biura.");
    expect(within(roomsTable()).getAllByRole("columnheader")).toHaveLength(5);
    await act(async () => {});
  });
});
