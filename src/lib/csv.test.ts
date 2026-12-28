import { expect, it } from "vitest";
import { toCsv } from "./csv";
import { createSampleItems, sampleCollections } from "./sample-data";

it("writes one row per item, with quoting and formula protection", () => {
  const [item] = createSampleItems();
  const lines = toCsv([{ ...item, name: '=SUM("a",1)', shipping: null }], sampleCollections).split("\r\n");
  expect(lines).toHaveLength(2);
  expect(lines[1].startsWith(`"'=SUM(""a"",1)",owned,Action figures`)).toBe(true);
  expect(lines[1]).toContain("4200.00,,,4200.00,6800.00,2600.00");
  expect(lines[1]).toContain("Kamen Rider; Desk display");
});
