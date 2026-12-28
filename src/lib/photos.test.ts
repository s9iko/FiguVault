import { expect, it } from "vitest";
import { fit, isPhotoSize } from "./photos";

it("shrinks the longest side and keeps the shape", () => {
  expect(fit(4032, 3024, 1600)).toEqual({ width: 1600, height: 1200 });
  expect(fit(3024, 4032, 480)).toEqual({ width: 360, height: 480 });
});

it("never enlarges a photo or loses a side", () => {
  expect(fit(300, 200, 480)).toEqual({ width: 300, height: 200 });
  expect(fit(10000, 2, 480)).toEqual({ width: 480, height: 1 });
});

it("knows only the saved sizes", () => {
  expect(isPhotoSize("thumb")).toBe(true);
  expect(isPhotoSize("toString")).toBe(false);
});
