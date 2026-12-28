import clsx from "clsx";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

const variants = {
  /** The main action, one per view */
  primary: "key font-semibold active:translate-y-px",
  secondary: "slab border border-white/20 font-medium hover:brightness-150",
  /** On the gold card, where a gold key would disappear */
  ink: "bg-ink font-medium text-[#f3f4f1] hover:bg-ink/85",
  quiet: "font-medium text-soft hover:text-ivory",
  danger: "bg-loss font-semibold text-ink hover:brightness-105",
};

type Look = {
  variant?: keyof typeof variants;
  /** Splits the button into its label and an arrow, for actions that move on to the next screen */
  forward?: boolean;
  className?: string;
};

const look = ({ variant = "secondary", forward, className }: Look) =>
  clsx(
    "group inline-flex justify-center rounded-xl text-base whitespace-nowrap transition duration-200 disabled:opacity-50",
    forward ? "h-14 items-stretch" : "min-h-12 items-center gap-2 px-5",
    variants[variant],
    className,
  );

function Face({ forward, children }: { forward?: boolean; children: React.ReactNode }) {
  if (!forward) return children;
  return (
    <>
      <span className="grid grow place-items-center px-6">{children}</span>
      <span className="grid w-13 place-items-center border-l border-ink/20">
        <ChevronRight aria-hidden size={20} strokeWidth={2} className="transition-transform duration-300 ease-out group-hover:translate-x-1" />
      </span>
    </>
  );
}

export function Button({ variant, forward, className, type = "button", children, ...props }: Look & React.ComponentProps<"button">) {
  return <button type={type} className={look({ variant, forward, className })} {...props}><Face forward={forward}>{children}</Face></button>;
}

export function ButtonLink({ variant, forward, className, children, ...props }: Look & React.ComponentProps<typeof Link>) {
  return <Link className={look({ variant, forward, className })} {...props}><Face forward={forward}>{children}</Face></Link>;
}

/** `label` is read by screen readers and shown as a tooltip */
export function IconButton({ label, className, type = "button", ...props }: { label: string } & React.ComponentProps<"button">) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={clsx("slab grid size-11 shrink-0 place-items-center rounded-full transition duration-200 hover:brightness-150 active:scale-95", className)}
      {...props}
    />
  );
}
