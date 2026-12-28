import { createSampleItems } from "./sample-data";
import type { Item } from "./types";

/** The landing page's example pieces: sample prices, with names and details that match the 3D models. */

const shown: Record<string, Partial<Item>> = {
  "action-figures": { name: "Blank body, black", maker: "", series: "", attributes: { scale: "1/12", release: "First run", accessories: "Yes" } },
  "funko-pops": { name: "Unpainted figure", maker: "", series: "", attributes: { "pop-number": "378" } },
  "designer-toys": { name: "Chrome Bear", maker: "", series: "", attributes: { size: "28 cm", secret: "No" } },
  "trading-cards": { name: "Fox in a Felt Hat", maker: "", series: "", attributes: { set: "Field Painters", "card-number": "085", grade: "10" } },
  "blind-boxes": { name: "Nod: The Odd Ones", maker: "", series: "", attributes: { opened: "No" } },
  sneakers: { name: "Bolt High, red", maker: "", attributes: { size: "US 9", colorway: "Red, white and black" } },
  watches: { name: "Octagon, blue dial", maker: "", attributes: { reference: "OC-41", movement: "Automatic" } },
};

const coming: Record<string, Partial<Item>> = {
  "pre-zero-one": { name: "Blank body, white", maker: "", series: "" },
  "pre-box": { name: "Chrome Bear, midnight", categoryId: "designer-toys", series: "" },
};

/** The order the carousel turns in */
const order = Object.keys(shown);

export function createLandingItems() {
  const items = createSampleItems();
  return {
    owned: items
      .filter((item) => item.status === "owned" && shown[item.categoryId])
      .map((item) => ({ ...item, ...shown[item.categoryId] }))
      .sort((a, b) => order.indexOf(a.categoryId) - order.indexOf(b.categoryId)),
    preordered: items
      .filter((item) => item.status === "preordered")
      .map((item) => ({ ...item, ...coming[item.id] })),
  };
}
