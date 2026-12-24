import { useCallback } from "react";
import { type Lang, useStore } from "@/store/store";
import en from "./en.json";
import pl from "./pl.json";

export type TranslationKey = keyof typeof en;

export type TranslationParams = Record<string, string | number>;

export const LANGUAGE_NAMES: Record<Lang, string> = { en: "English", pl: "Polski" };

const LOCALES: Record<Lang, Record<TranslationKey, string>> = { en, pl };

export const translate = (lang: Lang, key: TranslationKey, params: TranslationParams = {}): string =>
  LOCALES[lang][key].replace(/\{(\w+)\}/g, (placeholder, name: string) => String(params[name] ?? placeholder));

export const useTranslation = () => {
  const lang = useStore((state) => state.lang);
  const t = useCallback((key: TranslationKey, params?: TranslationParams) => translate(lang, key, params), [lang]);

  return { t, lang };
};
