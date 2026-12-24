import { describe, expect, test } from "vitest";
import { getPeriod, getPeriodDays, isDayKey, isStartDay, toDayKey } from "@/lib/period";

const date = (key: string) => new Date(`${key}T00:00:00`);

const periodKeys = (today: Date, startDay: number, offset?: number) => {
  const { start, end } = getPeriod(today, startDay, offset);
  return [toDayKey(start), toDayKey(end)];
};

describe("getPeriod", () => {
  test.each([
    ["the day before the start day", "2026-06-09", ["2026-05-10", "2026-06-09"]],
    ["the start day", "2026-06-10", ["2026-06-10", "2026-07-09"]],
    ["the day after the start day", "2026-06-11", ["2026-06-10", "2026-07-09"]],
    ["December, crossing into the new year", "2026-12-24", ["2026-12-10", "2027-01-09"]],
    ["January, started in the previous year", "2027-01-05", ["2026-12-10", "2027-01-09"]],
  ])("finds the period for %s", (_, today, expected) => {
    expect(periodKeys(date(today), 10)).toEqual(expected);
  });

  test.each([
    ["a regular February", "2026-02-15", ["2026-02-01", "2026-02-28"]],
    ["a leap February", "2028-02-15", ["2028-02-01", "2028-02-29"]],
    ["December", "2026-12-31", ["2026-12-01", "2026-12-31"]],
  ])("covers the full calendar month when it starts on day 1: %s", (_, today, expected) => {
    expect(periodKeys(date(today), 1)).toEqual(expected);
  });

  test.each([
    ["the last day before the start", "2026-02-27", ["2026-01-28", "2026-02-27"]],
    ["the start day in February", "2026-02-28", ["2026-02-28", "2026-03-27"]],
    ["February 29", "2028-02-29", ["2028-02-28", "2028-03-27"]],
  ])("handles start day 28: %s", (_, today, expected) => {
    expect(periodKeys(date(today), 28)).toEqual(expected);
  });

  test("ignores the time of day", () => {
    expect(periodKeys(new Date(2026, 5, 9, 23, 59), 10)).toEqual(["2026-05-10", "2026-06-09"]);
    expect(periodKeys(new Date(2026, 5, 10, 0, 0), 10)).toEqual(["2026-06-10", "2026-07-09"]);
  });

  test.each([
    [-1, ["2026-11-10", "2026-12-09"]],
    [1, ["2027-01-10", "2027-02-09"]],
    [-12, ["2025-12-10", "2026-01-09"]],
    [12, ["2027-12-10", "2028-01-09"]],
  ])("moves by %i periods", (offset, expected) => {
    expect(periodKeys(date("2026-12-24"), 10, offset)).toEqual(expected);
  });

  test("does not skip February when moving from January 31", () => {
    expect(periodKeys(date("2026-01-31"), 28, 1)).toEqual(["2026-02-28", "2026-03-27"]);
  });

  test.each([1, 10, 28])("leaves no gaps between periods for start day %i", (startDay) => {
    for (let offset = -24; offset < 24; offset++) {
      const dayAfterEnd = getPeriod(date("2026-12-24"), startDay, offset).end;
      dayAfterEnd.setDate(dayAfterEnd.getDate() + 1);

      expect(dayAfterEnd).toEqual(getPeriod(date("2026-12-24"), startDay, offset + 1).start);
    }
  });
});

describe("getPeriodDays", () => {
  test.each([
    ["31 days", "2026-12-24", 31, "2026-12-10", "2027-01-09"],
    ["a regular February", "2026-02-15", 28, "2026-02-10", "2026-03-09"],
    ["a leap February", "2028-02-15", 29, "2028-02-10", "2028-03-09"],
    ["the switch to summer time", "2026-03-20", 31, "2026-03-10", "2026-04-09"],
    ["the switch to winter time", "2026-10-20", 31, "2026-10-10", "2026-11-09"],
  ])("lists every day once: %s", (_, today, count, first, last) => {
    const keys = getPeriodDays(getPeriod(date(today), 10)).map(toDayKey);

    expect(keys).toHaveLength(count);
    expect(new Set(keys).size).toBe(count);
    expect(keys[0]).toBe(first);
    expect(keys.at(-1)).toBe(last);
  });
});

describe("toDayKey", () => {
  test("pads the month and day", () => {
    expect(toDayKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  test("uses the local date, not UTC", () => {
    const midnight = new Date(2026, 11, 24);

    expect(midnight.toISOString().slice(0, 10)).toBe("2026-12-23");
    expect(toDayKey(midnight)).toBe("2026-12-24");
  });
});

describe("isDayKey", () => {
  test.each(["2026-12-24", "2028-02-29"])("accepts %s", (value) => {
    expect(isDayKey(value)).toBe(true);
  });

  test.each(["", "abc", "2026-2-3", "2026-13-01", "2026-02-29", "2026-12-24T10:00:00"])("rejects %j", (value) => {
    expect(isDayKey(value)).toBe(false);
  });
});

describe("isStartDay", () => {
  test.each([1, 10, 28])("accepts %i", (value) => {
    expect(isStartDay(value)).toBe(true);
  });

  test.each([0, 29, 1.5, NaN, "10", null, undefined])("rejects %j", (value) => {
    expect(isStartDay(value)).toBe(false);
  });
});
