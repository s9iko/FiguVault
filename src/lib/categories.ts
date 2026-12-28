export type FieldDefinition = {
  key: string;
  label: string;
  type: "text" | "number" | "yesno" | "choice";
  options?: string[];
  unit?: string;
};

export type Category = { id: string; name: string; fields: FieldDefinition[] };

const scale: FieldDefinition = { key: "scale", label: "Scale", type: "text" };
const height: FieldDefinition = { key: "height", label: "Height", type: "number", unit: "cm" };

export const categories: Category[] = [
  {
    id: "action-figures",
    name: "Action figures",
    fields: [
      scale,
      { key: "release", label: "Release", type: "choice", options: ["First run", "Reissue", "Exclusive"] },
      { key: "accessories", label: "Accessories complete", type: "yesno" },
      { key: "joints", label: "Joints", type: "choice", options: ["Tight", "Slightly loose", "Loose"] },
    ],
  },
  {
    id: "funko-pops",
    name: "Funko Pops",
    fields: [
      { key: "pop-number", label: "Pop number", type: "number" },
      { key: "sub-line", label: "Sub-line", type: "text" },
      { key: "sticker", label: "Exclusive sticker", type: "text" },
      { key: "chase", label: "Chase", type: "yesno" },
      { key: "protector", label: "In a protector", type: "yesno" },
    ],
  },
  {
    id: "statues",
    name: "Statues",
    fields: [
      scale,
      { key: "material", label: "Material", type: "text" },
      { key: "edition-size", label: "Edition size", type: "number" },
      { key: "edition-number", label: "Edition number", type: "number" },
      height,
    ],
  },
  {
    id: "scale-figures",
    name: "Scale figures",
    fields: [
      scale,
      { key: "sculptor", label: "Sculptor", type: "text" },
      height,
      { key: "bonus", label: "Bonus part included", type: "yesno" },
    ],
  },
  {
    id: "model-kits",
    name: "Model kits",
    fields: [
      { key: "grade", label: "Grade", type: "choice", options: ["HG", "RG", "MG", "PG", "SD", "Other"] },
      scale,
      { key: "build", label: "Build status", type: "choice", options: ["Unbuilt", "In progress", "Built"] },
      { key: "finish", label: "Paint and finish", type: "text" },
    ],
  },
  {
    id: "designer-toys",
    name: "Designer toys",
    fields: [
      { key: "artist", label: "Artist", type: "text" },
      { key: "size", label: "Size", type: "text" },
      { key: "colorway", label: "Colorway", type: "text" },
      { key: "secret", label: "Secret or chase", type: "yesno" },
    ],
  },
  { id: "other", name: "Other", fields: [] },
];

export const getCategory = (id: string) =>
  categories.find((category) => category.id === id) ?? categories[categories.length - 1];

export const conditions = ["Sealed", "Opened, complete", "On display", "Incomplete", "Damaged"];
export const boxConditions = ["Mint", "Good", "Worn", "Damaged", "No box"];

export const manufacturerSuggestions = [
  "Bandai Spirits", "Medicom Toy", "Kaiyodo", "Good Smile Company", "Max Factory", "Hot Toys",
  "Funko", "Prime 1 Studio", "Sideshow", "Alter", "Kotobukiya", "Pop Mart", "Banpresto",
];
export const lineSuggestions = [
  "S.H.Figuarts", "MAFEX", "Revoltech", "figma", "Nendoroid", "Movie Masterpiece", "Pop!",
  "Master Grade", "Real Grade", "Perfect Grade", "Metal Build", "Robot Spirits",
];
