import clsx from "clsx";
import { formatPercent, formatSigned } from "@/lib/money";
import type { Centavos } from "@/lib/types";

export function Profit({ amount, ratio, className }: { amount: Centavos | null; ratio?: number | null; className?: string }) {
  if (amount === null) return null;
  return (
    <span className={clsx("tabular-nums", amount > 0 && "text-gain", amount < 0 && "text-loss", className)}>
      {formatSigned(amount)}
      {ratio != null && ` (${formatPercent(ratio)})`}
    </span>
  );
}
