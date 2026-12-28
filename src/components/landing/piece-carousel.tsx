"use client";

import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { PieceScene } from "./pieces/scene";

export type Showpiece = { id: string; name: string; tracks: string; value: string };

/** The hero: pieces standing in a ring. Drag, tap or use the arrows to turn through them. */
export function PieceCarousel({ pieces, children }: { pieces: Showpiece[]; children: React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const floor = useRef<HTMLDivElement>(null);
  const scene = useRef<PieceScene>(null);
  const [index, setIndex] = useState(0);
  const [flat, setFlat] = useState(false);
  const piece = pieces[index];

  useEffect(() => {
    const stop = new AbortController();
    const ids = pieces.map(({ id }) => id);
    import("./pieces/scene")
      .then(async ({ showPieces }) => {
        if (stop.signal.aborted || !canvas.current || !floor.current) return;
        scene.current = await showPieces({ canvas: canvas.current, floor: floor.current, ids, onTurn: setIndex }, stop.signal);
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
  const arrow = "grid size-11 shrink-0 place-items-center rounded-full bg-white/10 transition duration-200 hover:bg-white/20 active:scale-95";

  return (
    <section data-hero className="relative flex h-svh max-h-[70rem] min-h-[44rem] flex-col overflow-hidden">
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/4 bg-[radial-gradient(38%_46%_at_50%_52%,rgb(255_255_255/0.13),transparent),radial-gradient(52%_16%_at_50%_86%,rgb(255_255_255/0.2),transparent)]" />
      <canvas
        ref={canvas} aria-hidden
        className="absolute inset-0 size-full cursor-grab touch-pan-y [mask-image:linear-gradient(#000_88%,transparent)] active:cursor-grabbing"
      />
      <div className="pointer-events-none relative px-5 pt-24 text-center sm:pt-28 lg:pt-32">{children}</div>

      <div ref={floor} className="pointer-events-none relative mt-4 grid min-h-0 flex-1 place-items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {flat && <img src={`/pieces/${piece.id}.webp`} alt="" className="h-full max-h-96 object-contain" />}
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/pieces/${piece.id}.webp`} alt="" className="h-72 object-contain" />
        </noscript>
      </div>

      <div className="relative px-3 pb-3 sm:px-10 sm:pb-6">
        <div
          role="group" aria-label="Example pieces"
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") turn(-1);
            if (event.key === "ArrowRight") turn(1);
          }}
          className="glass mx-auto grid max-w-[66rem] grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 rounded-[2rem] p-4 pl-6 md:grid-cols-[1fr_auto_1fr] md:rounded-full md:py-3.5 md:pr-10 md:pl-10"
        >
          <div aria-live="polite" className="min-w-0">
            <p key={piece.id} className="animate-fade truncate text-xl font-light tracking-tight sm:text-2xl">{piece.name}</p>
            <p className="line-clamp-2 min-h-10 text-sm text-soft md:min-h-5">{piece.tracks}</p>
          </div>
          <div className="order-last col-span-2 flex items-center justify-between gap-4 md:order-none md:col-span-1">
            <button type="button" aria-label="Previous piece" onClick={() => turn(-1)} className={arrow}><ChevronLeft size={20} strokeWidth={1.75} /></button>
            <div aria-hidden className="flex items-center gap-1.5">
              {pieces.map(({ id }, at) => (
                <span key={id} className={clsx("h-1.5 rounded-full transition-all duration-300", at === index ? "w-5 bg-ivory" : "w-1.5 bg-white/30")} />
              ))}
            </div>
            <button type="button" aria-label="Next piece" onClick={() => turn(1)} className={arrow}><ChevronRight size={20} strokeWidth={1.75} /></button>
          </div>
          <div className="self-start text-right md:self-auto">
            <p className="text-xl font-light tracking-tight whitespace-nowrap tabular-nums sm:text-2xl">{piece.value}</p>
            <p className="text-sm text-soft">Example value</p>
          </div>
        </div>
      </div>
    </section>
  );
}
