export interface ZoneData {
  zone_id: string;
  density: number;
  risk_level: "low" | "medium" | "high";
}

export interface DashboardData {
  total_people: number;
  active_zones: number;
  high_risk_zones: number;
  zones: ZoneData[];
}

export interface AlertData {
  id: string;
  zone_id: string;
  severity: "low" | "medium" | "high";
  message: string;
  timestamp: string;
}

export interface MapZone extends ZoneData {
  x: number;
  y: number;
}

const ZONE_IDS = ["Gate A", "Gate B", "Main Stage", "Food Court", "Exit North", "Exit South"];

const ZONE_POSITIONS: Record<string, { x: number; y: number }> = {
  "Gate A": { x: 10, y: 20 },
  "Gate B": { x: 90, y: 20 },
  "Main Stage": { x: 50, y: 50 },
  "Food Court": { x: 20, y: 75 },
  "Exit North": { x: 50, y: 8 },
  "Exit South": { x: 50, y: 92 },
};

function randomRisk(): ZoneData["risk_level"] {
  const r = Math.random();
  if (r > 0.85) return "high";
  if (r > 0.6) return "medium";
  return "low";
}

export function getMockDashboardData(): DashboardData {
  const zones: ZoneData[] = ZONE_IDS.map((id) => ({
    zone_id: id,
    density: parseFloat((Math.random() * 5).toFixed(1)),
    risk_level: randomRisk(),
  }));

  return {
    total_people: Math.floor(2000 + Math.random() * 3000),
    active_zones: zones.length,
    high_risk_zones: zones.filter((z) => z.risk_level === "high").length,
    zones,
  };
}

export function getMockAlerts(): AlertData[] {
  const messages = [
    "Crowd density exceeding safe threshold",
    "Possible bottleneck forming near exit",
    "Sudden crowd surge detected",
    "Reverse flow detected against main direction",
  ];

  return Array.from({ length: 5 }, (_, i) => ({
    id: `alert-${i}`,
    zone_id: ZONE_IDS[Math.floor(Math.random() * ZONE_IDS.length)],
    severity: randomRisk(),
    message: messages[Math.floor(Math.random() * messages.length)],
    timestamp: new Date(Date.now() - i * 5 * 60000).toLocaleTimeString(),
  }));
}

export function getMockMapData(): MapZone[] {
  return Object.entries(ZONE_POSITIONS).map(([zone_id, pos]) => ({
    zone_id,
    density: parseFloat((Math.random() * 5).toFixed(1)),
    risk_level: randomRisk(),
    x: pos.x,
    y: pos.y,
  }));
}

export async function mockLogin(username: string, password: string): Promise<{ token: string }> {
  await new Promise((r) => setTimeout(r, 600));
  if (!username || !password) throw new Error("Enter a username and password");
  return { token: "mock-token-123" };
}

export interface HeatCell {
  row: number;
  col: number;
  intensity: number; // 0 to 1
}

const HEATMAP_ROWS = 8;
const HEATMAP_COLS = 12;

export function getMockHeatmapData(): HeatCell[] {
  const cells: HeatCell[] = [];
  // create a couple of "hotspot" centers so it looks realistic, not pure noise
  const hotspots = [
    { row: 2, col: 3, strength: 0.9 },
    { row: 5, col: 8, strength: 0.7 },
    { row: 6, col: 2, strength: 0.5 },
  ];

  for (let row = 0; row < HEATMAP_ROWS; row++) {
    for (let col = 0; col < HEATMAP_COLS; col++) {
      let intensity = Math.random() * 0.15; // background noise

      for (const spot of hotspots) {
        const dist = Math.sqrt((row - spot.row) ** 2 + (col - spot.col) ** 2);
        const falloff = Math.max(0, 1 - dist / 3.5);
        intensity += falloff * spot.strength * (0.7 + Math.random() * 0.3);
      }

      cells.push({ row, col, intensity: Math.min(1, intensity) });
    }
  }

  return cells;
}

export interface TrendPoint {
  time: string;
  people: number;
  avgDensity: number;
}

export interface RiskBreakdown {
  name: string;
  value: number;
}

export function getMockTrendData(): TrendPoint[] {
  const points: TrendPoint[] = [];
  const now = new Date();

  for (let i = 23; i >= 0; i--) {
    const t = new Date(now.getTime() - i * 30 * 60000); // last 12 hours, 30 min steps
    const hourOfDay = t.getHours();
    // simulate a daily curve: busier in evening
    const base = 1000 + Math.sin(((hourOfDay - 6) / 24) * Math.PI * 2) * 1500;
    points.push({
      time: t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      people: Math.max(200, Math.round(base + (Math.random() - 0.5) * 400)),
      avgDensity: parseFloat((1 + Math.random() * 3).toFixed(1)),
    });
  }

  return points;
}

export function getMockRiskBreakdown(): RiskBreakdown[] {
  return [
    { name: "Low", value: Math.floor(50 + Math.random() * 20) },
    { name: "Medium", value: Math.floor(20 + Math.random() * 15) },
    { name: "High", value: Math.floor(5 + Math.random() * 10) },
  ];
}

export interface IncidentReport {
  id: string;
  zone_id: string;
  category: string;
  description: string;
  reportedBy: string;
  timestamp: string;
  status: "open" | "investigating" | "resolved";
}

let mockIncidents: IncidentReport[] = [
  {
    id: "inc-1",
    zone_id: "Gate B",
    category: "Overcrowding",
    description: "Crowd buildup near entry, queue not moving.",
    reportedBy: "Security Team 3",
    timestamp: new Date(Date.now() - 45 * 60000).toLocaleString(),
    status: "investigating",
  },
  {
    id: "inc-2",
    zone_id: "Food Court",
    category: "Barricade Issue",
    description: "Barricade section loose, potential collapse risk.",
    reportedBy: "Volunteer - R. Sharma",
    timestamp: new Date(Date.now() - 120 * 60000).toLocaleString(),
    status: "resolved",
  },
];

export function getMockIncidents(): IncidentReport[] {
  return [...mockIncidents].sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
}

export function submitMockIncident(
  data: Omit<IncidentReport, "id" | "timestamp" | "status">
): IncidentReport {
  const newIncident: IncidentReport = {
    ...data,
    id: `inc-${Date.now()}`,
    timestamp: new Date().toLocaleString(),
    status: "open",
  };
  mockIncidents = [newIncident, ...mockIncidents];
  return newIncident;
}
