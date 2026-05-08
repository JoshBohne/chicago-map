"use client";

import { useEffect, useRef } from "react";
import {
  Map,
  MapMarker,
  MarkerContent,
  MapPopup,
  MapControls,
  type MapRef,
} from "@/components/ui/map";
import type { Development } from "@/lib/types";

const OPENFREEMAP_POSITRON = "https://tiles.openfreemap.org/styles/positron";

interface Props {
  developments: Development[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export function ChicagoMap({ developments, selectedId, onSelect }: Props) {
  const mapRef = useRef<MapRef>(null);
  const selected = developments.find((d) => d.id === selectedId) ?? null;

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const handleClick = () => onSelect(null);
    map.on("click", handleClick);
    return () => {
      map.off("click", handleClick);
    };
  }, [onSelect]);

  return (
    <Map
      ref={mapRef}
      center={[-87.6298, 41.8781]}
      zoom={11}
      styles={{ light: OPENFREEMAP_POSITRON, dark: OPENFREEMAP_POSITRON }}
      className="h-full w-full"
    >
      <MapControls position="top-right" />
      {developments.map((d) => {
        const isNew = d.type.includes("NEW");
        return (
          <MapMarker
            key={d.id}
            longitude={d.lng}
            latitude={d.lat}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(d.id);
            }}
          >
            <MarkerContent>
              <div
                className={`h-3 w-3 rounded-full border-2 border-white shadow ${
                  isNew ? "bg-emerald-500" : "bg-amber-500"
                } ${selectedId === d.id ? "ring-2 scale-150 ring-blue-500" : ""}`}
              />
            </MarkerContent>
          </MapMarker>
        );
      })}
      {selected && (
        <MapPopup
          longitude={selected.lng}
          latitude={selected.lat}
          offset={12}
          maxWidth="320px"
          closeButton
          onClose={() => onSelect(null)}
        >
          <div className="text-xs">
            <div className="font-semibold">
              {selected.address || "Unknown address"}
            </div>
            {selected.cost_usd && (
              <div className="text-muted-foreground">
                ${selected.cost_usd.toLocaleString()}
              </div>
            )}
            <div className="text-muted-foreground mt-1">
              {selected.type.replace("PERMIT - ", "")}
            </div>
            {selected.description && (
              <div className="mt-1 max-h-24 overflow-y-auto">
                {selected.description}
              </div>
            )}
          </div>
        </MapPopup>
      )}
    </Map>
  );
}
