import { eachDayOfInterval } from "date-fns/eachDayOfInterval";
import { format } from "date-fns/format";
import { isValid } from "date-fns/isValid";
import { parseISO } from "date-fns/parseISO";

export const MIN_START_DAY = 1;
export const MAX_START_DAY = 28;

export type Period = {
  start: Date;
  end: Date;
};

export const getPeriod = (today: Date, startDay: number, offset = 0): Period => {
  const startedLastMonth = today.getDate() < startDay;
  const year = today.getFullYear();
  const month = today.getMonth() - (startedLastMonth ? 1 : 0) + offset;

  return {
    start: new Date(year, month, startDay),
    end: new Date(year, month + 1, startDay - 1),
  };
};

export const getPeriodDays = ({ start, end }: Period): Date[] => eachDayOfInterval({ start, end });

export const toDayKey = (date: Date): string => format(date, "yyyy-MM-dd");

export const isDayKey = (value: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value));

export const isStartDay = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) >= MIN_START_DAY && Number(value) <= MAX_START_DAY;
