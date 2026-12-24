import { useTranslation } from "@/i18n";
import { formatShortDate, formatShortDateWithYear } from "@/lib/format";
import type { Period } from "@/lib/period";

type Props = {
  period: Period;
  onPrevious: () => void;
  onNext: () => void;
};

const Header = ({ period, onPrevious, onNext }: Props) => {
  const { t, lang } = useTranslation();
  const range = t("range", {
    a: formatShortDate(period.start, lang),
    b: formatShortDateWithYear(period.end, lang),
  });

  return (
    <header className="header">
      <button type="button" aria-label={t("prev")} onClick={onPrevious}>
        ‹
      </button>
      <h1>
        {range}
        <small>{t("period")}</small>
      </h1>
      <button type="button" aria-label={t("next")} onClick={onNext}>
        ›
      </button>
      <button type="button" aria-label={t("settings")}>
        ⚙
      </button>
    </header>
  );
};

export default Header;
