import { useEffect, useState } from "react";
import { getMapData } from "../lib/api";
import type { MapZone } from "../lib/mockApi";

export default function LiveMap() {
  const [zones, setZones] = useState<MapZone[]>([]);
  const [selected, setSelected] = useState<MapZone | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchZones = async () => {
      try {
        const result = await getMapData();
        setZones(result);
        setError("");
        // keep selection in sync with fresh data instead of going stale
        setSelected((prev) => {
          if (!prev) return prev;
          return result.find((z) => z.zone_id === prev.zone_id) ?? prev;
        });
      } catch (err) {
        setError("Failed to load map data");
      }
    };

    fetchZones();
    const interval = setInterval(fetchZones, 15000);
    return () => clearInterval(interval);
  }, []);

  const dotColor: Record<MapZone["risk_level"], string> = {
    low: "bg-green-500",
    medium: "bg-yellow-500",
    high: "bg-red-500",
  };

  const ringColor: Record<MapZone["risk_level"], string> = {
    low: "ring-green-500/30",
    medium: "ring-yellow-500/30",
    high: "ring-red-500/40",
  };

  if (error) {
    return <div className="text-red-400">{error}</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Live Map</h1>
      <p className="text-gray-400 text-sm mb-6">
        Real-time venue map showing crowd positions and density zones
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 border border-gray-800 rounded-xl bg-gray-900 p-4">
          <div className="relative w-full aspect-video bg-gray-950 rounded-lg border border-gray-800 overflow-hidden">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #374151 1px, transparent 1px), linear-gradient(to bottom, #374151 1px, transparent 1px)",
                backgroundSize: "40px 40px",
              }}
            />

            {zones.map((zone) => (
              <button
                key={zone.zone_id}
                onClick={() => setSelected(zone)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full ${dotColor[zone.risk_level]} ring-8 ${ringColor[zone.risk_level]} hover:scale-125 transition cursor-pointer`}
                style={{ left: `%`, top: `%` }}
                title={zone.zone_id}
              />
            ))}
          </div>

          <div className="flex gap-4 mt-4 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500" /> Low
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-yellow-500" /> Medium
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500" /> High
            </span>
          </div>
        </div>

        <div className="border border-gray-800 rounded-xl bg-gray-900 p-5">
          <h2 className="text-lg font-semibold mb-4">Zone Detail</h2>
          {selected ? (
            <div>
              <p className="text-xl font-bold mb-1">{selected.zone_id}</p>
              <p className="text-sm text-gray-400 mb-4">
                Density: {selected.density.toFixed(1)} ppl/m²
              </p>
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                  selected.risk_level === "high"
                    ? "bg-red-950/50 text-red-400 border border-red-900"
                    : selected.risk_level === "medium"
                    ? "bg-yellow-950/50 text-yellow-400 border border-yellow-900"
                    : "bg-green-950/50 text-green-400 border border-green-900"
                }`}
              >
                {selected.risk_level.toUpperCase()} RISK
              </span>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">
              Click a marker on the map to see zone details.
            </p>
          )}

          <div className="mt-6 pt-4 border-t border-gray-800">
            <h3 className="text-sm font-semibold text-gray-300 mb-2">All Zones</h3>
            <div className="space-y-1">
              {zones.map((zone) => (
                <button
                  key={zone.zone_id}
                  onClick={() => setSelected(zone)}
                  className="w-full text-left px-2 py-1.5 rounded-lg text-sm text-gray-300 hover:bg-gray-800 flex items-center justify-between"
                >
                  <span>{zone.zone_id}</span>
                  <span className={`w-2 h-2 rounded-full ${dotColor[zone.risk_level]}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
