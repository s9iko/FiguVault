"use client";

import { markArrived, recordPayment, setValue } from "@/app/(vault)/actions";
import { today } from "@/lib/dates";
import { itemBalance, itemValue } from "@/lib/finance";
import { formatPeso, parsePeso, toInput } from "@/lib/money";
import type { Item } from "@/lib/types";
import { useSave } from "@/lib/use-save";
import type { Saved } from "@/lib/vault-rows";
import { Button } from "./ui/button";
import { FormError, MoneyField } from "./ui/field";
import { Sheet } from "./ui/sheet";

export function ValueSheet({ item, trigger }: { item: Item; trigger: React.ReactNode }) {
  const { save, pending, error, setError } = useSave();
  const current = itemValue(item);
  return (
    <Sheet trigger={trigger} title={current === null ? "Add a value" : "Update value"} description={item.name}>
      {(close) => (
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            const amount = parsePeso(String(new FormData(event.currentTarget).get("amount")));
            if (amount == null) return setError("Enter an amount in pesos, such as 4,850.");
            save(() => setValue(item.id, amount, today()), close);
          }}
        >
          <MoneyField
            label="What is it worth now?" name="amount" autoFocus error={error}
            hint={current === null ? undefined : `Last value: ${formatPeso(current)}`}
          />
          <Button type="submit" variant="primary" disabled={pending} className="w-full">Save value</Button>
        </form>
      )}
    </Sheet>
  );
}

export function PaymentSheet({ item, trigger }: { item: Item; trigger: React.ReactNode }) {
  const { save, pending, error, setError } = useSave();
  const balance = itemBalance(item);
  return (
    <Sheet trigger={trigger} title="Record payment" description={item.name}>
      {(close) => (
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            const amount = parsePeso(String(new FormData(event.currentTarget).get("amount")));
            if (!amount) return setError("Enter the amount you paid, such as 1,000.");
            if (balance !== null && amount > balance) return setError(`That is more than the ${formatPeso(balance)} balance.`);
            save(() => recordPayment(item.id, amount), close);
          }}
        >
          <MoneyField
            label="Amount paid" name="amount" autoFocus error={error} defaultValue={toInput(balance)}
            hint={balance === null ? "Add a price to this pre-order to see its balance." : `Balance: ${formatPeso(balance)}`}
          />
          <Button type="submit" variant="primary" disabled={pending} className="w-full">Record payment</Button>
        </form>
      )}
    </Sheet>
  );
}

export function ArrivedSheet({ item, trigger }: { item: Item; trigger: React.ReactNode }) {
  const { save, pending, error, setError } = useSave();
  const balance = itemBalance(item);
  const unpriced = item.price === null;
  return (
    <Sheet
      trigger={trigger} title="Move to your vault?"
      description={balance ? `${item.name} will be added to the items you own, and its ${formatPeso(balance)} balance marked as paid.` : `${item.name} will be added to the items you own.`}
    >
      {(close) => (
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            const price = parsePeso(String(new FormData(event.currentTarget).get("price") ?? ""));
            if (price === undefined) return setError("Enter an amount in pesos, such as 4,850.");
            if (price !== null && price < item.paid) return setError(`You already recorded ${formatPeso(item.paid)} paid. Enter that or more.`);
            save(() => markArrived(item.id, price), close);
          }}
        >
          {/* Otherwise what was paid would drop out of sight, and out of the total cost */}
          {unpriced ? (
            <MoneyField
              label="What did it cost in total?" name="price" error={error} defaultValue={toInput(item.paid || null)}
              hint={item.paid > 0 ? `You've recorded ${formatPeso(item.paid)} so far.` : "You can leave it blank."}
            />
          ) : (
            <FormError>{error}</FormError>
          )}
          <Button type="submit" variant="primary" disabled={pending} className="w-full">Mark as arrived</Button>
        </form>
      )}
    </Sheet>
  );
}

export function ConfirmSheet({
  trigger, title, description, action, confirm, onConfirmed,
}: { trigger: React.ReactNode; title: string; description: string; action: string; confirm: () => Promise<Saved>; onConfirmed?: () => void }) {
  const { save, pending, error } = useSave();
  return (
    <Sheet trigger={trigger} title={title} description={description}>
      {(close) => (
        <div className="grid gap-3">
          <FormError>{error}</FormError>
          <Button variant="danger" disabled={pending} onClick={() => save(confirm, () => { close(); onConfirmed?.(); })}>{action}</Button>
          <Button disabled={pending} onClick={close}>Keep it</Button>
        </div>
      )}
    </Sheet>
  );
}
