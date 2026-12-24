import { act, render, screen } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import App from "@/App";
import { useStore } from "@/store/store";

beforeEach(() => {
  useStore.setState(useStore.getInitialState(), true);
});

test("starts in English", () => {
  render(<App />);

  expect(screen.getByText("pay period")).toBeInTheDocument();
  expect(document.documentElement.lang).toBe("en");
});

test("changes the texts and the page language", () => {
  render(<App />);

  act(() => useStore.getState().setLang("pl"));

  expect(screen.getByText("okres rozliczeniowy")).toBeInTheDocument();
  expect(screen.queryByText("pay period")).not.toBeInTheDocument();
  expect(document.documentElement.lang).toBe("pl");
});
