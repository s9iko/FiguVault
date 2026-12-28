"use client";

import { useState } from "react";
import { today } from "@/lib/dates";
import { itemBalance, itemValue } from "@/lib/finance";
import { formatPeso, parsePeso, toInput } from "@/lib/money";
import { useVault } from "@/lib/store";
import type { Item } from "@/lib/types";
import { Button } from "./ui/button";
import { MoneyField, TextField } from "./ui/field";
import { Sheet } from "./ui/sheet";

export function ValueSheet({ item, trigger }: { item: Item; trigger: React.ReactNode }) {
  const { addValuation } = useVault();
  const [error, setError] = useState<string>();
  const current = itemValue(item);
  return (
    <Sheet trigger={trigger} title="Update value" description={item.name}>
      {(close) => (
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const amount = parsePeso(String(data.get("amount")));
            if (amount == null) return setError("Enter an amount in pesos, such as 4,850.");
            addValuation(item.id, amount, String(data.get("valuedOn")) || today());
            setError(undefined);
            close();
          }}
        >
          <MoneyField
            label="What is it worth now?" name="amount" autoFocus error={error}
            hint={current === null ? undefined : `Last value: ${formatPeso(current)}`}
          />
          <TextField label="As of" name="valuedOn" type="date" defaultValue={today()} max={today()} />
          <Button type="submit" variant="primary" className="w-full">Save value</Button>
        </form>
      )}
    </Sheet>
  );
}

export function PaymentSheet({ item, trigger }: { item: Item; trigger: React.ReactNode }) {
  const { recordPayment } = useVault();
  const [error, setError] = useState<string>();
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
            recordPayment(item.id, amount);
            setError(undefined);
            close();
          }}
        >
          <MoneyField
            label="Amount paid" name="amount" autoFocus error={error} defaultValue={toInput(balance)}
            hint={balance === null ? "Add a price to this pre-order to see its balance." : `Balance: ${formatPeso(balance)}`}
          />
          <Button type="submit" variant="primary" className="w-full">Record payment</Button>
        </form>
      )}
    </Sheet>
  );
}

export function ArrivedSheet({ item, trigger }: { item: Item; trigger: React.ReactNode }) {
  const { markArrived } = useVault();
  const balance = itemBalance(item);
  const owes = balance !== null && balance > 0;
  return (
    <Sheet
      trigger={trigger}
      title={owes ? "Has the balance been paid?" : "Move to your vault?"}
      description={owes ? `${formatPeso(balance)} is still unpaid on ${item.name}.` : `${item.name} will be added to the items you own.`}
    >
      {(close) => {
        const finish = (paid: boolean) => {
          close();
          markArrived(item.id, paid);
        };
        return (
          <div className="grid gap-3">
            <Button variant="primary" onClick={() => finish(true)}>{owes ? "Yes, fully paid" : "Mark as arrived"}</Button>
            {owes && <Button onClick={() => finish(false)}>Not yet, keep the balance</Button>}
          </div>
        );
      }}
    </Sheet>
  );
}

export function ConfirmSheet({
  trigger, title, description, action, onConfirm,
}: { trigger: React.ReactNode; title: string; description: string; action: string; onConfirm: () => void }) {
  return (
    <Sheet trigger={trigger} title={title} description={description}>
      {(close) => (
        <div className="grid gap-3">
          <Button variant="danger" onClick={() => { close(); onConfirm(); }}>{action}</Button>
          <Button onClick={close}>Keep it</Button>
        </div>
      )}
    </Sheet>
  );
}
