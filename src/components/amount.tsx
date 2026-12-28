import { formatPeso } from "@/lib/money";
import type { Centavos } from "@/lib/types";

/** A large amount on one line. `className` sets its size; it only gets smaller when a long one would not fit. */
export function Amount({ value, className }: { value: Centavos; className: string }) {
  const text = formatPeso(value);
  return (
    <p className={className}>
      <span className="@container block">
        {/* A character is a little under half as wide as it is tall */}
        <span className="block whitespace-nowrap" style={{ fontSize: `min(1em, ${200 / text.length}cqw)` }}>{text}</span>
      </span>
    </p>
  );
}
