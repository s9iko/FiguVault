import clsx from "clsx";
import { describeDue, today } from "@/lib/dates";
import { isDueSoon, itemBalance, itemCost } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import type { Item } from "@/lib/types";

/** Balance, due date and how much of the price is paid. */
export function PreorderProgress({ item, large = false }: { item: Item; large?: boolean }) {
  const cost = itemCost(item);
  const balance = itemBalance(item);
  const share = cost ? Math.min(1, item.paid / cost) : balance === 0 ? 1 : 0;
  const dueSoon = isDueSoon(item, today());
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className={clsx("tracking-tight tabular-nums", large ? "text-5xl font-light" : "text-2xl font-light")}>
          {balance === null ? "Price not set" : balance === 0 ? "Fully paid" : `${formatPeso(balance)} left`}
        </p>
        {item.balanceDueOn && balance !== 0 && (
          <p className={clsx("text-sm", dueSoon ? "font-medium text-ember" : "text-soft")}>{describeDue(item.balanceDueOn)}</p>
        )}
      </div>
      <div aria-hidden className="mt-3 h-1.5 overflow-hidden rounded-full bg-ivory/10">
        <div className="h-full rounded-full bg-ivory transition-[width] duration-300" style={{ width: `${share * 100}%` }} />
      </div>
      <p className="mt-2 text-sm text-soft tabular-nums">
        {cost === null ? `${formatPeso(item.paid)} paid` : `${formatPeso(item.paid)} of ${formatPeso(cost)} paid`}
      </p>
    </div>
  );
}
