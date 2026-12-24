import { addDays } from "date-fns/addDays";
import { getISODay } from "date-fns/getISODay";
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
  onSelectDay: (day: Date) => void;
};

const Calendar = ({ days, today, onSelectDay }: Props) => {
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
            onSelect={() => onSelectDay(day)}
          />
        );
      })}
    </div>
  );
};

export default Calendar;
