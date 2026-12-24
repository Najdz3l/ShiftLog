import { describe, expect, test } from "vitest";
import { translate } from "@/i18n";
import en from "@/i18n/en.json";
import pl from "@/i18n/pl.json";

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe("translation files", () => {
  test("have the same keys", () => {
    expect(Object.keys(pl).sort()).toEqual(Object.keys(en).sort());
  });

  test.each(Object.keys(en) as (keyof typeof en)[])("have a complete text for %s", (key) => {
    expect(en[key].trim()).not.toBe("");
    expect(pl[key].trim()).not.toBe("");
    expect(placeholders(pl[key])).toEqual(placeholders(en[key]));
  });
});

describe("translate", () => {
  test("returns the text in the given language", () => {
    expect(translate("en", "save")).toBe("Save");
    expect(translate("pl", "save")).toBe("Zapisz");
  });

  test("fills in the parameters", () => {
    expect(translate("en", "span", { a: 10, b: 9 })).toBe("The period runs from day 10 to day 9 of the next month.");
    expect(translate("pl", "stats", { days: 0, avg: "0h" })).toBe("dni z wpisem: 0, średnio 0h");
  });

  test("leaves a missing parameter visible", () => {
    expect(translate("en", "range", { a: "10 Dec" })).toBe("10 Dec to {b}");
  });
});
