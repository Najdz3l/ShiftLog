import { useTranslation } from "@/i18n";
import { formatHours } from "@/lib/format";
import { summarizeMinutes } from "@/lib/hours";
import { toDayKey } from "@/lib/period";
import { useStore } from "@/store/store";

const FULL_BAR_MINUTES = 12 * 60;

type Props = {
  days: Date[];
};

const Summary = ({ days }: Props) => {
  const { t, lang } = useTranslation();
  const entries = useStore((state) => state.entries);

  const bars = days.map((day) => {
    const dayKey = toDayKey(day);
    return { dayKey, minutes: entries[dayKey] ?? 0 };
  });
  const minutesPerDay = bars.map(({ minutes }) => minutes);
  const summary = summarizeMinutes(minutesPerDay);
  const highestBar = Math.max(FULL_BAR_MINUTES, ...minutesPerDay);

  return (
    <section className="summary">
      <strong>{formatHours(summary.total, lang)}</strong>
      <p>{t("stats", { days: summary.days, avg: formatHours(summary.average, lang) })}</p>
      <div className="bars" aria-hidden="true">
        {bars.map(({ dayKey, minutes }) => (
          <span
            key={dayKey}
            className={minutes > 0 ? "bar" : "bar bar--empty"}
            style={{ height: `${(minutes / highestBar) * 100}%` }}
          />
        ))}
      </div>
    </section>
  );
};

export default Summary;
