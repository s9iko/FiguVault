/** All money is whole centavos. `null` means unknown; `0` means free. */
export type Centavos = number;

export type Valuation = { id: string; amount: Centavos; valuedOn: string };

export type Item = {
  id: string;
  status: "preordered" | "owned";
  categoryId: string;
  name: string;
  maker: string;
  series: string;
  condition: string;
  notes: string;
  purchaseDate: string | null;
  /** Everything paid for it, shipping and fees included */
  price: Centavos | null;
  /** Pre-orders only */
  paid: Centavos;
  balanceDueOn: string | null;
  /** YYYY-MM */
  expectedRelease: string | null;
  valuations: Valuation[];
  /** Category-specific values, keyed by field key */
  attributes: Record<string, string>;
  /** Ids, the cover first */
  photos: string[];
  createdAt: string;
};
