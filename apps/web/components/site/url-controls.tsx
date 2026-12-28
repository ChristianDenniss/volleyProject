"use client";

import { useEffect, useRef, useState } from "react";
import { useListQuery } from "@/hooks/use-list-query";
import { MAX_SCHEDULE_RANGE_DAYS, shiftUtcDay } from "@/lib/schedule-dates";
import {
  ClearFiltersButton,
  FilterSelect,
  Pagination,
  SearchBar,
  type FilterOption,
} from "./controls";

const SEARCH_DEBOUNCE_MS = 300;

export function UrlSearchBar({
  paramKey = "q",
  placeholder,
  className,
}: {
  paramKey?: string;
  placeholder?: string;
  className?: string;
}) {
  const { get, setParams } = useListQuery();
  const fromUrl = get(paramKey);
  const [value, setValue] = useState(fromUrl);
  const latest = useRef(fromUrl);

  useEffect(() => {
    if (fromUrl !== latest.current) {
      latest.current = fromUrl;
      setValue(fromUrl);
    }
  }, [fromUrl]);

  useEffect(() => {
    if (value === latest.current) return;

    const timer = setTimeout(() => {
      latest.current = value;
      setParams({ [paramKey]: value === "" ? null : value });
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [value, paramKey, setParams]);

  return (
    <SearchBar
      value={value}
      onSearch={setValue}
      {...(placeholder === undefined ? {} : { placeholder })}
      {...(className === undefined ? {} : { className })}
    />
  );
}

export function UrlFilterSelect({
  id,
  label,
  paramKey,
  options,
  placeholder,
  className,
}: {
  id: string;
  label: string;
  paramKey: string;
  options: FilterOption[];
  placeholder?: string;
  className?: string;
}) {
  const { get, setParams } = useListQuery();

  return (
    <FilterSelect
      id={id}
      label={label}
      value={get(paramKey)}
      onChange={(value) => setParams({ [paramKey]: value === "" ? null : value })}
      options={options}
      {...(placeholder === undefined ? {} : { placeholder })}
      {...(className === undefined ? {} : { className })}
    />
  );
}

export function UrlPagination({
  totalPages,
  variant = "default",
}: {
  totalPages: number;
  variant?: "default" | "compact";
}) {
  const { page, setPage } = useListQuery();
  if (totalPages <= 1) return null;

  return (
    <Pagination
      currentPage={Math.min(page, totalPages)}
      totalPages={totalPages}
      onPageChange={setPage}
      variant={variant}
    />
  );
}

const dateInputClass =
  "h-10 min-w-[9.5rem] rounded-xs border border-rvl-line bg-transparent px-3 font-mono text-[0.78rem] uppercase tracking-[0.08em] text-rvl-ink transition-colors hover:border-rvl-line-strong focus-visible:border-rvl-accent-soft focus-visible:outline-none";

function isUsableDay(value: string) {
  return /^(19|2\d)\d{2}-\d{2}-\d{2}$/.test(value);
}

export function UrlDateRange({ id, from, to }: { id: string; from: string; to: string }) {
  const { setParams } = useListQuery();
  const [range, setRange] = useState({ from, to });

  useEffect(() => {
    setRange({ from, to });
  }, [from, to]);

  const change = (key: "from" | "to", value: string) => {
    const next = { ...range, [key]: value };
    setRange(next);
    if (!isUsableDay(next.from) || !isUsableDay(next.to)) return;
    if (next.from > next.to) {
      if (key === "from") next.to = value;
      else next.from = value;
    }
    const span = MAX_SCHEDULE_RANGE_DAYS - 1;
    if (next.to > shiftUtcDay(next.from, span)) {
      if (key === "from") next.to = shiftUtcDay(next.from, span);
      else next.from = shiftUtcDay(next.to, -span);
    }
    setRange(next);
    setParams(next);
  };

  return (
    <>
      {(
        [
          ["from", "From", range.from],
          ["to", "To", range.to],
        ] as const
      ).map(([key, label, value]) => (
        <div key={key} className="flex flex-col gap-1.5">
          <label
            htmlFor={`${id}-${key}`}
            className="font-mono text-[0.58rem] uppercase tracking-[0.22em] text-rvl-dim"
          >
            {label}
          </label>
          <input
            id={`${id}-${key}`}
            type="date"
            value={value}
            onChange={(event) => change(key, event.target.value)}
            onBlur={() => {
              if (!isUsableDay(value)) setRange({ from, to });
            }}
            className={dateInputClass}
          />
        </div>
      ))}
    </>
  );
}

export function UrlClearFilters({ keys }: { keys: string[] }) {
  const { get, clear } = useListQuery();
  const active = keys.some((key) => get(key) !== "");
  if (!active) return null;

  return <ClearFiltersButton onClick={() => clear(keys)} />;
}
