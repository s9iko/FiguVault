"use client";

import clsx from "clsx";
import { Search, X } from "lucide-react";
import { useId } from "react";

type Shared = { label: string; hint?: string; error?: string; className?: string };

/** How anything you type in or pick from looks */
export const control =
  "w-full rounded-xl border border-rim bg-surface px-4 text-base text-ivory caret-gold placeholder:text-soft transition-colors duration-200 hover:border-white/60 focus:border-gold focus:outline-none aria-invalid:border-loss";

function Frame({ id, label, hint, error, className, children }: Shared & { id: string; children: React.ReactNode }) {
  return (
    <div className={clsx("min-w-0", className)}>
      <label htmlFor={id} className="mb-2 block text-sm text-soft">{label}</label>
      {children}
      {(error || hint) && (
        <p id={`${id}-note`} className={clsx("mt-2 text-sm", error ? "text-loss" : "text-soft")}>{error ?? hint}</p>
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

/** A problem with the whole form rather than one field */
export const FormError = ({ children }: { children?: string }) => <p role="alert" className="text-loss empty:hidden">{children}</p>;

/** The large search box. `ref` points at the input, so a page can send people to it. */
export function SearchField({
  ref, value, onSearch, className, ...props
}: { ref: React.RefObject<HTMLInputElement | null>; value: string; onSearch: (value: string) => void } & Omit<React.ComponentProps<"input">, "ref" | "value" | "onChange">) {
  return (
    <div className={clsx("relative", className)}>
      <Search aria-hidden size={22} strokeWidth={1.75} className="absolute top-1/2 left-5 -translate-y-1/2 text-soft" />
      <input
        ref={ref} value={value} onChange={(event) => onSearch(event.target.value)} autoComplete="off"
        className={clsx(control, "h-16 pr-16! pl-14! text-xl! tracking-tight")} {...props}
      />
      {value && (
        <button
          type="button" aria-label="Clear"
          onClick={() => {
            onSearch("");
            ref.current?.focus();
          }}
          className="absolute top-1/2 right-2.5 grid size-11 -translate-y-1/2 place-items-center rounded-lg text-soft transition-colors hover:text-ivory"
        >
          <X size={20} strokeWidth={1.75} />
        </button>
      )}
    </div>
  );
}
