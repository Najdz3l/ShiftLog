import { type SubmitEvent, useState } from "react";
import Sheet from "@/components/Sheet";
import { useTranslation } from "@/i18n";
import { formatHours, formatHoursInput, formatLongDate } from "@/lib/format";
import { type HoursError, MINUTES_IN_HOUR, parseHours, stepHours } from "@/lib/hours";
import { toDayKey } from "@/lib/period";
import { useStore } from "@/store/store";

type Props = {
  day: Date;
  onClose: () => void;
};

const DaySheet = ({ day, onClose }: Props) => {
  const { t, lang } = useTranslation();
  const dayKey = toDayKey(day);
  const savedMinutes = useStore((state) => state.entries[dayKey]);
  const shortcuts = useStore((state) => state.shortcuts);
  const setEntry = useStore((state) => state.setEntry);
  const removeEntry = useStore((state) => state.removeEntry);
  const [value, setValue] = useState(() =>
    savedMinutes ? formatHoursInput(savedMinutes / MINUTES_IN_HOUR, lang) : "",
  );
  const [error, setError] = useState<HoursError | null>(null);

  const changeValue = (newValue: string) => {
    setValue(newValue);
    setError(null);
  };

  const step = (direction: 1 | -1) => changeValue(formatHoursInput(stepHours(value, direction), lang));

  const save = (minutes: number) => {
    setEntry(dayKey, minutes);
    onClose();
  };

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    const result = parseHours(value);
    if (result.ok) save(result.minutes);
    else setError(result.error);
  };

  const handleClear = () => {
    removeEntry(dayKey);
    onClose();
  };

  return (
    <Sheet title={formatLongDate(day, lang)} onClose={onClose}>
      {shortcuts.length > 0 && (
        <div className="chips">
          {shortcuts.map((minutes) => (
            <button
              key={minutes}
              type="button"
              className={minutes === savedMinutes ? "primary" : undefined}
              onClick={() => save(minutes)}
            >
              {formatHours(minutes, lang)}
            </button>
          ))}
        </div>
      )}
      <form noValidate onSubmit={handleSubmit}>
        <label className="label" htmlFor="day-hours">
          {t("other")}
        </label>
        <div className="row stepper">
          <button type="button" aria-label={t("minus")} onClick={() => step(-1)}>
            −
          </button>
          <input
            id="day-hours"
            type="text"
            inputMode="decimal"
            enterKeyHint="done"
            autoComplete="off"
            placeholder="0"
            value={value}
            aria-invalid={error !== null}
            aria-describedby="day-hours-error"
            onChange={(event) => changeValue(event.target.value)}
          />
          <button type="button" aria-label={t("plus")} onClick={() => step(1)}>
            +
          </button>
        </div>
        <p id="day-hours-error" className="error" role="alert">
          {error && t(error)}
        </p>
        <div className="row">
          <button type="submit" className="primary">
            {t("save")}
          </button>
        </div>
      </form>
      <div className="row">
        <button type="button" onClick={handleClear}>
          {t("clear")}
        </button>
        <button type="button" onClick={onClose}>
          {t("cancel")}
        </button>
      </div>
    </Sheet>
  );
};

export default DaySheet;
