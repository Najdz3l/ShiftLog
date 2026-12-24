import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import Sheet from "@/components/Sheet";

const OUTSIDE = { clientX: 200, clientY: 100 };
const PADDING = { clientX: 200, clientY: 310 };

const onClose = vi.fn();

const renderSheet = () => {
  render(
    <Sheet title="Title" onClose={onClose}>
      <button type="button">Inside</button>
    </Sheet>,
  );
  const dialog = screen.getByRole("dialog");
  vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 300, 400, 500));
  return dialog;
};

const press = (element: Element, down: object, up: object = down) => {
  fireEvent.pointerDown(element, down);
  fireEvent.click(element, up);
};

beforeEach(() => {
  onClose.mockClear();
});

test("closes after a click outside the sheet", () => {
  press(renderSheet(), OUTSIDE);

  expect(onClose).toHaveBeenCalledOnce();
});

test("stays open after a click on its padding", () => {
  press(renderSheet(), PADDING);

  expect(onClose).not.toHaveBeenCalled();
});

test("stays open after a click on its content", () => {
  renderSheet();

  press(screen.getByRole("button", { name: "Inside" }), { clientX: 0, clientY: 0 });

  expect(onClose).not.toHaveBeenCalled();
});

test("stays open when a drag starts inside and ends outside", () => {
  press(renderSheet(), PADDING, OUTSIDE);

  expect(onClose).not.toHaveBeenCalled();
});
