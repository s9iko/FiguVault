"use client";

import clsx from "clsx";
import { useId } from "react";

type Shared = { label: string; hint?: string; error?: string; className?: string };

const control =
  "w-full rounded-2xl border border-white/15 bg-surface px-4 text-base text-ivory placeholder:text-soft transition-colors duration-200 hover:border-white/30 focus:border-ivory focus:outline-none aria-invalid:border-loss";

function Frame({ id, label, hint, error, className, children }: Shared & { id: string; children: React.ReactNode }) {
  return (
    <div className={clsx("min-w-0", className)}>
      <label htmlFor={id} className="mb-2 block text-sm text-ivory/80">{label}</label>
      {children}
      {(error || hint) && (
        <p id={`${id}-note`} className={clsx("mt-2 text-sm", error ? "text-loss" : "text-muted")}>{error ?? hint}</p>
      )}
    </div>
  );
}

const describe = (id: string, { hint, error }: Shared) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": hint || error ? `${id}-note` : undefined,
});

export function TextField({ label, hint, error, className, ...props }: Shared & React.ComponentProps<"input">) {
  const id = useId();
  const shared = { label, hint, error, className };
  return (
    <Frame id={id} {...shared}>
      <input className={clsx(control, "h-12")} {...describe(id, shared)} {...props} />
    </Frame>
  );
}

export function MoneyField(props: Shared & React.ComponentProps<"input">) {
  const { label, hint, error, className, ...rest } = props;
  const id = useId();
  const shared = { label, hint, error, className };
  return (
    <Frame id={id} {...shared}>
      <div className="relative">
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-4 grid place-items-center text-soft">₱</span>
        <input inputMode="decimal" autoComplete="off" className={clsx(control, "h-12 pl-9 tabular-nums")} {...describe(id, shared)} {...rest} />
      </div>
    </Frame>
  );
}

export function TextArea({ label, hint, error, className, ...props }: Shared & React.ComponentProps<"textarea">) {
  const id = useId();
  const shared = { label, hint, error, className };
  return (
    <Frame id={id} {...shared}>
      <textarea rows={3} className={clsx(control, "py-3")} {...describe(id, shared)} {...props} />
    </Frame>
  );
}

export function SelectField({
  label, hint, error, className, options, placeholder, ...props
}: Shared & { options: { value: string; label: string }[]; placeholder?: string } & React.ComponentProps<"select">) {
  const id = useId();
  const shared = { label, hint, error, className };
  return (
    <Frame id={id} {...shared}>
      <select className={clsx(control, "h-12")} {...describe(id, shared)} {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </Frame>
  );
}
