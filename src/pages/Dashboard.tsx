import { useEffect, useState } from "react";
import { getDashboardData } from "../lib/api";
import type { DashboardData, ZoneData } from "../lib/mockApi";

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getDashboardData();
        setData(result);
        setError("");
      } catch (err) {
        setError("Failed to load dashboard data");
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  const riskColor: Record<ZoneData["risk_level"], string> = {
    low: "text-green-400 bg-green-950/40 border-green-900",
    medium: "text-yellow-400 bg-yellow-950/40 border-yellow-900",
    high: "text-red-400 bg-red-950/40 border-red-900",
  };

  if (error) {
    return <div className="text-red-400">{error}</div>;
  }

  if (!data) {
    return <div className="text-gray-400">Loading dashboard...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <span className="text-xs px-2 py-1 rounded-full border text-green-400 border-green-800 bg-green-950/40">
          ● Live
        </span>
      </div>
      <p className="text-gray-400 text-sm mb-6">
        Overview of live crowd risk across all monitored zones
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="border border-gray-800 rounded-xl p-5 bg-gray-900">
          <p className="text-gray-400 text-sm mb-1">Total People</p>
          <p className="text-3xl font-bold">{data.total_people}</p>
        </div>
        <div className="border border-gray-800 rounded-xl p-5 bg-gray-900">
          <p className="text-gray-400 text-sm mb-1">Active Zones</p>
          <p className="text-3xl font-bold">{data.active_zones}</p>
        </div>
        <div className="border border-gray-800 rounded-xl p-5 bg-gray-900">
          <p className="text-gray-400 text-sm mb-1">High Risk Zones</p>
          <p className="text-3xl font-bold text-red-400">{data.high_risk_zones}</p>
        </div>
      </div>
      <div className="border border-gray-800 rounded-xl p-5 bg-gray-900">
        <h2 className="text-lg font-semibold mb-4">Zone Status</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {data.zones.map((zone) => (
            <div
              key={zone.zone_id}
              className={`border rounded-lg p-3 ${riskColor[zone.risk_level]}`}
            >
              <p className="font-medium">{zone.zone_id}</p>
              <p className="text-sm opacity-80">
                {zone.density.toFixed(1)} ppl/m² · {zone.risk_level.toUpperCase()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
