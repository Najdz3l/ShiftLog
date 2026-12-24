import type { CSSProperties } from "react";
import { useTranslation } from "@/i18n";
import { formatHours, formatShortDate } from "@/lib/format";

const FULL_DAY_MINUTES = 12 * 60;

type Props = {
  day: Date;
  minutes: number | undefined;
  isToday: boolean;
  isFirst: boolean;
  column?: number;
  onSelect: () => void;
};

const DayCell = ({ day, minutes, isToday, isFirst, column, onSelect }: Props) => {
  const { t, lang } = useTranslation();
  const shortDate = formatShortDate(day, lang);
  const showMonth = isFirst || day.getDate() === 1;
  const fill = Math.min((minutes ?? 0) / FULL_DAY_MINUTES, 1);
  const style: CSSProperties & { "--fill": number } = { "--fill": fill, gridColumnStart: column };

  return (
    <button
      type="button"
      className={minutes ? "day day--logged" : "day"}
      style={style}
      aria-label={`${shortDate}, ${minutes ? formatHours(minutes, lang) : t("noEntry")}`}
      aria-current={isToday ? "date" : undefined}
      onClick={onSelect}
    >
      <span className="day__date">{showMonth ? shortDate : day.getDate()}</span>
      <span className="day__hours">{minutes ? formatHours(minutes, lang) : ""}</span>
    </button>
  );
};

export default DayCell;
