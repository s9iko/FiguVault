/** All money is whole centavos. `null` means unknown; `0` means free. */
export type Centavos = number;

export type ItemStatus = "preordered" | "owned" | "cancelled";

export type Valuation = { id: string; amount: Centavos; valuedOn: string };

export type Item = {
  id: string;
  status: ItemStatus;
  categoryId: string;
  name: string;
  character: string;
  series: string;
  manufacturer: string;
  productLine: string;
  condition: string;
  boxCondition: string;
  isFavorite: boolean;
  location: string;
  notes: string;
  purchaseDate: string | null;
  purchasedFrom: string;
  price: Centavos | null;
  shipping: Centavos | null;
  fees: Centavos | null;
  /** Pre-orders only */
  paid: Centavos;
  balanceDueOn: string | null;
  /** YYYY-MM */
  expectedRelease: string | null;
  arrivedOn: string | null;
  valuations: Valuation[];
  /** Category-specific values, keyed by field key */
  attributes: Record<string, string>;
  photos: string[];
  collectionIds: string[];
  createdAt: string;
};

export type Collection = { id: string; name: string; description: string };
