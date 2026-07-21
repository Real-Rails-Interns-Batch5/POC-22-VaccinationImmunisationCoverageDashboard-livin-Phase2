"use client";

import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { RegionData } from "@/app/lib/mock-dashboard-data";

function getColor(value: number) {
  if (value >= 93) return "#38BDF8";
  if (value >= 90) return "#818CF8";
  if (value >= 86) return "#F59E0B";
  return "#F43F5E";
}

export function LeafletMap({ regions, selectedYear }: { regions: RegionData[]; selectedYear: string }) {
  return (
    <div className="h-[420px] w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/70">
      <MapContainer center={[24.8, 46.5]} zoom={5} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {regions.map((region) => {
          const value = region.coverageByYear[selectedYear] ?? region.coverage;
          return (
            <CircleMarker
              key={region.id}
              center={[region.lat, region.lng] as LatLngExpression}
              radius={18 + Math.round(value / 10)}
              pathOptions={{ color: getColor(value), fillColor: getColor(value), fillOpacity: 0.7, weight: 2 }}
            >
              <Popup>
                <div className="text-sm text-slate-900">
                  <p className="font-semibold">{region.name}</p>
                  <p>Coverage: {value.toFixed(1)}%</p>
                  <p>Missed doses: {region.missedDoses}%</p>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
