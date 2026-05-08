"use client";

import type { Development } from "@/lib/types";

interface Props {
  developments: Development[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

function formatCost(cost: number | null) {
  if (!cost) return "—";
  if (cost >= 1_000_000) return `$${(cost / 1_000_000).toFixed(1)}M`;
  return `$${(cost / 1000).toFixed(0)}K`;
}

function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function SidePanel({ developments, selectedId, onSelect }: Props) {
  if (developments.length === 0) {
    return (
      <div className="p-6 text-sm text-neutral-500">
        No developments match the current filters.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-neutral-200">
      {developments.map((d) => {
        const isNew = d.type.includes("NEW");
        const active = d.id === selectedId;
        return (
          <li key={d.id}>
            <button
              type="button"
              onClick={() => onSelect(d.id)}
              className={`w-full px-4 py-3 text-left transition-colors ${
                active ? "bg-blue-50" : "hover:bg-neutral-100"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        isNew ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                    />
                    <span className="truncate text-sm font-medium text-neutral-900">
                      {d.address || "Unknown address"}
                    </span>
                  </div>
                  {d.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-neutral-600">{d.description}</p>
                  )}
                  <div className="mt-1 flex items-center gap-2 text-xs text-neutral-500">
                    <span>{formatCost(d.cost_usd)}</span>
                    {d.ward != null && <span>• Ward {d.ward}</span>}
                    {d.issued_at && <span>• {formatDate(d.issued_at)}</span>}
                  </div>
                </div>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
