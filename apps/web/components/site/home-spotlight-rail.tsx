"use client";

import { useEffect, useRef, useState } from "react";
import { SiteLink as Link } from "./site-link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type SpotlightCard =
  | {
      kind: "article";
      href: string;
      title: string;
      imageUrl: string;
      date: string;
      fresh?: boolean;
    }
  | {
      kind: "stat";
      href: string;
      title: string;
      value: number;
      name: string;
    };

const cardSizeClass =
  "aspect-4/5 w-[8.75rem] sm:aspect-3/4 sm:w-[12.5rem] md:w-[15.5rem]";

function Card({ card }: { card: SpotlightCard }) {
  if (card.kind === "article") {
    return (
      <Link
        href={card.href}
        draggable={false}
        onDragStart={(event) => event.preventDefault()}
        className={cn(
          "relative block shrink-0 snap-start overflow-hidden border border-rvl-line no-underline",
          cardSizeClass,
        )}
      >
        <img
          src={card.imageUrl}
          alt=""
          draggable={false}
          className="pointer-events-none absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/25 to-transparent" />
        {card.fresh ? (
          <span className="absolute top-2 right-2 bg-rvl-accent-bg px-1.5 py-0.5 font-mono text-[0.52rem] font-bold uppercase tracking-[0.14em] text-rvl-on-accent sm:top-3 sm:right-3 sm:px-2 sm:text-[0.58rem]">
            New
          </span>
        ) : null}
        <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-4">
          <h3 className="m-0 line-clamp-3 text-[0.78rem] font-bold leading-snug text-white sm:text-[1.02rem] sm:leading-tight">
            {card.title}
          </h3>
          <span className="mt-1.5 block font-mono text-[0.54rem] uppercase tracking-[0.12em] text-white/70 sm:mt-2 sm:text-[0.62rem]">
            {card.date}
          </span>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={card.href}
      draggable={false}
      onDragStart={(event) => event.preventDefault()}
      className={cn(
        "relative flex shrink-0 snap-start flex-col justify-end overflow-hidden border border-rvl-line bg-rvl-ink no-underline",
        cardSizeClass,
      )}
    >
      <img
        src="/images/blue_texture_strip.png"
        alt=""
        draggable={false}
        className="pointer-events-none absolute inset-0 size-full object-cover opacity-40"
      />
      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent" />
      <div className="relative p-2.5 sm:p-4">
        <span className="font-mono text-[0.54rem] font-bold uppercase tracking-[0.16em] text-rvl-accent-bg sm:text-[0.62rem] sm:tracking-[0.2em]">
          {card.title}
        </span>
        <div className="mt-2 font-mono text-[1.85rem] font-bold leading-none tracking-[-0.045em] tabular-nums text-rvl-accent-bg sm:mt-3 sm:text-[2.6rem]">
          {card.value}
        </div>
        <div className="mt-1.5 text-[0.78rem] font-semibold text-white/90 sm:mt-2 sm:text-[0.95rem]">
          {card.name}
        </div>
      </div>
    </Link>
  );
}

export function HomeSpotlightRail({ cards }: { cards: SpotlightCard[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const hasCards = cards.length > 0;

  useEffect(() => {
    const node = scroller.current;
    if (!hasCards || !node) return;

    let dragging = false;
    let moved = false;
    let startX = 0;
    let startScrollLeft = 0;

    const onMouseDown = (event: MouseEvent) => {
      if (event.button !== 0) return;
      dragging = true;
      moved = false;
      startX = event.clientX;
      startScrollLeft = node.scrollLeft;
    };

    const onMouseMove = (event: MouseEvent) => {
      if (!dragging) return;
      const deltaX = event.clientX - startX;
      if (!moved && Math.abs(deltaX) < 6) return;
      if (!moved) {
        moved = true;
        node.style.scrollSnapType = "none";
        setIsDragging(true);
      }
      event.preventDefault();
      node.scrollLeft = startScrollLeft - deltaX;
    };

    const onMouseUp = () => {
      if (!dragging) return;
      dragging = false;
      if (!moved) return;
      node.style.removeProperty("scroll-snap-type");
      setIsDragging(false);
      setTimeout(() => {
        moved = false;
      }, 0);
    };

    const onClickCapture = (event: MouseEvent) => {
      if (!moved || !node.contains(event.target as Node)) return;
      event.preventDefault();
      event.stopPropagation();
      moved = false;
    };

    node.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("click", onClickCapture, true);

    return () => {
      node.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("click", onClickCapture, true);
      node.style.removeProperty("scroll-snap-type");
    };
  }, [hasCards]);

  if (cards.length === 0) return null;

  const scrollBy = (direction: -1 | 1) => {
    const node = scroller.current;
    if (!node) return;
    node.scrollBy({ left: direction * (node.clientWidth * 0.7), behavior: "smooth" });
  };

  return (
    <section
      className="relative z-20 -mt-20 pb-4 sm:-mt-32 sm:pb-6"
      aria-label="Latest from the league"
    >
      <div className="pointer-events-none absolute inset-y-0 right-4 z-10 hidden items-center md:flex">
        <button
          type="button"
          aria-label="Scroll spotlight right"
          onClick={() => scrollBy(1)}
          className="pointer-events-auto flex size-10 cursor-pointer items-center justify-center border border-rvl-line bg-rvl-ground text-rvl-ink"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>
      <button
        type="button"
        aria-label="Scroll spotlight left"
        onClick={() => scrollBy(-1)}
        className={cn(
          "absolute top-1/2 left-4 z-10 hidden size-10 -translate-y-1/2 cursor-pointer",
          "items-center justify-center border border-rvl-line bg-rvl-ground text-rvl-ink md:flex",
        )}
      >
        <ChevronLeft className="size-5" />
      </button>

      <div
        ref={scroller}
        className={cn(
          "no-scrollbar flex w-full min-w-0 snap-x snap-mandatory select-none gap-2 overflow-x-auto overscroll-x-contain scroll-px-5 px-5 pb-2 sm:scroll-px-8 sm:gap-4 sm:px-8 xl:scroll-px-14 xl:px-14",
          isDragging ? "cursor-grabbing" : "cursor-grab",
        )}
      >
        {cards.map((card) => (
          <Card key={`${card.kind}-${card.href}-${card.title}`} card={card} />
        ))}
      </div>
    </section>
  );
}
