import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { getTrendData, getRiskBreakdown } from "../lib/api";
import type { TrendPoint, RiskBreakdown } from "../lib/mockApi";

const RISK_COLORS = ["#22c55e", "#eab308", "#ef4444"];

export default function Analytics() {
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [breakdown, setBreakdown] = useState<RiskBreakdown[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [trendData, breakdownData] = await Promise.all([
          getTrendData(),
          getRiskBreakdown(),
        ]);
        setTrend(trendData);
        setBreakdown(breakdownData);
        setError("");
      } catch (err) {
        setError("Failed to load analytics data");
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  if (error) {
    return <div className="text-red-400">{error}</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Analytics</h1>
      <p className="text-gray-400 text-sm mb-6">
        Crowd trend analytics and historical reports
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div className="lg:col-span-2 border border-gray-800 rounded-xl bg-gray-900 p-5">
          <h2 className="text-lg font-semibold mb-4">Crowd Count (Last 12 Hours)</h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="time" stroke="#9ca3af" fontSize={11} interval={3} />
              <YAxis stroke="#9ca3af" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111827",
                  border: "1px solid #374151",
                  borderRadius: 8,
                  color: "#fff",
                }}
              />
              <Line
                type="monotone"
                dataKey="people"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={false}
                name="People"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="border border-gray-800 rounded-xl bg-gray-900 p-5">
          <h2 className="text-lg font-semibold mb-4">Risk Distribution</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={breakdown}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
              >
                {breakdown.map((_, i) => (
                  <Cell key={i} fill={RISK_COLORS[i % RISK_COLORS.length]} />
                ))}
              </Pie>
              <Legend wrapperStyle={{ fontSize: 12, color: "#9ca3af" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111827",
                  border: "1px solid #374151",
                  borderRadius: 8,
                  color: "#fff",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="border border-gray-800 rounded-xl bg-gray-900 p-5">
        <h2 className="text-lg font-semibold mb-4">Average Density (Last 12 Hours)</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={trend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="time" stroke="#9ca3af" fontSize={11} interval={3} />
            <YAxis stroke="#9ca3af" fontSize={11} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#111827",
                border: "1px solid #374151",
                borderRadius: 8,
                color: "#fff",
              }}
            />
            <Bar dataKey="avgDensity" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Avg Density (ppl/m²)" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
