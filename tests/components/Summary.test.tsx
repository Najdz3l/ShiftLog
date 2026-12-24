import { render, screen } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import Summary from "@/components/Summary";
import { useStore } from "@/store/store";

const days = [new Date(2026, 11, 10), new Date(2026, 11, 11), new Date(2026, 11, 12)];

const barHeights = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>(".bar")].map((bar) => bar.style.height);

beforeEach(() => {
  useStore.setState(useStore.getInitialState(), true);
});

test("shows zeros without entries", () => {
  render(<Summary days={days} />);

  expect(screen.getByText("0h")).toBeInTheDocument();
  expect(screen.getByText("days logged: 0, average 0h")).toBeInTheDocument();
});

test("rounds the average to two decimal places", () => {
  useStore.setState({ lang: "pl", entries: { "2026-12-10": 480, "2026-12-11": 480, "2026-12-12": 510 } });
  render(<Summary days={days} />);

  expect(screen.getByText("24,5h")).toBeInTheDocument();
  expect(screen.getByText("dni z wpisem: 3, średnio 8,17h")).toBeInTheDocument();
});

test("scales the bars to 12 hours", () => {
  useStore.setState({ entries: { "2026-12-10": 360, "2026-12-12": 720 } });
  const { container } = render(<Summary days={days} />);

  expect(barHeights(container)).toEqual(["50%", "0%", "100%"]);
});

test("scales the bars to the longest day when it is over 12 hours", () => {
  useStore.setState({ entries: { "2026-12-10": 720, "2026-12-12": 1440 } });
  const { container } = render(<Summary days={days} />);

  expect(barHeights(container)).toEqual(["50%", "0%", "100%"]);
});
