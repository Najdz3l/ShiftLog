/// <reference types="node" />
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";
import { pwaOptions } from "../pwa.config.ts";

const { manifest } = pwaOptions;

const pngSize = (file: string) => {
  const png = readFileSync(resolve(process.cwd(), "public", file));
  return `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
};

describe("manifest", () => {
  test("opens as a standalone app in the background color", () => {
    const tokens = readFileSync(resolve(process.cwd(), "src/styles/tokens.css"), "utf8");
    const background = /--bg: (#\w+);/.exec(tokens)?.[1];

    expect(manifest).toMatchObject({ name: "ShiftLog", display: "standalone" });
    expect(manifest.background_color).toBe(background);
    expect(manifest.theme_color).toBe(background);
  });

  test.each(manifest.icons)("has the icon $src in the declared size", ({ src, sizes }) => {
    expect(pngSize(src)).toBe(sizes);
  });

  test("has a maskable icon", () => {
    expect(manifest.icons.some((icon) => icon.purpose === "maskable")).toBe(true);
  });

  test("has an iPhone icon", () => {
    expect(pngSize("apple-touch-icon.png")).toBe("180x180");
  });
});
