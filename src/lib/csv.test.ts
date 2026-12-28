import { expect, it } from "vitest";
import { parseDetails, starterCategories } from "./categories";
import { toCsv } from "./csv";
import { createSampleItems } from "./sample-data";

it("writes one row per item, with quoting and formula protection", () => {
  const [item] = createSampleItems();
  const lines = toCsv([{ ...item, name: '=SUM("a",1)' }], starterCategories).split("\r\n");
  expect(lines).toHaveLength(2);
  expect(lines[1].startsWith(`"'=SUM(""a"",1)",owned,Action figures`)).toBe(true);
  expect(lines[1]).toContain("4200.00,6800.00,");
});

it("exports a user's own category and its details", () => {
  const [item] = createSampleItems();
  const stamps = { id: "s1", name: "Stamps", fields: parseDetails("Year, Country") };
  const [, line] = toCsv([{ ...item, categoryId: "s1", attributes: { "own:year": "1903" } }], [stamps, ...starterCategories]).split("\r\n");
  expect(line).toContain("owned,Stamps,");
  expect(line).toContain("Year: 1903");
});

it("reads a list of details, skipping blanks and repeats", () => {
  expect(parseDetails(" Year, , Grade,year ")).toEqual([
    { key: "own:year", label: "Year", type: "text" },
    { key: "own:grade", label: "Grade", type: "text" },
  ]);
});
