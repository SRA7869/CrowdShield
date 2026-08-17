import { useEffect, useState } from "react";
import { getAlerts } from "../lib/api";
import type { AlertData } from "../lib/mockApi";

export default function Alerts() {
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const result = await getAlerts();
        setAlerts(result);
        setError("");
      } catch (err) {
        setError("Failed to load alerts");
      }
    };

    fetchAlerts();
    const interval = setInterval(fetchAlerts, 15000);
    return () => clearInterval(interval);
  }, []);

  const severityStyle: Record<AlertData["severity"], string> = {
    low: "border-green-900 bg-green-950/30 text-green-400",
    medium: "border-yellow-900 bg-yellow-950/30 text-yellow-400",
    high: "border-red-900 bg-red-950/30 text-red-400",
  };

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return iso;
    }
  };

  if (error) {
    return <div className="text-red-400">{error}</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Alerts</h1>
      <p className="text-gray-400 text-sm mb-6">
        Active and historical stampede risk alerts
      </p>
      {alerts.length === 0 ? (
        <p className="text-gray-500 text-sm">No alerts yet.</p>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`border rounded-xl p-4 flex items-center justify-between ${severityStyle[alert.severity]}`}
            >
              <div>
                <p className="font-medium">{alert.message}</p>
                <p className="text-sm opacity-70">{alert.zone_id}</p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase font-semibold">{alert.severity}</p>
                <p className="text-xs opacity-60">{formatTime(alert.timestamp)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
