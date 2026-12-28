"use client";

import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { PieceScene } from "./pieces/scene";

export type Showpiece = { id: string; name: string; tracks: string; value: string };

type Props = { pieces: Showpiece[]; title: React.ReactNode; children: React.ReactNode };

/** The hero: pieces standing in a ring, the front one in a card. Drag, tap, use the arrows or pick from the list. */
export function PieceCarousel({ pieces, title, children }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const floor = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const scene = useRef<PieceScene>(null);
  const [index, setIndex] = useState(0);
  const [flat, setFlat] = useState(false);
  const piece = pieces[index];

  useEffect(() => {
    const stop = new AbortController();
    const ids = pieces.map(({ id }) => id);
    import("./pieces/scene")
      .then(async ({ showPieces }) => {
        if (stop.signal.aborted || !canvas.current || !floor.current || !card.current) return;
        scene.current = await showPieces({ canvas: canvas.current, floor: floor.current, card: card.current, ids, onTurn: setIndex }, stop.signal);
      })
      // No WebGL: a still picture of each piece takes the scene's place
      .catch(() => !stop.signal.aborted && setFlat(true));
    return () => {
      stop.abort();
      scene.current = null;
    };
  }, [pieces]);

  const turn = (steps: number) => {
    if (scene.current) scene.current.turn(steps);
    else setIndex((index + steps + pieces.length) % pieces.length);
  };
  /** The short way round to a piece */
  const show = (next: number) => {
    const ahead = (next - index + pieces.length) % pieces.length;
    turn(ahead > pieces.length / 2 ? ahead - pieces.length : ahead);
  };
  const arrow = "slab grid size-11 shrink-0 place-items-center rounded-full transition duration-200 hover:brightness-150 active:scale-95";

  return (
    <section
      data-hero
      className="relative isolate m-3 flex min-h-[calc(100svh-1.5rem)] flex-col gap-y-7 overflow-hidden rounded-xl border border-rim px-5 pt-22 pb-5 sm:px-8 lg:grid lg:h-[calc(100svh-1.5rem)] lg:max-h-[68rem] lg:min-h-[41rem] lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-5 lg:gap-y-0 lg:px-9 lg:pt-24 lg:pb-9"
    >
      {/* Between the card's back and its caption, so the piece stands out of the card */}
      <canvas ref={canvas} aria-hidden className="absolute inset-0 z-10 size-full cursor-grab touch-pan-y active:cursor-grabbing" />

      <div className="pointer-events-none relative z-20">{title}</div>
      <div className="pointer-events-none relative z-20 lg:col-start-3 lg:row-start-2 lg:self-end lg:justify-self-end">{children}</div>

      <div
        ref={card} role="group" aria-label="Example pieces"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") turn(-1);
          if (event.key === "ArrowRight") turn(1);
        }}
        className="front-card flex min-h-[25rem] w-full max-w-[25rem] flex-1 flex-col self-center rounded-[1.25rem] p-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-full lg:min-h-0 lg:w-[18rem] xl:w-[25rem]"
      >
        <div ref={floor} className="well pointer-events-none grid min-h-0 flex-1 place-items-center overflow-hidden rounded-[0.8rem]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {flat && <img src={`/pieces/${piece.id}.webp`} alt="" className="h-full max-h-96 object-contain" />}
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/pieces/${piece.id}.webp`} alt="" className="h-72 object-contain" />
          </noscript>
        </div>
        <div className="relative z-20 flex items-center justify-between gap-3 px-2 pt-4 pb-3">
          <button type="button" aria-label="Previous piece" onClick={() => turn(-1)} className={arrow}><ChevronLeft size={20} strokeWidth={1.75} /></button>
          <div aria-live="polite" className="min-w-0 text-center">
            <p key={piece.id} className="animate-fade text-lg leading-snug font-medium">{piece.name}</p>
            <p className="mb-1 font-mono text-xs leading-relaxed text-soft lg:hidden">{piece.tracks}</p>
            <p className="text-sm text-soft">Example value <span className="text-ivory">{piece.value}</span></p>
          </div>
          <button type="button" aria-label="Next piece" onClick={() => turn(1)} className={arrow}><ChevronRight size={20} strokeWidth={1.75} /></button>
        </div>
      </div>

      <div className="pointer-events-none relative z-20 hidden self-end lg:col-start-1 lg:row-start-2 lg:block">
        <ul className="pointer-events-auto w-fit border-l border-rim pl-4">
          {pieces.map(({ id, name, tracks }, at) => (
            <li key={id}>
              <button
                type="button" aria-current={at === index || undefined} onClick={() => show(at)}
                className={clsx("block py-0.5 text-left text-lg leading-snug tracking-tight transition-colors duration-300", at === index ? "text-ivory" : "text-dim hover:text-soft")}
              >
                {name}
              </button>
              {at === index && <p className="animate-fade pb-1.5 font-mono text-xs leading-relaxed text-soft">{tracks}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
