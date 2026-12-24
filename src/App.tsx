import { useEffect } from "react";
import { useTranslation } from "@/i18n";

const App = () => {
  const { t, lang } = useTranslation();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <main>
      <h1>ShiftLog</h1>
      <p>{t("period")}</p>
    </main>
  );
};

export default App;
