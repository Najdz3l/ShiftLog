import { type SubmitEvent, useState } from "react";
import Sheet from "@/components/Sheet";
import { LANGUAGE_NAMES, useTranslation } from "@/i18n";
import { formatHours } from "@/lib/format";
import { type HoursError, parseHours } from "@/lib/hours";
import { MAX_START_DAY, MIN_START_DAY } from "@/lib/period";
import { type Lang, useStore } from "@/store/store";

const LANGS = Object.keys(LANGUAGE_NAMES) as Lang[];
const START_DAYS = Array.from({ length: MAX_START_DAY - MIN_START_DAY + 1 }, (_, index) => MIN_START_DAY + index);

type Props = {
  onPeriodStartDayChange: () => void;
  onClose: () => void;
};

const SettingsSheet = ({ onPeriodStartDayChange, onClose }: Props) => {
  const { t, lang } = useTranslation();
  const periodStartDay = useStore((state) => state.periodStartDay);
  const shortcuts = useStore((state) => state.shortcuts);
  const setLang = useStore((state) => state.setLang);
  const setPeriodStartDay = useStore((state) => state.setPeriodStartDay);
  const addShortcut = useStore((state) => state.addShortcut);
  const removeShortcut = useStore((state) => state.removeShortcut);
  const removeAllEntries = useStore((state) => state.removeAllEntries);
  const [newShortcut, setNewShortcut] = useState("");
  const [error, setError] = useState<HoursError | "eDup" | null>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const changeNewShortcut = (value: string) => {
    setNewShortcut(value);
    setError(null);
  };

  const handleStartDayChange = (day: number) => {
    setPeriodStartDay(day);
    onPeriodStartDayChange();
  };

  const handleAddShortcut = (event: SubmitEvent) => {
    event.preventDefault();
    const result = parseHours(newShortcut);
    const newError = result.ok ? addShortcut(result.minutes) : result.error;
    if (newError) setError(newError);
    else changeNewShortcut("");
  };

  const handleDelete = () => {
    if (isConfirmingDelete) removeAllEntries();
    setIsConfirmingDelete(!isConfirmingDelete);
  };

  return (
    <Sheet title={t("settings")} onClose={onClose}>
      <p id="language-label" className="label">
        {t("language")}
      </p>
      <div className="chips" role="group" aria-labelledby="language-label">
        {LANGS.map((option) => (
          <button
            key={option}
            type="button"
            className={option === lang ? "primary" : undefined}
            aria-pressed={option === lang}
            onClick={() => setLang(option)}
          >
            {LANGUAGE_NAMES[option]}
          </button>
        ))}
      </div>

      <label className="label" htmlFor="start-day">
        {t("starts")}
      </label>
      <div className="row">
        <select
          id="start-day"
          value={periodStartDay}
          aria-describedby="start-day-hint"
          onChange={(event) => handleStartDayChange(Number(event.target.value))}
        >
          {START_DAYS.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>
      </div>
      <p id="start-day-hint" className="hint">
        {periodStartDay === 1 ? t("month") : t("span", { a: periodStartDay, b: periodStartDay - 1 })}
      </p>

      <p id="shortcuts-label" className="label">
        {t("shortcuts")}
      </p>
      <div className="chips" role="group" aria-labelledby="shortcuts-label">
        {shortcuts.map((minutes) => (
          <button key={minutes} type="button" onClick={() => removeShortcut(minutes)}>
            {formatHours(minutes, lang)} <span aria-hidden="true">✕</span>
          </button>
        ))}
      </div>
      <form noValidate onSubmit={handleAddShortcut}>
        <div className="row">
          <input
            type="text"
            inputMode="decimal"
            enterKeyHint="done"
            autoComplete="off"
            placeholder={t("newCutHint")}
            aria-label={t("newCut")}
            value={newShortcut}
            aria-invalid={error !== null}
            aria-describedby="new-shortcut-error"
            onChange={(event) => changeNewShortcut(event.target.value)}
          />
          <button type="submit" className="compact">
            {t("add")}
          </button>
        </div>
        <p id="new-shortcut-error" className="error" role="alert">
          {error && t(error)}
        </p>
      </form>

      <div className="row">
        <button type="button" onClick={handleDelete}>
          {isConfirmingDelete ? t("confirm") : t("wipe")}
        </button>
      </div>
      <button type="button" className="primary wide" onClick={onClose}>
        {t("done")}
      </button>
    </Sheet>
  );
};

export default SettingsSheet;
