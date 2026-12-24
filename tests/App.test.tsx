import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "@/App";
import { useStore } from "@/store/store";

const title = () => screen.getByRole("heading", { level: 1 });
const button = (name: string) => screen.getByRole("button", { name });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 24, 12) });
  useStore.setState(useStore.getInitialState(), true);
});

afterEach(() => {
  vi.useRealTimers();
});

test("opens the current period in English", () => {
  render(<App />);

  expect(title()).toHaveTextContent("10 Dec to 9 Jan 2027");
  expect(title()).toHaveTextContent("pay period");
  expect(document.documentElement.lang).toBe("en");
});

test("changes the texts, dates and page language", () => {
  render(<App />);

  act(() => useStore.getState().setLang("pl"));

  expect(title()).toHaveTextContent("10.12 do 9.01.2027");
  expect(title()).toHaveTextContent("okres rozliczeniowy");
  expect(button("24.12, brak wpisu")).toBeInTheDocument();
  expect(document.documentElement.lang).toBe("pl");
});

test("moves between periods", async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(button("Previous period"));
  expect(title()).toHaveTextContent("10 Nov to 9 Dec 2026");

  await user.click(button("Next period"));
  await user.click(button("Next period"));
  expect(title()).toHaveTextContent("10 Jan to 9 Feb 2027");
});

test("sums up only the visible period", async () => {
  const user = userEvent.setup();
  useStore.setState({ entries: { "2026-12-09": 600, "2026-12-10": 480, "2027-01-09": 450 } });
  render(<App />);

  expect(screen.getByText("15.5h")).toBeInTheDocument();
  expect(screen.getByText("days logged: 2, average 7.75h")).toBeInTheDocument();

  await user.click(button("Previous period"));
  expect(screen.getByText("days logged: 1, average 10h")).toBeInTheDocument();
});

test("follows the period start day", () => {
  useStore.setState({ periodStartDay: 1 });
  render(<App />);

  expect(title()).toHaveTextContent("1 Dec to 31 Dec 2026");
});

test("moves to the new day when the app is opened again", () => {
  vi.setSystemTime(new Date(2027, 0, 9, 22));
  render(<App />);
  expect(button("9 Jan, no entry")).toHaveAttribute("aria-current", "date");

  vi.setSystemTime(new Date(2027, 0, 10, 7));
  fireEvent(document, new Event("visibilitychange"));

  expect(title()).toHaveTextContent("10 Jan to 9 Feb 2027");
  expect(button("10 Jan, no entry")).toHaveAttribute("aria-current", "date");
});

test("updates the total after choosing a shortcut", async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(button("24 Dec, no entry"));
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "8h" }));

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(button("24 Dec, 8h")).toBeInTheDocument();
  expect(screen.getByText("days logged: 1, average 8h")).toBeInTheDocument();
});

test("opens the same day again after the browser closes the sheet", async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(button("24 Dec, no entry"));
  act(() => screen.getByRole<HTMLDialogElement>("dialog").close());
  await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

  await user.click(button("24 Dec, no entry"));
  expect(screen.getByRole("dialog", { name: "Thursday 24 December" })).toBeInTheDocument();
});

test("returns to the current period after changing the start day", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button("Previous period"));

  await user.click(button("Settings"));
  await user.selectOptions(screen.getByLabelText("Period starts on day"), "1");
  await user.click(button("Done"));

  expect(title()).toHaveTextContent("1 Dec to 31 Dec 2026");
});
