import { addDays, today } from "./dates";
import type { Collection, Item } from "./types";

/** Made-up prices and values, for trying the interface before the database exists. */

export const sampleCollections: Collection[] = [
  { id: "riders", name: "Kamen Rider", description: "Heisei and Reiwa riders" },
  { id: "caped", name: "Gotham", description: "Everything Batman" },
  { id: "desk", name: "Desk display", description: "What I see every day" },
];

type Seed = Partial<Item> & Pick<Item, "id" | "name" | "categoryId">;

const defaults: Omit<Item, "id" | "name" | "categoryId"> = {
  status: "owned", character: "", series: "", manufacturer: "", productLine: "", condition: "", boxCondition: "",
  isFavorite: false, location: "", notes: "", purchaseDate: null, purchasedFrom: "", price: null, shipping: null,
  fees: null, paid: 0, balanceDueOn: null, expectedRelease: null, arrivedOn: null, valuations: [], attributes: {},
  photos: [], collectionIds: [], createdAt: "",
};

export function createSampleItems(): Item[] {
  const now = today();
  const ago = (days: number) => addDays(now, -days);
  const ahead = (days: number) => addDays(now, days);
  const values = (...entries: [pesos: number, daysAgo: number][]) =>
    entries.map(([pesos, days], index) => ({ id: `v${index}`, amount: pesos * 100, valuedOn: ago(days) }));

  const seeds: Seed[] = [
    {
      id: "black-rx", name: "Kamen Rider Black RX", categoryId: "action-figures", character: "Kotaro Minami",
      series: "Kamen Rider", manufacturer: "Bandai Spirits", productLine: "S.H.Figuarts", condition: "On display",
      boxCondition: "Good", isFavorite: true, location: "Glass cabinet, top tier", purchaseDate: ago(410),
      purchasedFrom: "Toy convention", price: 420000, valuations: values([4500, 400], [5200, 210], [6800, 20]),
      attributes: { scale: "1/12", release: "First run", accessories: "Yes", joints: "Tight" },
      collectionIds: ["riders", "desk"],
    },
    {
      id: "dark-knight", name: "Batman, The Dark Knight Returns", categoryId: "action-figures", character: "Batman",
      series: "DC", manufacturer: "Medicom Toy", productLine: "MAFEX", condition: "Opened, complete",
      boxCondition: "Mint", isFavorite: true, location: "Glass cabinet, second tier", purchaseDate: ago(300),
      purchasedFrom: "Online shop, Japan", price: 480000, shipping: 65000, fees: 38000,
      valuations: values([5800, 290], [7200, 45]), attributes: { scale: "1/12", accessories: "Yes" },
      collectionIds: ["caped"],
    },
    {
      id: "arkham-statue", name: "Batman Arkham Knight Statue", categoryId: "statues", character: "Batman",
      series: "DC", manufacturer: "Prime 1 Studio", condition: "On display", boxCondition: "Good",
      location: "Study", purchaseDate: ago(520), price: 4850000, shipping: 250000,
      valuations: values([48000, 500], [46500, 90]),
      attributes: { scale: "1/3", material: "Polystone", "edition-size": "500", "edition-number": "212", height: "81" },
      collectionIds: ["caped"],
    },
    {
      id: "saber", name: "Saber, Motored Cuirassier", categoryId: "scale-figures", character: "Artoria Pendragon",
      series: "Fate", manufacturer: "Good Smile Company", condition: "Sealed", boxCondition: "Mint",
      location: "Storage box A", purchaseDate: ago(240), price: 1150000, valuations: values([14500, 60]),
      attributes: { scale: "1/8", height: "20" },
    },
    {
      id: "sazabi", name: "Sazabi Ver. Ka", categoryId: "model-kits", series: "Gundam", manufacturer: "Bandai Spirits",
      productLine: "Master Grade", condition: "Sealed", boxCondition: "Good", location: "Backlog shelf",
      purchaseDate: ago(150), price: 495000, valuations: values([5200, 30]),
      attributes: { grade: "MG", scale: "1/100", build: "Unbuilt" },
    },
    {
      id: "nu-gundam", name: "Nu Gundam", categoryId: "model-kits", series: "Gundam", manufacturer: "Bandai Spirits",
      productLine: "Real Grade", condition: "On display", boxCondition: "Worn", purchaseDate: ago(330), price: 265000,
      valuations: values([2300, 260]), attributes: { grade: "RG", scale: "1/144", build: "Built", finish: "Panel lined, matte" },
      collectionIds: ["desk"],
    },
    {
      id: "pop-spidey", name: "Spider-Man, Metallic", categoryId: "funko-pops", character: "Spider-Man",
      series: "Marvel", manufacturer: "Funko", productLine: "Pop!", condition: "Sealed", boxCondition: "Mint",
      purchaseDate: ago(190), price: 95000, valuations: values([1600, 25]),
      attributes: { "pop-number": "593", sticker: "Shop exclusive", chase: "No", protector: "Yes" },
    },
    {
      id: "pop-grogu", name: "Grogu with Cup", categoryId: "funko-pops", character: "Grogu", series: "Star Wars",
      manufacturer: "Funko", productLine: "Pop!", condition: "On display", purchaseDate: ago(70), price: 0,
      notes: "Birthday gift.", valuations: values([650, 60]), attributes: { "pop-number": "378" }, collectionIds: ["desk"],
    },
    {
      id: "evangelion", name: "Evangelion Unit-01", categoryId: "action-figures", series: "Evangelion",
      manufacturer: "Kaiyodo", productLine: "Revoltech", condition: "Opened, complete", boxCondition: "Worn",
      purchaseDate: ago(600), purchasedFrom: "Marketplace seller", price: 280000,
      attributes: { accessories: "No", joints: "Slightly loose" },
    },
    {
      id: "labubu", name: "Forest Concert, Secret", categoryId: "designer-toys", character: "Labubu",
      series: "The Monsters", manufacturer: "Pop Mart", condition: "Opened, complete", purchaseDate: ago(100),
      price: 320000, valuations: values([2450, 15]), attributes: { artist: "Kasing Lung", secret: "Yes" },
    },
    {
      id: "pre-zero-one", name: "Kamen Rider Zero-One, 5th Anniversary", categoryId: "action-figures", status: "preordered",
      series: "Kamen Rider", manufacturer: "Bandai Spirits", productLine: "S.H.Figuarts", purchasedFrom: "Local hobby shop",
      price: 550000, paid: 100000, balanceDueOn: ahead(9), expectedRelease: ahead(25).slice(0, 7), collectionIds: ["riders"],
    },
    {
      id: "pre-superman", name: "Superman, Animated Series", categoryId: "action-figures", status: "preordered",
      character: "Superman", series: "DC", manufacturer: "Medicom Toy", productLine: "MAFEX", purchasedFrom: "Online shop, Japan",
      price: 620000, paid: 200000, balanceDueOn: ahead(75), expectedRelease: ahead(90).slice(0, 7),
    },
    {
      id: "pre-miku", name: "Hatsune Miku, Symphony", categoryId: "scale-figures", status: "preordered",
      character: "Hatsune Miku", series: "Vocaloid", manufacturer: "Good Smile Company", price: 1280000, paid: 1280000,
      expectedRelease: ahead(150).slice(0, 7), attributes: { scale: "1/8" },
    },
  ];
  return seeds.map((seed, index) => ({ ...defaults, createdAt: `${ago(index * 9)}T00:00`, ...seed }));
}
