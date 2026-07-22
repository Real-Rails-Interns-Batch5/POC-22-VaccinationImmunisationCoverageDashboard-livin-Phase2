"use client";

import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { RegionData } from "@/app/lib/mock-dashboard-data";

function getColor(value: number) {
  if (value >= 93) return "#FBBF24";
  if (value >= 90) return "#F59E0B";
  if (value >= 86) return "#F59E0B";
  return "#F43F5E";
}

export function LeafletMap({ regions, selectedYear, onMarkerClick, onPopupButtonClick }: { regions: RegionData[]; selectedYear: string; onMarkerClick?: (region: RegionData) => void; onPopupButtonClick?: (region: RegionData) => void }) {
  function ZoomControls() {
    const map = useMap();
    return (
      <div className="fixed top-16 left-6 z-40 flex flex-col gap-1">
        <button
          onClick={() => map.zoomIn()}
          className="w-10 h-10 rounded-md bg-slate-800/70 text-white flex items-center justify-center shadow"
          aria-label="zoom in"
        >
          +
        </button>
        <button
          onClick={() => map.zoomOut()}
          className="w-10 h-10 rounded-md bg-slate-800/70 text-white flex items-center justify-center shadow"
          aria-label="zoom out"
        >
          −
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen w-full overflow-hidden relative">
      <MapContainer center={[24.8, 46.5]} zoom={5} scrollWheelZoom={false} zoomControl={false} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://carto.com/attributions">CartoDB</a> &amp; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <ZoomControls />
        {regions.map((region) => {
          const value = region.coverageByYear[selectedYear] ?? region.coverage;
          return (
            <CircleMarker
              key={region.id}
              center={[region.lat, region.lng] as LatLngExpression}
              radius={18 + Math.round(value / 10)}
              pathOptions={{ color: getColor(value), fillColor: getColor(value), fillOpacity: 0.85, weight: 2 }}
              eventHandlers={{
                click: () => onMarkerClick && onMarkerClick(region),
              }}
            >
              <Popup>
                <div className="text-sm text-slate-900">
                  <p className="font-semibold">{region.name}</p>
                  <p>Coverage: {value.toFixed(1)}%</p>
                  <p>Missed doses: {region.missedDoses}%</p>
                  <div className="mt-2">
                    <button
                      onClick={() => onPopupButtonClick && onPopupButtonClick(region)}
                      className="rounded-md bg-slate-800/80 px-3 py-1 text-xs font-semibold text-amber-200"
                    >
                      Open panel
                    </button>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
