export type FieldDefinition = {
  key: string;
  label: string;
  type: "text" | "number" | "yesno" | "choice";
  options?: string[];
  unit?: string;
};

export type Category = { id: string; name: string; fields: FieldDefinition[] };

export const OTHER = "other";

const text = (key: string, label: string): FieldDefinition => ({ key, label, type: "text" });
const scale = text("scale", "Scale");
const year: FieldDefinition = { key: "year", label: "Year", type: "number" };
const grade = text("grade", "Grade");

/** Ready-made categories. People add their own beside these; see `saveCategory` in the store. */
export const starterCategories: Category[] = [
  { id: "trading-cards", name: "Trading cards", fields: [text("set", "Set"), text("card-number", "Card number"), grade] },
  { id: "coins", name: "Coins and banknotes", fields: [year, text("country", "Country"), grade] },
  { id: "sneakers", name: "Sneakers", fields: [text("size", "Size"), text("colorway", "Colorway"), text("style-code", "Style code")] },
  { id: "watches", name: "Watches", fields: [text("reference", "Reference"), text("movement", "Movement"), year] },
  { id: "vinyl-records", name: "Vinyl records", fields: [text("artist", "Artist"), text("pressing", "Pressing"), year] },
  { id: "comics", name: "Comics", fields: [text("issue", "Issue"), year, grade] },
  {
    id: "action-figures",
    name: "Action figures",
    fields: [
      scale,
      { key: "release", label: "Release", type: "choice", options: ["First run", "Reissue", "Exclusive"] },
      { key: "accessories", label: "Accessories complete", type: "yesno" },
    ],
  },
  {
    id: "statues",
    name: "Statues and scale figures",
    fields: [scale, text("edition", "Edition"), { key: "height", label: "Height", type: "number", unit: "cm" }],
  },
  {
    id: "funko-pops",
    name: "Funko Pops",
    fields: [
      { key: "pop-number", label: "Pop number", type: "number" },
      text("sticker", "Exclusive sticker"),
      { key: "chase", label: "Chase", type: "yesno" },
    ],
  },
  {
    id: "model-kits",
    name: "Model kits",
    fields: [
      { key: "kit-grade", label: "Grade", type: "choice", options: ["HG", "RG", "MG", "PG", "SD", "Other"] },
      scale,
      { key: "build", label: "Build status", type: "choice", options: ["Unbuilt", "In progress", "Built"] },
    ],
  },
  {
    id: "designer-toys",
    name: "Designer toys",
    fields: [text("artist", "Artist"), text("size", "Size"), { key: "secret", label: "Secret or chase", type: "yesno" }],
  },
  {
    id: "blind-boxes",
    name: "Blind boxes",
    fields: [text("figure", "Figure inside"), { key: "opened", label: "Opened", type: "yesno" }, { key: "secret", label: "Secret or chase", type: "yesno" }],
  },
  { id: OTHER, name: "Other", fields: [] },
];

export const getCategory = (id: string, categories: Category[]): Category =>
  categories.find((category) => category.id === id) ?? { id: OTHER, name: "Other", fields: [] };

/**
 * "Year, Grade" becomes two text fields. The key comes from the label, so removing
 * a detail and adding it back brings its values back too.
 */
export function parseDetails(text: string): FieldDefinition[] {
  const fields = new Map<string, FieldDefinition>();
  for (const label of text.split(",").map((part) => part.trim()).filter(Boolean)) {
    const key = `own:${label.toLowerCase()}`;
    if (!fields.has(key)) fields.set(key, { key, label, type: "text" });
  }
  return [...fields.values()];
}

export const conditions = ["Sealed", "Like new", "Good", "Worn", "Damaged"];
