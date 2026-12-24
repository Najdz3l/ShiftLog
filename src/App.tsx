import { useEffect, useState } from "react";
import Calendar from "@/components/Calendar";
import DaySheet from "@/components/DaySheet";
import Header from "@/components/Header";
import SettingsSheet from "@/components/SettingsSheet";
import Summary from "@/components/Summary";
import { useTranslation } from "@/i18n";
import { getPeriod, getPeriodDays } from "@/lib/period";
import { useStore } from "@/store/store";

const App = () => {
  const { lang } = useTranslation();
  const periodStartDay = useStore((state) => state.periodStartDay);
  const [today, setToday] = useState(() => new Date());
  const [offset, setOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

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
        onOpenSettings={() => setIsSettingsOpen(true)}
      />
      <Summary days={days} />
      <Calendar days={days} today={today} onSelectDay={setSelectedDay} />
      {selectedDay && <DaySheet day={selectedDay} onClose={() => setSelectedDay(null)} />}
      {isSettingsOpen && (
        <SettingsSheet onPeriodStartDayChange={() => setOffset(0)} onClose={() => setIsSettingsOpen(false)} />
      )}
    </main>
  );
};

export default App;
