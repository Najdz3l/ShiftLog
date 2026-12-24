export const MINUTES_IN_HOUR = 60;
export const MAX_HOURS = 24;
export const STEP_HOURS = 0.5;

export type HoursError = "eEmpty" | "eNaN" | "eLow" | "eHigh" | "eStep";

export type HoursResult = { ok: true; minutes: number } | { ok: false; error: HoursError };

export const isValidMinutes = (value: unknown): value is number =>
  typeof value === "number" &&
  value > 0 &&
  value <= MAX_HOURS * MINUTES_IN_HOUR &&
  value % (STEP_HOURS * MINUTES_IN_HOUR) === 0;

const DECIMAL_NUMBER = /^-?(\d+([.,]\d*)?|[.,]\d+)$/;

const toNumber = (input: string): number => {
  const text = input.trim();
  return DECIMAL_NUMBER.test(text) ? Number(text.replace(",", ".")) : NaN;
};

export const parseHours = (input: string): HoursResult => {
  if (input.trim() === "") return { ok: false, error: "eEmpty" };

  const hours = toNumber(input);
  if (Number.isNaN(hours)) return { ok: false, error: "eNaN" };
  if (hours <= 0) return { ok: false, error: "eLow" };
  if (hours > MAX_HOURS) return { ok: false, error: "eHigh" };
  if (!Number.isInteger(hours / STEP_HOURS)) return { ok: false, error: "eStep" };

  return { ok: true, minutes: hours * MINUTES_IN_HOUR };
};

export const stepHours = (input: string, direction: 1 | -1): number => {
  const hours = toNumber(input) || 0;
  return Math.min(MAX_HOURS, Math.max(0, hours + direction * STEP_HOURS));
};

export type HoursSummary = { total: number; days: number; average: number };

export const summarizeMinutes = (minutesPerDay: number[]): HoursSummary => {
  const total = minutesPerDay.reduce((sum, minutes) => sum + minutes, 0);
  const days = minutesPerDay.filter((minutes) => minutes > 0).length;

  return { total, days, average: days === 0 ? 0 : total / days };
};
