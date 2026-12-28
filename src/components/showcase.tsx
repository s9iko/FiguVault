import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { IconButton } from "./ui/button";

/** The thin pale outline around a whole screen, with the nav set into its top edge */
export const frame = "relative isolate m-3 overflow-hidden rounded-xl border border-rim";

/** A framed first screen: something on each side of the card in the middle. */
export function Showcase({ children, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={clsx(
        frame,
        "flex min-h-[calc(100svh-1.5rem)] flex-col gap-y-7 px-5 pt-22 pb-5 sm:px-8 lg:grid lg:h-[calc(100svh-1.5rem)] lg:max-h-[68rem] lg:min-h-[41rem] lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-5 lg:gap-y-0 lg:px-9 lg:pt-24 lg:pb-9",
      )}
      {...props}
    >
      {children}
    </section>
  );
}

/** The outlined card around the piece in front. `children` is the well, `caption` sits between the arrows. */
export function FrontCard({
  ref, label, turn, caption, children,
}: { ref?: React.Ref<HTMLDivElement>; label: string; turn?: (steps: 1 | -1) => void; caption: React.ReactNode; children: React.ReactNode }) {
  return (
    <div
      ref={ref} role="group" aria-label={label}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") turn?.(-1);
        if (event.key === "ArrowRight") turn?.(1);
      }}
      className="front-card flex min-h-[25rem] w-full max-w-[25rem] flex-1 flex-col self-center rounded-box p-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-full lg:min-h-0 lg:w-[18rem] xl:w-[25rem]"
    >
      {children}
      <div className="relative z-20 flex items-center justify-between gap-3 px-2 pt-4 pb-3">
        {turn && <IconButton label="Previous piece" onClick={() => turn(-1)}><ChevronLeft size={20} strokeWidth={1.75} /></IconButton>}
        <div aria-live="polite" className="min-w-0 flex-1 text-center">{caption}</div>
        {turn && <IconButton label="Next piece" onClick={() => turn(1)}><ChevronRight size={20} strokeWidth={1.75} /></IconButton>}
      </div>
    </div>
  );
}

/** Names beside a hairline, dimmed except for the current one. */
export function IndexList({
  entries, current, onPick, className,
}: { entries: { id: string; name: string; detail?: string }[]; current: string; onPick: (id: string) => void; className?: string }) {
  return (
    <ul className={clsx("lg:border-l lg:border-rim lg:pl-4", className)}>
      {entries.map(({ id, name, detail }) => (
        <li key={id} className="min-w-0 shrink-0">
          <button
            type="button" aria-current={id === current || undefined} onClick={() => onPick(id)}
            className={clsx(
              "block max-w-full truncate text-left text-lg leading-snug tracking-tight transition-colors duration-300 max-lg:min-h-11 lg:py-0.5",
              id === current ? "text-ivory" : "text-dim hover:text-soft",
            )}
          >
            {name}
          </button>
          {detail && id === current && <p className="animate-fade pb-1.5 font-mono text-xs leading-relaxed text-soft">{detail}</p>}
        </li>
      ))}
    </ul>
  );
}

/** One of each, tallest in the middle. Phones show the inner three */
const lineup = ["sneakers", "blind-boxes", "funko-pops", "action-figures", "designer-toys", "trading-cards", "watches"];

/** The 3D pieces standing in a row under one light. `apart` leaves the middle free for a card. */
export function Lineup({ apart = false, className }: { apart?: boolean; className?: string }) {
  return (
    <div aria-hidden className={clsx("flex items-end justify-center pb-8", className)}>
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(50%_50%_at_50%_70%,rgb(255_255_255/0.16),transparent)]" />
      {lineup.map((id, index) => {
        const inner = index > 1 && index < 5;
        if (apart && inner) return index === 3 && <div key={id} className="w-120 shrink-0" />;
        return (
          <Image
            key={id} src={`/pieces/${id}.webp`} alt="" width={1000} height={1000} sizes="(min-width: 640px) 18vw, 34vw"
            className={clsx("relative -mx-[1%] h-auto min-w-0", apart ? "w-[18%]" : "w-[35%] sm:w-[16%]", !inner && "max-sm:hidden")}
          />
        );
      })}
    </div>
  );
}
