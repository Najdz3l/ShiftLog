import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { isValidMinutes } from "@/lib/hours";
import { isDayKey, isStartDay } from "@/lib/period";

export const STORAGE_KEY = "shiftlog";
const STORAGE_VERSION = 1;

export type Lang = "en" | "pl";

export type State = {
  lang: Lang;
  periodStartDay: number;
  shortcuts: number[];
  entries: Record<string, number>;
};

type Actions = {
  setLang: (lang: Lang) => void;
  setPeriodStartDay: (day: number) => void;
  setEntry: (dayKey: string, minutes: number) => void;
  removeEntry: (dayKey: string) => void;
  removeAllEntries: () => void;
  addShortcut: (minutes: number) => "eDup" | null;
  removeShortcut: (minutes: number) => void;
};

const DEFAULT_STATE: State = {
  lang: "en",
  periodStartDay: 10,
  shortcuts: [240, 480, 540],
  entries: {},
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const sortShortcuts = (shortcuts: number[]): number[] => [...new Set(shortcuts)].sort((a, b) => a - b);

const readEntries = (value: unknown): State["entries"] => {
  if (!isRecord(value)) return DEFAULT_STATE.entries;

  const entries: State["entries"] = {};
  for (const [dayKey, minutes] of Object.entries(value)) {
    if (isDayKey(dayKey) && isValidMinutes(minutes)) entries[dayKey] = minutes;
  }
  return entries;
};

const readState = (saved: unknown): State => {
  if (!isRecord(saved)) return DEFAULT_STATE;

  const { lang, periodStartDay, shortcuts, entries } = saved;
  return {
    lang: lang === "en" || lang === "pl" ? lang : DEFAULT_STATE.lang,
    periodStartDay: isStartDay(periodStartDay) ? periodStartDay : DEFAULT_STATE.periodStartDay,
    shortcuts: Array.isArray(shortcuts) ? sortShortcuts(shortcuts.filter(isValidMinutes)) : DEFAULT_STATE.shortcuts,
    entries: readEntries(entries),
  };
};

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...DEFAULT_STATE,

      setLang: (lang) => set({ lang }),

      setPeriodStartDay: (periodStartDay) => set({ periodStartDay }),

      setEntry: (dayKey, minutes) => set(({ entries }) => ({ entries: { ...entries, [dayKey]: minutes } })),

      removeEntry: (dayKey) =>
        set(({ entries }) => {
          const { [dayKey]: _removed, ...rest } = entries;
          return { entries: rest };
        }),

      removeAllEntries: () => set({ entries: {} }),

      addShortcut: (minutes) => {
        const { shortcuts } = get();
        if (shortcuts.includes(minutes)) return "eDup";

        set({ shortcuts: sortShortcuts([...shortcuts, minutes]) });
        return null;
      },

      removeShortcut: (minutes) =>
        set(({ shortcuts }) => ({ shortcuts: shortcuts.filter((shortcut) => shortcut !== minutes) })),
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ lang, periodStartDay, shortcuts, entries }): State => ({
        lang,
        periodStartDay,
        shortcuts,
        entries,
      }),
      merge: (saved, current) => ({ ...current, ...readState(saved) }),
    },
  ),
);

window.addEventListener("storage", ({ key }) => {
  if (key === STORAGE_KEY) void useStore.persist.rehydrate();
});
