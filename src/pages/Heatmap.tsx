import { useEffect, useState } from "react";
import { getHeatmapData } from "../lib/api";
import type { HeatCell } from "../lib/mockApi";

const ROWS = 8;
const COLS = 12;

function intensityColor(intensity: number): string {
  if (intensity < 0.25) return `rgba(34, 197, 94, ${0.15 + intensity})`;
  if (intensity < 0.5) return `rgba(234, 179, 8, ${0.3 + intensity * 0.5})`;
  if (intensity < 0.75) return `rgba(249, 115, 22, ${0.4 + intensity * 0.5})`;
  return `rgba(239, 68, 68, ${0.5 + intensity * 0.5})`;
}

export default function Heatmap() {
  const [cells, setCells] = useState<HeatCell[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCells = async () => {
      try {
        const result = await getHeatmapData();
        setCells(result);
        setError("");
      } catch (err) {
        setError("Failed to load heatmap data");
      }
    };

    fetchCells();
    const interval = setInterval(fetchCells, 15000);
    return () => clearInterval(interval);
  }, []);

  if (error) {
    return <div className="text-red-400">{error}</div>;
  }

  if (cells.length === 0) {
    return <div className="text-gray-400">Loading heatmap...</div>;
  }

  const maxIntensity = Math.max(...cells.map((c) => c.intensity));
  const hottestCell = cells.find((c) => c.intensity === maxIntensity);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Heatmap</h1>
      <p className="text-gray-400 text-sm mb-6">
        Crowd density heatmap across the venue over time
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 border border-gray-800 rounded-xl bg-gray-900 p-4">
          <div
            className="grid gap-1 w-full aspect-[3/2]"
            style={{
              gridTemplateColumns: `repeat(${COLS}, 1fr)`,
              gridTemplateRows: `repeat(${ROWS}, 1fr)`,
            }}
          >
            {cells.map((cell) => (
              <div
                key={`-`}
                className="rounded-sm transition-colors duration-500"
                style={{ backgroundColor: intensityColor(cell.intensity) }}
                title={`Intensity: ${(cell.intensity * 100).toFixed(0)}%`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3 mt-4 text-xs text-gray-400">
            <span>Low</span>
            <div className="flex-1 h-2 rounded-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500" />
            <span>High</span>
          </div>
        </div>

        <div className="border border-gray-800 rounded-xl bg-gray-900 p-5">
          <h2 className="text-lg font-semibold mb-4">Summary</h2>
          <div className="space-y-4">
            <div>
              <p className="text-gray-400 text-sm mb-1">Peak Intensity</p>
              <p className="text-3xl font-bold text-red-400">
                {(maxIntensity * 100).toFixed(0)}%
              </p>
            </div>
            {hottestCell && (
              <div>
                <p className="text-gray-400 text-sm mb-1">Hotspot Location</p>
                <p className="text-lg font-medium">
                  Grid ({hottestCell.row}, {hottestCell.col})
                </p>
              </div>
            )}
            <div>
              <p className="text-gray-400 text-sm mb-1">Cells Monitored</p>
              <p className="text-lg font-medium">{cells.length}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
