import { format } from "date-fns/format";
import type { Lang } from "@/store/store";
import { MINUTES_IN_HOUR } from "./hours";

const INTL_LOCALES: Record<Lang, string> = { en: "en-GB", pl: "pl-PL" };

const formatIntlDate = (date: Date, lang: Lang, options: Intl.DateTimeFormatOptions): string =>
  date.toLocaleDateString(INTL_LOCALES[lang], options);

export const formatHours = (minutes: number, lang: Lang): string => {
  const hours = (minutes / MINUTES_IN_HOUR).toLocaleString(INTL_LOCALES[lang], { maximumFractionDigits: 2 });
  return `${hours}h`;
};

export const formatHoursInput = (hours: number, lang: Lang): string =>
  lang === "pl" ? String(hours).replace(".", ",") : String(hours);

export const formatShortDate = (date: Date, lang: Lang): string =>
  lang === "pl" ? format(date, "d.MM") : formatIntlDate(date, lang, { day: "numeric", month: "short" });

export const formatShortDateWithYear = (date: Date, lang: Lang): string =>
  lang === "pl"
    ? format(date, "d.MM.yyyy")
    : formatIntlDate(date, lang, { day: "numeric", month: "short", year: "numeric" });

export const formatLongDate = (date: Date, lang: Lang): string =>
  formatIntlDate(date, lang, { weekday: "long", day: "numeric", month: "long" });

export const formatWeekday = (date: Date, lang: Lang): string =>
  formatIntlDate(date, lang, { weekday: "short" }).replace(".", "");
