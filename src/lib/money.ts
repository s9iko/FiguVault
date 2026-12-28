import type { Centavos } from "./types";

const whole = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0, maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });

/** ₱12,500, or ₱12,500.50 when there are centavos */
export function formatPeso(amount: Centavos): string {
  return (amount % 100 === 0 ? whole : exact).format(amount / 100);
}

/** Blank gives null. Anything that is not a peso amount gives undefined. */
export function parsePeso(input: string): Centavos | null | undefined {
  const text = input.replace(/[₱,\s]/g, "");
  if (text === "") return null;
  const match = /^(\d{1,10})(?:\.(\d{1,2}))?$/.exec(text);
  if (!match) return undefined;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

export const toInput = (amount: Centavos | null) =>
  amount === null ? "" : (amount / 100).toFixed(amount % 100 === 0 ? 0 : 2);
