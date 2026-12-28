"use client";

import { useEffect, useRef, useState } from "react";
import { FrontCard, IndexList, Showcase } from "../showcase";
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
  const show = (id: string) => {
    const next = pieces.findIndex((entry) => entry.id === id);
    const ahead = (next - index + pieces.length) % pieces.length;
    turn(ahead > pieces.length / 2 ? ahead - pieces.length : ahead);
  };

  return (
    <Showcase>
      {/* Between the card's back and its caption, so the piece stands out of the card */}
      <canvas ref={canvas} aria-hidden className="absolute inset-0 z-10 size-full cursor-grab touch-pan-y active:cursor-grabbing" />

      <div className="pointer-events-none relative z-20">{title}</div>
      <div className="pointer-events-none relative z-20 lg:col-start-3 lg:row-start-2 lg:self-end lg:justify-self-end">{children}</div>

      <FrontCard
        ref={card} label="Example pieces" turn={turn}
        caption={
          <>
            <p key={piece.id} className="animate-fade text-lg leading-snug font-medium">{piece.name}</p>
            <p className="mb-1 font-mono text-xs leading-relaxed text-soft lg:hidden">{piece.tracks}</p>
            <p className="text-sm text-soft">Example value <span className="text-ivory">{piece.value}</span></p>
          </>
        }
      >
        <div ref={floor} className="well pointer-events-none grid min-h-0 flex-1 place-items-center overflow-hidden rounded-well">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {flat && <img src={`/pieces/${piece.id}.webp`} alt="" className="h-full max-h-96 object-contain" />}
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/pieces/${piece.id}.webp`} alt="" className="h-72 object-contain" />
          </noscript>
        </div>
      </FrontCard>

      <div className="pointer-events-none relative z-20 hidden self-end lg:col-start-1 lg:row-start-2 lg:block">
        <IndexList className="pointer-events-auto w-fit" entries={pieces.map(({ id, name, tracks }) => ({ id, name, detail: tracks }))} current={piece.id} onPick={show} />
      </div>
    </Showcase>
  );
}
