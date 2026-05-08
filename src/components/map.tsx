"use client";

import Map, { Marker, Popup, NavigationControl } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Development } from "@/lib/types";

interface Props {
  developments: Development[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export function ChicagoMap({ developments, selectedId, onSelect }: Props) {
  const selected = developments.find((d) => d.id === selectedId) ?? null;

  return (
    <Map
      initialViewState={{ longitude: -87.6298, latitude: 41.8781, zoom: 11 }}
      mapStyle="https://tiles.openfreemap.org/styles/positron"
      style={{ width: "100%", height: "100%" }}
      onClick={() => onSelect(null)}
    >
      <NavigationControl position="top-right" />
      {developments.map((d) => {
        const isNew = d.type.includes("NEW");
        return (
          <Marker
            key={d.id}
            longitude={d.lng}
            latitude={d.lat}
            anchor="center"
            onClick={(e) => {
              e.originalEvent.stopPropagation();
              onSelect(d.id);
            }}
          >
            <div
              className={`h-3 w-3 cursor-pointer rounded-full border-2 border-white shadow ${
                isNew ? "bg-emerald-500" : "bg-amber-500"
              } ${selectedId === d.id ? "ring-2 ring-blue-500 scale-150" : ""}`}
            />
          </Marker>
        );
      })}
      {selected && (
        <Popup
          longitude={selected.lng}
          latitude={selected.lat}
          anchor="bottom"
          onClose={() => onSelect(null)}
          closeOnClick={false}
          offset={12}
          maxWidth="320px"
        >
          <div className="text-xs">
            <div className="font-semibold text-neutral-900">{selected.address || "Unknown address"}</div>
            {selected.cost_usd && (
              <div className="text-neutral-700">${selected.cost_usd.toLocaleString()}</div>
            )}
            <div className="mt-1 text-neutral-500">{selected.type.replace("PERMIT - ", "")}</div>
            {selected.description && (
              <div className="mt-1 max-h-24 overflow-y-auto text-neutral-600">{selected.description}</div>
            )}
          </div>
        </Popup>
      )}
    </Map>
  );
}
