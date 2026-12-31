import { useRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { useFittingPrimaryNavCount } from "@/hooks/use-fitting-primary-nav-count";

function stubBox(element: Element, width: number) {
  Object.defineProperty(element, "clientWidth", { configurable: true, value: width });
  element.getBoundingClientRect = () =>
    ({
      width,
      height: 40,
      top: 0,
      left: 0,
      bottom: 40,
      right: width,
      x: 0,
      y: 0,
      toJSON() {
        return {};
      },
    }) as DOMRect;
}

function Harness({
  itemCount,
  gapPx,
}: {
  itemCount: number;
  gapPx: number;
}) {
  const slotRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLUListElement>(null);
  const trailingRef = useRef<HTMLDivElement>(null);
  const count = useFittingPrimaryNavCount({
    slotRef,
    measureRef,
    trailingRef,
    itemCount,
    gapPx,
  });

  return (
    <div>
      <div ref={slotRef} data-testid="slot" />
      <ul ref={measureRef} data-testid="measure">
        {Array.from({ length: itemCount }, (_, index) => (
          <li key={index} data-testid={`item-${index}`} />
        ))}
      </ul>
      <div ref={trailingRef} data-testid="trailing" />
      <span data-testid="count">{count}</span>
    </div>
  );
}

describe("useFittingPrimaryNavCount", () => {
  const originalResizeObserver = globalThis.ResizeObserver;

  afterEach(() => {
    globalThis.ResizeObserver = originalResizeObserver;
  });

  it("keeps trailing More in view and drops items that would overflow", () => {
    const observers: ResizeObserverCallback[] = [];
    globalThis.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        observers.push(callback);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as typeof ResizeObserver;

    render(<Harness itemCount={4} gapPx={4} />);

    stubBox(screen.getByTestId("slot"), 300);
    stubBox(screen.getByTestId("trailing"), 80);
    stubBox(screen.getByTestId("item-0"), 100);
    stubBox(screen.getByTestId("item-1"), 100);
    stubBox(screen.getByTestId("item-2"), 100);
    stubBox(screen.getByTestId("item-3"), 100);

    act(() => {
      observers[0]?.([], {} as ResizeObserver);
    });

    // 80 trailing + 104 + 104 = 288, next 104 would be 392 > 300
    expect(screen.getByTestId("count").textContent).toBe("2");
  });
});
