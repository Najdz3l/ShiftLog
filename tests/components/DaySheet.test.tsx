import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import DaySheet from "@/components/DaySheet";
import { useStore } from "@/store/store";

const DAY = new Date(2026, 11, 24);
const DAY_KEY = "2026-12-24";

const renderSheet = () => {
  const onClose = vi.fn();
  render(<DaySheet day={DAY} onClose={onClose} />);
  return { onClose, user: userEvent.setup() };
};

const input = () => screen.getByRole("textbox");
const button = (name: string) => screen.getByRole("button", { name });
const savedMinutes = () => useStore.getState().entries[DAY_KEY];

beforeEach(() => {
  useStore.setState(useStore.getInitialState(), true);
});

test("saves a shortcut right away and closes", async () => {
  const { user, onClose } = renderSheet();

  await user.click(button("9h"));

  expect(savedMinutes()).toBe(540);
  expect(onClose).toHaveBeenCalledOnce();
});

test.each(["7,5", "7.5"])("saves the typed hours: %s", async (text) => {
  const { user, onClose } = renderSheet();

  await user.type(input(), text);
  await user.click(button("Save"));

  expect(savedMinutes()).toBe(450);
  expect(onClose).toHaveBeenCalledOnce();
});

test("saves with the Enter key", async () => {
  const { user } = renderSheet();

  await user.type(input(), "6{Enter}");

  expect(savedMinutes()).toBe(360);
});

test("starts with the saved hours", () => {
  useStore.setState({ lang: "pl", entries: { [DAY_KEY]: 450 } });
  renderSheet();

  expect(input()).toHaveValue("7,5");
});

test("changes the hours by half an hour", async () => {
  useStore.setState({ lang: "pl", entries: { [DAY_KEY]: 480 } });
  const { user } = renderSheet();

  await user.click(button("Odejmij pół godziny"));
  expect(input()).toHaveValue("7,5");

  await user.click(button("Dodaj pół godziny"));
  await user.click(button("Dodaj pół godziny"));
  expect(input()).toHaveValue("8,5");
  expect(savedMinutes()).toBe(480);
});

test("clears the day", async () => {
  useStore.setState({ entries: { [DAY_KEY]: 480, "2026-12-25": 240 } });
  const { user, onClose } = renderSheet();

  await user.click(button("Clear day"));

  expect(useStore.getState().entries).toEqual({ "2026-12-25": 240 });
  expect(onClose).toHaveBeenCalledOnce();
});

test("cancels without saving", async () => {
  const { user, onClose } = renderSheet();

  await user.type(input(), "8");
  await user.click(button("Cancel"));

  expect(savedMinutes()).toBeUndefined();
  expect(onClose).toHaveBeenCalledOnce();
});

describe("errors", () => {
  test.each([
    ["{Enter}", "Wpisz liczbę godzin."],
    ["abc{Enter}", "To nie jest liczba. Wpisz np. 8 albo 7,5."],
    ["0{Enter}", "Liczba godzin nie może być równa 0 ani mniejsza."],
    ["24,5{Enter}", "Liczba godzin nie może być większa niż 24."],
    ["7,25{Enter}", "Podaj pełne godziny lub połówki, np. 7,5."],
  ])("explains why %s was rejected", async (text, message) => {
    useStore.setState({ lang: "pl" });
    const { user, onClose } = renderSheet();

    await user.click(input());
    await user.keyboard(text);

    expect(screen.getByRole("alert")).toHaveTextContent(message);
    expect(input()).toBeInvalid();
    expect(input()).toHaveAccessibleDescription(message);
    expect(savedMinutes()).toBeUndefined();
    expect(onClose).not.toHaveBeenCalled();
  });

  test("disappear when the hours are corrected", async () => {
    const { user } = renderSheet();
    await user.type(input(), "25{Enter}");
    expect(input()).toBeInvalid();

    await user.type(input(), "{Backspace}");

    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
    expect(input()).toBeValid();
  });
});
