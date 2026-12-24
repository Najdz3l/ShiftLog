import { describe, expect, test } from "vitest";
import {
  formatHours,
  formatHoursInput,
  formatLongDate,
  formatShortDate,
  formatShortDateWithYear,
  formatWeekday,
} from "@/lib/format";
import { parseHours } from "@/lib/hours";

const thursday = new Date(2026, 11, 24);
const newYear = new Date(2027, 0, 9);

describe("formatHours", () => {
  test.each([
    [0, "0h", "0h"],
    [480, "8h", "8h"],
    [450, "7.5h", "7,5h"],
    [500, "8.33h", "8,33h"],
  ])("formats %i minutes", (minutes, en, pl) => {
    expect(formatHours(minutes, "en")).toBe(en);
    expect(formatHours(minutes, "pl")).toBe(pl);
  });
});

describe("formatHoursInput", () => {
  test.each([
    [8, "8", "8"],
    [7.5, "7.5", "7,5"],
  ])("formats %d for the input", (hours, en, pl) => {
    expect(formatHoursInput(hours, "en")).toBe(en);
    expect(formatHoursInput(hours, "pl")).toBe(pl);
  });

  test.each(["en", "pl"] as const)("can be parsed back in %s", (lang) => {
    expect(parseHours(formatHoursInput(7.5, lang))).toEqual({ ok: true, minutes: 450 });
  });
});

describe("dates", () => {
  test("formats a short date", () => {
    expect(formatShortDate(thursday, "en")).toBe("24 Dec");
    expect(formatShortDate(thursday, "pl")).toBe("24.12");
    expect(formatShortDate(newYear, "pl")).toBe("9.01");
  });

  test("formats a short date with the year", () => {
    expect(formatShortDateWithYear(newYear, "en")).toBe("9 Jan 2027");
    expect(formatShortDateWithYear(newYear, "pl")).toBe("9.01.2027");
  });

  test("formats a long date", () => {
    expect(formatLongDate(thursday, "en")).toBe("Thursday 24 December");
    expect(formatLongDate(thursday, "pl")).toBe("czwartek, 24 grudnia");
  });

  test("formats a weekday without a dot", () => {
    expect(formatWeekday(thursday, "en")).toBe("Thu");
    expect(formatWeekday(thursday, "pl")).toBe("czw");
  });
});
