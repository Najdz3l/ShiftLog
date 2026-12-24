import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const STORAGE_KEY = "shiftlog";

const DEFAULTS = {
  lang: "en",
  periodStartDay: 10,
  shortcuts: [240, 480, 540],
  entries: {},
};

const loadStore = async () => {
  vi.resetModules();
  const { useStore } = await import("@/store/store");
  return useStore;
};

const save = (state: unknown, version = 1) => localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, version }));

const readSaved = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("starts with the default state", async () => {
  const store = await loadStore();

  expect(store.getState()).toMatchObject(DEFAULTS);
});

describe("entries", () => {
  test("adds, overwrites and removes an entry", async () => {
    const store = await loadStore();

    store.getState().setEntry("2026-12-24", 480);
    store.getState().setEntry("2026-12-25", 240);
    expect(store.getState().entries).toEqual({ "2026-12-24": 480, "2026-12-25": 240 });

    store.getState().setEntry("2026-12-24", 450);
    expect(store.getState().entries).toEqual({ "2026-12-24": 450, "2026-12-25": 240 });

    store.getState().removeEntry("2026-12-24");
    expect(store.getState().entries).toEqual({ "2026-12-25": 240 });
  });

  test("removes all entries and keeps the settings", async () => {
    const store = await loadStore();
    store.getState().setLang("pl");
    store.getState().addShortcut(600);
    store.getState().setEntry("2026-12-24", 480);

    store.getState().removeAllEntries();

    expect(store.getState()).toMatchObject({ lang: "pl", shortcuts: [240, 480, 540, 600], entries: {} });
  });

  test("keeps entries when the period start day changes", async () => {
    const store = await loadStore();
    store.getState().setEntry("2026-12-24", 480);

    store.getState().setPeriodStartDay(1);

    expect(store.getState()).toMatchObject({ periodStartDay: 1, entries: { "2026-12-24": 480 } });
  });
});

describe("shortcuts", () => {
  test("keeps shortcuts sorted", async () => {
    const store = await loadStore();

    expect(store.getState().addShortcut(300)).toBeNull();
    expect(store.getState().addShortcut(30)).toBeNull();

    expect(store.getState().shortcuts).toEqual([30, 240, 300, 480, 540]);
  });

  test("rejects a duplicate", async () => {
    const store = await loadStore();

    expect(store.getState().addShortcut(480)).toBe("eDup");
    expect(store.getState().shortcuts).toEqual([240, 480, 540]);
  });

  test("removes a shortcut", async () => {
    const store = await loadStore();

    store.getState().removeShortcut(480);

    expect(store.getState().shortcuts).toEqual([240, 540]);
  });
});

describe("saving", () => {
  test("keeps the data after a reload", async () => {
    const before = await loadStore();
    before.getState().setLang("pl");
    before.getState().setPeriodStartDay(15);
    before.getState().removeShortcut(240);
    before.getState().setEntry("2026-12-24", 450);

    const after = await loadStore();

    expect(after).not.toBe(before);
    expect(after.getState()).toMatchObject({
      lang: "pl",
      periodStartDay: 15,
      shortcuts: [480, 540],
      entries: { "2026-12-24": 450 },
    });
  });

  test("saves only the data, with a version", async () => {
    const store = await loadStore();

    store.getState().setEntry("2026-12-24", 480);

    expect(readSaved()).toEqual({ state: { ...DEFAULTS, entries: { "2026-12-24": 480 } }, version: 1 });
  });

  test("remembers that all shortcuts were removed", async () => {
    const before = await loadStore();
    DEFAULTS.shortcuts.forEach((minutes) => before.getState().removeShortcut(minutes));

    const after = await loadStore();

    expect(after.getState().shortcuts).toEqual([]);
  });
});

describe("broken data in LocalStorage", () => {
  test.each(["{not json", "", "null", "5", '"text"', "[]", "{}", '{"state":null,"version":1}'])(
    "falls back to defaults and still saves: %s",
    async (raw) => {
      localStorage.setItem(STORAGE_KEY, raw);

      const store = await loadStore();
      expect(store.getState()).toMatchObject(DEFAULTS);

      store.getState().setEntry("2026-12-24", 480);
      expect(readSaved().state.entries).toEqual({ "2026-12-24": 480 });
    },
  );

  test("replaces only the invalid settings", async () => {
    save({ lang: "de", periodStartDay: 31, shortcuts: "8h", entries: { "2026-12-24": 480 } });

    const store = await loadStore();

    expect(store.getState()).toMatchObject({ ...DEFAULTS, entries: { "2026-12-24": 480 } });
  });

  test("drops invalid entries and keeps the valid ones", async () => {
    save({
      ...DEFAULTS,
      entries: {
        "2026-12-24": 480,
        "2026-12-25": 0,
        "2026-12-26": "480",
        "2026-12-27": 1500,
        "2026-12-28": 45,
        "2026-12-29": null,
        "2026-02-30": 480,
        yesterday: 480,
      },
    });

    const store = await loadStore();

    expect(store.getState().entries).toEqual({ "2026-12-24": 480 });
  });

  test("cleans up shortcuts", async () => {
    save({ ...DEFAULTS, shortcuts: [540, 240, 540, -30, "480", null, 45] });

    const store = await loadStore();

    expect(store.getState().shortcuts).toEqual([240, 540]);
  });

  test("does not replace the store actions", async () => {
    save({ ...DEFAULTS, setEntry: "broken" });

    const store = await loadStore();
    store.getState().setEntry("2026-12-24", 480);

    expect(store.getState().entries).toEqual({ "2026-12-24": 480 });
  });
});

describe("two open tabs", () => {
  const notifyOtherTabs = (key: string) => window.dispatchEvent(new StorageEvent("storage", { key }));

  test("keeps the hours saved in both tabs", async () => {
    const first = await loadStore();
    const second = await loadStore();

    first.getState().setEntry("2026-12-24", 480);
    notifyOtherTabs(STORAGE_KEY);
    expect(second.getState().entries).toEqual({ "2026-12-24": 480 });

    second.getState().setEntry("2026-12-25", 240);
    expect(readSaved().state.entries).toEqual({ "2026-12-24": 480, "2026-12-25": 240 });
  });

  test("picks up removed hours and changed settings", async () => {
    const first = await loadStore();
    first.getState().setEntry("2026-12-24", 480);
    const second = await loadStore();

    first.getState().removeEntry("2026-12-24");
    first.getState().setLang("pl");
    notifyOtherTabs(STORAGE_KEY);

    expect(second.getState()).toMatchObject({ lang: "pl", entries: {} });
  });

  test("keeps its data when the other tab saves something broken", async () => {
    const store = await loadStore();
    store.getState().setEntry("2026-12-24", 480);

    localStorage.setItem(STORAGE_KEY, "{not json");
    notifyOtherTabs(STORAGE_KEY);

    expect(store.getState().entries).toEqual({ "2026-12-24": 480 });
  });

  test("ignores changes to other keys", async () => {
    const store = await loadStore();
    save({ ...DEFAULTS, lang: "pl" });

    notifyOtherTabs("something-else");

    expect(store.getState().lang).toBe("en");
  });
});

test("works without saving when LocalStorage is blocked", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(globalThis, "localStorage", "get").mockImplementation(() => {
    throw new DOMException("Blocked", "SecurityError");
  });

  const store = await loadStore();
  store.getState().setEntry("2026-12-24", 480);

  expect(warn).toHaveBeenCalled();
  expect(store.getState().entries).toEqual({ "2026-12-24": 480 });
});
