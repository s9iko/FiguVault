"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { getCategory } from "@/lib/categories";
import { itemCost, itemValue } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import type { Item } from "@/lib/types";
import { ButtonLink } from "../ui/button";
import { PieceArt } from "./piece";

/** One piece at a time under the lights. */
export function Stage({ pieces }: { pieces: Item[] }) {
  const [index, setIndex] = useState(0);
  const [forward, setForward] = useState(true);
  const position = Math.min(index, pieces.length - 1);
  const item = pieces[position];
  const turn = (step: 1 | -1) => {
    setForward(step === 1);
    setIndex((position + step + pieces.length) % pieces.length);
  };
  const value = itemValue(item);
  const cost = itemCost(item);
  const facts = [
    ["Value", value === null ? "Not valued yet" : formatPeso(value)],
    ["Cost", cost === null ? "Not recorded" : formatPeso(cost)],
    ["Kept in", item.location],
  ].filter(([, fact]) => fact);
  const arrow = "grid size-11 place-items-center rounded-full border border-ink/25 transition-colors duration-200 hover:bg-ink hover:text-white";

  return (
    <section
      aria-label="On display"
      className="stage-light relative overflow-hidden rounded-[2rem] p-5 text-ink selection:bg-ink selection:text-white sm:rounded-[2.5rem] md:h-[36rem] md:p-10 lg:h-[43rem] lg:pt-32 xl:h-[min(50rem,calc(100dvh-2rem))] xl:min-h-[43rem] xl:px-14"
    >
      {/* The band of light behind the piece */}
      <svg aria-hidden viewBox="0 0 1400 736" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <path d="M-40 500H560L720 340H1440" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="52" strokeLinejoin="round" />
      </svg>

      <div
        key={item.id}
        style={{ "--turn": forward ? "7%" : "-7%" } as React.CSSProperties}
        className="animate-turn relative mb-5 h-[21rem] sm:h-[26rem] md:absolute md:top-10 md:right-10 md:bottom-10 md:mb-0 md:h-auto md:w-[44%] lg:top-32 xl:right-[15rem] xl:bottom-14 xl:w-[36%]"
      >
        <PieceArt item={item} label className="size-full rounded-[1.75rem] shadow-[0_30px_50px_-28px_rgb(0_0_0/0.55)] sm:rounded-[2rem]" />
      </div>

      <div className="relative md:w-[46%] xl:w-[40%]">
        <div aria-live="polite">
          <h2 className="title line-clamp-3 text-[2.125rem] sm:text-5xl xl:text-[3.5rem]">{item.name}</h2>
          <p className="mt-3 text-ink-soft">
            {[item.productLine, item.manufacturer, item.series].filter(Boolean).join(", ") || getCategory(item.categoryId).name}
          </p>
        </div>
        <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
          {facts.map(([label, fact]) => (
            <div key={label}>
              <dt className="text-sm text-ink-soft">{label}</dt>
              <dd className="mt-0.5 font-medium tabular-nums">{fact}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-7 flex flex-wrap items-center gap-2">
          <ButtonLink href={`/vault/${item.id}`} className="bg-ink! text-white! hover:bg-[#2c2e33]!">View piece</ButtonLink>
          {pieces.length > 1 && (
            <>
              <button type="button" aria-label="Previous piece" onClick={() => turn(-1)} className={arrow}><ArrowLeft size={18} strokeWidth={1.5} /></button>
              <button type="button" aria-label="Next piece" onClick={() => turn(1)} className={arrow}><ArrowRight size={18} strokeWidth={1.5} /></button>
              <span className="ml-2 text-sm text-ink-soft tabular-nums">{position + 1} of {pieces.length}</span>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

/** The angled cut that joins the stage to the archive, on wide screens only. */
export function StageCut({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative px-3 pt-8 pb-2 sm:px-6 xl:absolute xl:-bottom-px xl:-left-px xl:flex xl:h-34 xl:w-[43rem] xl:items-end xl:bg-obsidian xl:p-0 xl:pl-6">
      <svg aria-hidden viewBox="0 0 40 40" className="absolute bottom-full left-0 hidden size-10 fill-obsidian xl:block"><path d="M0 0V40H40A40 40 0 0 1 0 0Z" /></svg>
      <svg aria-hidden viewBox="0 0 150 136" className="absolute top-0 left-[calc(100%-1px)] hidden h-34 fill-obsidian xl:block">
        <path d="M0 0H10C34 0 46 8 58 26L108 108C118 126 130 136 150 136H0Z" />
      </svg>
      {children}
    </div>
  );
}
