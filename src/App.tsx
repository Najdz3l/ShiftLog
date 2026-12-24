import { useEffect, useState } from "react";
import Calendar from "@/components/Calendar";
import Header from "@/components/Header";
import Summary from "@/components/Summary";
import { useTranslation } from "@/i18n";
import { getPeriod, getPeriodDays } from "@/lib/period";
import { useStore } from "@/store/store";

const App = () => {
  const { lang } = useTranslation();
  const periodStartDay = useStore((state) => state.periodStartDay);
  const [today, setToday] = useState(() => new Date());
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const refreshToday = () => setToday(new Date());
    document.addEventListener("visibilitychange", refreshToday);
    return () => document.removeEventListener("visibilitychange", refreshToday);
  }, []);

  const period = getPeriod(today, periodStartDay, offset);
  const days = getPeriodDays(period);

  return (
    <main>
      <Header
        period={period}
        onPrevious={() => setOffset((current) => current - 1)}
        onNext={() => setOffset((current) => current + 1)}
      />
      <Summary days={days} />
      <Calendar days={days} today={today} />
    </main>
  );
};

export default App;
