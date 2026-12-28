import { parseDetails, type Category } from "./categories";
import { addDays, today } from "./dates";
import type { Item } from "./types";

/** Made-up prices and values, for trying the interface before the database exists. */

/** Stands in for a category someone made themselves */
export const sampleCategories: Category[] = [
  { id: "fountain-pens", name: "Fountain pens", fields: parseDetails("Nib, Ink") },
];

type Seed = Partial<Item> & Pick<Item, "id" | "name" | "categoryId">;

const defaults: Omit<Item, "id" | "name" | "categoryId"> = {
  status: "owned", maker: "", series: "", condition: "", notes: "", purchaseDate: null, price: null, paid: 0,
  balanceDueOn: null, expectedRelease: null, valuations: [], attributes: {}, photos: [], createdAt: "",
};

export function createSampleItems(): Item[] {
  const now = today();
  const ago = (days: number) => addDays(now, -days);
  const ahead = (days: number) => addDays(now, days);
  const values = (...entries: [pesos: number, daysAgo: number][]) =>
    entries.map(([pesos, days], index) => ({ id: `v${index}`, amount: pesos * 100, valuedOn: ago(days) }));

  const seeds: Seed[] = [
    {
      id: "black-rx", name: "Kamen Rider Black RX", categoryId: "action-figures", maker: "S.H.Figuarts", series: "Kamen Rider",
      condition: "Good", purchaseDate: ago(410), price: 420000, valuations: values([4500, 400], [5200, 210], [6800, 20]),
      attributes: { scale: "1/12", release: "First run", accessories: "Yes" },
    },
    {
      id: "pikachu", name: "Pikachu, Jungle", categoryId: "trading-cards", maker: "Wizards of the Coast", series: "Pokémon",
      condition: "Like new", purchaseDate: ago(220), price: 650000, valuations: values([9800, 40]),
      attributes: { set: "Jungle", "card-number": "60/64", grade: "PSA 9" },
    },
    {
      id: "peso-1903", name: "1903 Philippine peso", categoryId: "coins", condition: "Good", purchaseDate: ago(300),
      price: 280000, valuations: values([3500, 120]), attributes: { year: "1903", country: "Philippines", grade: "VF" },
    },
    {
      id: "jordan-1", name: "Air Jordan 1 High", categoryId: "sneakers", maker: "Nike", condition: "Like new",
      purchaseDate: ago(160), price: 989500, valuations: values([12500, 35]), attributes: { size: "US 9", colorway: "Black and red" },
    },
    {
      id: "skx007", name: "SKX007 Diver", categoryId: "watches", maker: "Seiko", condition: "Good", purchaseDate: ago(700),
      price: 1450000, valuations: values([16000, 380], [18000, 50]), attributes: { reference: "SKX007", movement: "Automatic" },
    },
    {
      id: "abbey-road", name: "Abbey Road", categoryId: "vinyl-records", maker: "Apple Records", condition: "Good",
      purchaseDate: ago(260), price: 230000, valuations: values([2600, 90]), attributes: { artist: "The Beatles", pressing: "Reissue" },
    },
    {
      id: "arkham-statue", name: "Batman Arkham Knight Statue", categoryId: "statues", maker: "Prime 1 Studio", series: "DC",
      condition: "Good", purchaseDate: ago(520), price: 5100000, valuations: values([48000, 500], [46500, 90]),
      attributes: { scale: "1/3", edition: "212 of 500", height: "81" },
    },
    {
      id: "safari", name: "Safari, Dark Lilac", categoryId: "fountain-pens", maker: "Lamy", condition: "Like new",
      purchaseDate: ago(130), price: 390000, valuations: values([4200, 70]), attributes: { "own:nib": "Fine", "own:ink": "Dark Lilac" },
    },
    {
      id: "trese", name: "Trese, Book 1", categoryId: "comics", condition: "Good", purchaseDate: ago(600), price: 65000,
      attributes: { issue: "1" },
    },
    {
      id: "sazabi", name: "Sazabi Ver. Ka", categoryId: "model-kits", maker: "Bandai Spirits", series: "Gundam", condition: "Sealed",
      purchaseDate: ago(150), price: 495000, valuations: values([5200, 30]),
      attributes: { "kit-grade": "MG", scale: "1/100", build: "Unbuilt" },
    },
    {
      id: "pop-grogu", name: "Grogu with Cup", categoryId: "funko-pops", maker: "Funko", series: "Star Wars", condition: "Good",
      purchaseDate: ago(70), price: 0, notes: "Birthday gift.", valuations: values([650, 60]), attributes: { "pop-number": "378" },
    },
    {
      id: "labubu", name: "Forest Concert, Secret", categoryId: "designer-toys", maker: "Pop Mart", series: "The Monsters",
      condition: "Like new", purchaseDate: ago(100), price: 320000, valuations: values([2450, 15]),
      attributes: { artist: "Kasing Lung", secret: "Yes" },
    },
    {
      id: "hirono", name: "The Other One, sealed box", categoryId: "blind-boxes", maker: "Pop Mart", series: "Hirono", condition: "Sealed",
      purchaseDate: ago(45), price: 55000, valuations: values([780, 12]), attributes: { opened: "No" },
    },
    {
      id: "pre-zero-one", name: "Kamen Rider Zero-One, 5th Anniversary", categoryId: "action-figures", status: "preordered",
      maker: "S.H.Figuarts", series: "Kamen Rider", price: 550000, paid: 100000, balanceDueOn: ahead(9),
      expectedRelease: ahead(25).slice(0, 7),
    },
    {
      id: "pre-box", name: "Booster box, next set", categoryId: "trading-cards", status: "preordered", series: "Pokémon",
      price: 780000, paid: 300000, balanceDueOn: ahead(75), expectedRelease: ahead(90).slice(0, 7),
    },
    {
      id: "pre-miku", name: "Hatsune Miku, Symphony", categoryId: "statues", status: "preordered", maker: "Good Smile Company",
      series: "Vocaloid", price: 1280000, paid: 1280000, expectedRelease: ahead(150).slice(0, 7), attributes: { scale: "1/8" },
    },
  ];
  return seeds.map((seed, index) => ({ ...defaults, createdAt: `${ago(index * 9)}T00:00`, ...seed }));
}
