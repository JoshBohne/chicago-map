"use client";

import { useEffect, useMemo, useState } from "react";
import { ChicagoMap } from "@/components/map";
import { SidePanel } from "@/components/side-panel";
import { FilterBar } from "@/components/filter-bar";
import type { DevelopmentsFile, Filters } from "@/lib/types";

const DEFAULT_FILTERS: Filters = {
  minCost: 500_000,
  showNew: true,
  showRenovation: true,
};

export default function HomePage() {
  const [data, setData] = useState<DevelopmentsFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  useEffect(() => {
    fetch("/data/developments.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(`Status ${r.status}`)))
      .then((d: DevelopmentsFile) => setData(d))
      .catch((e) => setError(String(e)));
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.developments.filter((d) => {
      if ((d.cost_usd ?? 0) < filters.minCost) return false;
      const isNew = d.type.includes("NEW");
      const isReno = d.type.includes("RENOVATION");
      if (isNew && !filters.showNew) return false;
      if (isReno && !filters.showRenovation) return false;
      return true;
    });
  }, [data, filters]);

  return (
    <div className="flex h-screen flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 bg-white px-4 py-3">
        <div>
          <h1 className="text-base font-semibold tracking-tight text-neutral-900">
            Chicago Living Map
          </h1>
          <p className="text-xs text-neutral-500">
            {error
              ? "Could not load data"
              : data
              ? `${filtered.length.toLocaleString()} of ${data.count.toLocaleString()} developments • updated ${new Date(
                  data.generatedAt,
                ).toLocaleDateString()}`
              : "Loading…"}
          </p>
        </div>
        <FilterBar filters={filters} onChange={setFilters} />
      </header>
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-96 shrink-0 overflow-y-auto border-r border-neutral-200 bg-white">
          {error ? (
            <div className="p-6 text-sm text-red-600">
              <p className="font-medium">Couldn&apos;t load developments.json</p>
              <p className="mt-2 text-neutral-600">
                Run <code className="rounded bg-neutral-100 px-1">pnpm ingest</code> to fetch data
                from the Chicago Data Portal.
              </p>
            </div>
          ) : (
            <SidePanel
              developments={filtered}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          )}
        </aside>
        <main className="relative flex-1">
          <ChicagoMap
            developments={filtered}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </main>
      </div>
    </div>
  );
}
