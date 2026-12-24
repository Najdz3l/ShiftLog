import { eachDayOfInterval, format } from "date-fns";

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
