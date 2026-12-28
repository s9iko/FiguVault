import clsx from "clsx";
import Link from "next/link";

const variants = {
  primary: "bg-gold text-obsidian hover:bg-gold-bright",
  secondary: "bg-elevated text-ivory hover:bg-elevated-bright",
  quiet: "text-ivory/80 hover:bg-elevated hover:text-ivory",
  danger: "bg-loss text-obsidian hover:brightness-105",
};

type Look = { variant?: keyof typeof variants; className?: string };

const look = ({ variant = "secondary", className }: Look) =>
  clsx(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[0.9375rem] font-medium whitespace-nowrap",
    "transition duration-200 active:scale-[0.98] disabled:opacity-50",
    variants[variant],
    className,
  );

export function Button({ variant, className, type = "button", ...props }: Look & React.ComponentProps<"button">) {
  return <button type={type} className={look({ variant, className })} {...props} />;
}

export function ButtonLink({ variant, className, ...props }: Look & React.ComponentProps<typeof Link>) {
  return <Link className={look({ variant, className })} {...props} />;
}

/** `label` is read by screen readers and shown as a tooltip */
export function IconButton({ label, className, type = "button", ...props }: { label: string } & React.ComponentProps<"button">) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={clsx(
        "grid size-11 shrink-0 place-items-center rounded-full bg-elevated text-ivory transition duration-200 hover:bg-elevated-bright active:scale-95",
        className,
      )}
      {...props}
    />
  );
}
