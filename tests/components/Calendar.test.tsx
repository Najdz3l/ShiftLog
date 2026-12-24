import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test } from "vitest";
import Calendar from "@/components/Calendar";
import { getPeriod, getPeriodDays } from "@/lib/period";
import { useStore } from "@/store/store";

const today = new Date(2026, 11, 24, 12);

const renderCalendar = (startDay = 10) =>
  render(<Calendar days={getPeriodDays(getPeriod(today, startDay))} today={today} onSelectDay={() => {}} />);

const fill = (name: string) => screen.getByRole("button", { name }).style.getPropertyValue("--fill");

beforeEach(() => {
  useStore.setState(useStore.getInitialState(), true);
});

test("shows every day of the period", () => {
  renderCalendar();

  const days = screen.getAllByRole("button");
  expect(days).toHaveLength(31);
  expect(days[0]).toHaveAccessibleName("10 Dec, no entry");
  expect(days.at(-1)).toHaveAccessibleName("9 Jan, no entry");
});

test("shows the month only on the first day and on the 1st", () => {
  renderCalendar();

  expect(screen.getByText("10 Dec")).toBeInTheDocument();
  expect(screen.getByText("11")).toBeInTheDocument();
  expect(screen.getByText("1 Jan")).toBeInTheDocument();
  expect(screen.getByText("2")).toBeInTheDocument();
});

test.each([
  ["Thursday", 10, "10 Dec, no entry", "4"],
  ["Tuesday", 1, "1 Dec, no entry", "2"],
  ["Sunday", 20, "20 Dec, no entry", "7"],
])("puts the first day under %s", (_, startDay, name, column) => {
  renderCalendar(startDay);

  expect(screen.getByRole("button", { name }).style.gridColumnStart).toBe(column);
});

test.each([
  ["en", ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]],
  ["pl", ["pon", "wt", "śr", "czw", "pt", "sob", "niedz"]],
] as const)("starts the week on Monday (%s)", (lang, expected) => {
  useStore.setState({ lang });
  const { container } = renderCalendar();

  const weekdays = [...container.querySelectorAll(".weekday")].map((weekday) => weekday.textContent);
  expect(weekdays).toEqual(expected);
});

test("marks only today", () => {
  renderCalendar();

  const marked = screen.getAllByRole("button").filter((day) => day.hasAttribute("aria-current"));
  expect(marked).toHaveLength(1);
  expect(marked[0]).toHaveAccessibleName("24 Dec, no entry");
});

describe("logged hours", () => {
  test("shows the hours in the current language", () => {
    useStore.setState({ lang: "pl", entries: { "2026-12-24": 450 } });
    renderCalendar();

    expect(screen.getByRole("button", { name: "24.12, 7,5h" })).toHaveTextContent("7,5h");
  });

  test("fills the day up to 12 hours", () => {
    useStore.setState({ entries: { "2026-12-10": 360, "2026-12-11": 720, "2026-12-12": 1440 } });
    renderCalendar();

    expect(fill("10 Dec, 6h")).toBe("0.5");
    expect(fill("11 Dec, 12h")).toBe("1");
    expect(fill("12 Dec, 24h")).toBe("1");
    expect(fill("13 Dec, no entry")).toBe("0");
  });
});
