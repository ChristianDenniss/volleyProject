"use client";

import { useLayoutEffect, useState, type RefObject } from "react";

export function useFittingPrimaryNavCount({
  slotRef,
  measureRef,
  trailingRef,
  itemCount,
  gapPx = 2,
}: {
  slotRef: RefObject<HTMLElement | null>;
  measureRef: RefObject<HTMLElement | null>;
  trailingRef: RefObject<HTMLElement | null>;
  itemCount: number;
  gapPx?: number;
}) {
  const [count, setCount] = useState(itemCount);

  useLayoutEffect(() => {
    const slot = slotRef.current;
    const measure = measureRef.current;
    const trailing = trailingRef.current;
    if (!slot || !measure || !trailing) return;

    const measureFit = () => {
      const available = slot.clientWidth;
      if (available <= 0) return;

      let used = Math.ceil(trailing.getBoundingClientRect().width);
      let fit = 0;
      for (const node of measure.children) {
        used += Math.ceil(node.getBoundingClientRect().width) + gapPx;
        if (used > available) break;
        fit += 1;
      }
      setCount(Math.min(fit, itemCount));
    };

    measureFit();

    const observer = new ResizeObserver(measureFit);
    observer.observe(slot);
    observer.observe(measure);
    observer.observe(trailing);

    return () => observer.disconnect();
  }, [gapPx, itemCount, measureRef, slotRef, trailingRef]);

  return count;
}
