import { addDays, getISODay } from "date-fns";
import DayCell from "@/components/DayCell";
import { useTranslation } from "@/i18n";
import { formatWeekday } from "@/lib/format";
import { toDayKey } from "@/lib/period";
import { useStore } from "@/store/store";

const MONDAY = new Date(2024, 0, 1);
const WEEKDAYS = Array.from({ length: 7 }, (_, index) => addDays(MONDAY, index));

type Props = {
  days: Date[];
  today: Date;
};

const Calendar = ({ days, today }: Props) => {
  const { lang } = useTranslation();
  const entries = useStore((state) => state.entries);
  const todayKey = toDayKey(today);

  return (
    <div className="calendar">
      {WEEKDAYS.map((weekday) => (
        <div key={weekday.getDay()} className="weekday">
          {formatWeekday(weekday, lang)}
        </div>
      ))}
      {days.map((day, index) => {
        const dayKey = toDayKey(day);
        const isFirst = index === 0;

        return (
          <DayCell
            key={dayKey}
            day={day}
            minutes={entries[dayKey]}
            isToday={dayKey === todayKey}
            isFirst={isFirst}
            column={isFirst ? getISODay(day) : undefined}
          />
        );
      })}
    </div>
  );
};

export default Calendar;
