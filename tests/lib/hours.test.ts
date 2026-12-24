import { describe, expect, test } from "vitest";
import { isValidMinutes, parseHours, stepHours, summarizeMinutes } from "@/lib/hours";

describe("parseHours", () => {
  test.each([
    ["0,5", 30],
    ["0.5", 30],
    ["7.5", 450],
    ["7,5", 450],
    ["8", 480],
    ["8,0", 480],
    ["24", 1440],
    [" 8 ", 480],
    ["8,", 480],
    [",5", 30],
  ])("accepts %j", (input, minutes) => {
    expect(parseHours(input)).toEqual({ ok: true, minutes });
  });

  test.each([
    ["", "eEmpty"],
    ["   ", "eEmpty"],
    ["abc", "eNaN"],
    ["8h", "eNaN"],
    ["7,5,5", "eNaN"],
    ["7 5", "eNaN"],
    [",", "eNaN"],
    ["-", "eNaN"],
    ["1e1", "eNaN"],
    ["0x10", "eNaN"],
    ["Infinity", "eNaN"],
    ["0", "eLow"],
    ["0,0", "eLow"],
    ["-2", "eLow"],
    ["-0,25", "eLow"],
    ["24,5", "eHigh"],
    ["24,01", "eHigh"],
    ["100", "eHigh"],
    ["7,25", "eStep"],
    ["0,1", "eStep"],
  ])("rejects %j with %s", (input, error) => {
    expect(parseHours(input)).toEqual({ ok: false, error });
  });
});

describe("stepHours", () => {
  test.each([
    ["8", 1, 8.5],
    ["8", -1, 7.5],
    ["7,5", 1, 8],
    ["", 1, 0.5],
    ["abc", 1, 0.5],
  ] as const)("moves %j by half an hour (direction %i)", (input, direction, expected) => {
    expect(stepHours(input, direction)).toBe(expected);
  });

  test.each([
    ["0", -1, 0],
    ["", -1, 0],
    ["0,5", -1, 0],
    ["-5", 1, 0],
    ["24", 1, 24],
    ["23,5", 1, 24],
    ["100", -1, 24],
  ] as const)("keeps %j between 0 and 24 (direction %i)", (input, direction, expected) => {
    expect(stepHours(input, direction)).toBe(expected);
  });
});

describe("isValidMinutes", () => {
  test.each([30, 450, 1440])("accepts %j", (value) => {
    expect(isValidMinutes(value)).toBe(true);
  });

  test.each([0, -30, 45, 1470, 30.5, NaN, Infinity, "480", null, undefined])("rejects %j", (value) => {
    expect(isValidMinutes(value)).toBe(false);
  });
});

describe("summarizeMinutes", () => {
  test("averages only the days with an entry", () => {
    expect(summarizeMinutes([480, 0, 450, 0])).toEqual({ total: 930, days: 2, average: 465 });
  });

  test("returns zeros when there are no entries", () => {
    expect(summarizeMinutes([0, 0])).toEqual({ total: 0, days: 0, average: 0 });
  });
});
