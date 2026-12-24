import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import SettingsSheet from "@/components/SettingsSheet";
import { useStore } from "@/store/store";

const renderSheet = () => {
  const onClose = vi.fn();
  const onPeriodStartDayChange = vi.fn();
  const view = render(<SettingsSheet onPeriodStartDayChange={onPeriodStartDayChange} onClose={onClose} />);
  return { ...view, onClose, onPeriodStartDayChange, user: userEvent.setup() };
};

const button = (name: string) => screen.getByRole("button", { name });

beforeEach(() => {
  useStore.setState(useStore.getInitialState(), true);
});

test("switches the language", async () => {
  const { user } = renderSheet();
  expect(button("English")).toHaveAttribute("aria-pressed", "true");

  await user.click(button("Polski"));

  expect(screen.getByRole("heading", { name: "Ustawienia" })).toBeInTheDocument();
  expect(button("Polski")).toHaveAttribute("aria-pressed", "true");
  expect(button("English")).toHaveAttribute("aria-pressed", "false");
});

test("changes the period start day and describes the period", async () => {
  const { user, onPeriodStartDayChange } = renderSheet();
  const select = screen.getByLabelText("Period starts on day");
  expect(within(select).getAllByRole("option")).toHaveLength(28);
  expect(select).toHaveAccessibleDescription("The period runs from day 10 to day 9 of the next month.");

  await user.selectOptions(select, "1");

  expect(useStore.getState().periodStartDay).toBe(1);
  expect(onPeriodStartDayChange).toHaveBeenCalledOnce();
  expect(select).toHaveAccessibleDescription("The period is a full calendar month.");
});

describe("shortcuts", () => {
  const shortcuts = () =>
    within(screen.getByRole("group", { name: /shortcuts/ }))
      .queryAllByRole("button")
      .map((shortcut) => shortcut.textContent);

  test("adds a shortcut in order and clears the input", async () => {
    const { user } = renderSheet();

    await user.type(screen.getByRole("textbox"), "7,5");
    await user.click(button("Add shortcut"));

    expect(shortcuts()).toEqual(["4h ✕", "7.5h ✕", "8h ✕", "9h ✕"]);
    expect(screen.getByRole("textbox")).toHaveValue("");
  });

  test("removes a shortcut", async () => {
    const { user } = renderSheet();

    await user.click(button("8h"));

    expect(shortcuts()).toEqual(["4h ✕", "9h ✕"]);
  });

  test.each([
    ["8", "This shortcut already exists."],
    ["25", "Hours cannot be more than 24."],
  ])("rejects %s until it is corrected", async (text, message) => {
    const { user } = renderSheet();
    const input = screen.getByRole("textbox");

    await user.type(input, `${text}{Enter}`);
    expect(screen.getByRole("alert")).toHaveTextContent(message);
    expect(input).toBeInvalid();
    expect(useStore.getState().shortcuts).toEqual([240, 480, 540]);

    await user.type(input, "{Backspace}");
    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
    expect(input).toBeValid();
  });
});

describe("deleting all hours", () => {
  beforeEach(() => {
    useStore.setState({ entries: { "2026-12-24": 480 } });
  });

  test("needs a second click", async () => {
    const { user } = renderSheet();

    await user.click(button("Delete all hours"));
    expect(useStore.getState().entries).toEqual({ "2026-12-24": 480 });

    await user.click(button("Tap again to delete"));
    expect(useStore.getState().entries).toEqual({});
    expect(button("Delete all hours")).toBeInTheDocument();
  });

  test("asks again after the sheet was closed", async () => {
    const { user, unmount } = renderSheet();
    await user.click(button("Delete all hours"));
    unmount();

    renderSheet();

    expect(button("Delete all hours")).toBeInTheDocument();
    expect(useStore.getState().entries).toEqual({ "2026-12-24": 480 });
  });
});
