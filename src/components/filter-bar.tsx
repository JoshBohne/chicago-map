"use client";

import type { Filters } from "@/lib/types";

interface Props {
  filters: Filters;
  onChange: (next: Filters) => void;
}

const COST_OPTIONS = [
  { label: "$500K+", value: 500_000 },
  { label: "$1M+", value: 1_000_000 },
  { label: "$5M+", value: 5_000_000 },
  { label: "$10M+", value: 10_000_000 },
];

export function FilterBar({ filters, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs">
      <div className="flex items-center gap-1 rounded-md border border-neutral-200 bg-white p-0.5">
        {COST_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange({ ...filters, minCost: opt.value })}
            className={`rounded px-2 py-1 transition-colors ${
              filters.minCost === opt.value
                ? "bg-neutral-900 text-white"
                : "text-neutral-600 hover:bg-neutral-100"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-1.5 text-neutral-700">
        <input
          type="checkbox"
          checked={filters.showNew}
          onChange={(e) => onChange({ ...filters, showNew: e.target.checked })}
          className="h-3.5 w-3.5 accent-emerald-500"
        />
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          New construction
        </span>
      </label>
      <label className="flex items-center gap-1.5 text-neutral-700">
        <input
          type="checkbox"
          checked={filters.showRenovation}
          onChange={(e) => onChange({ ...filters, showRenovation: e.target.checked })}
          className="h-3.5 w-3.5 accent-amber-500"
        />
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-amber-500" />
          Renovation
        </span>
      </label>
    </div>
  );
}
