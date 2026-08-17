import { useEffect, useState, type FormEvent } from "react";
import { getIncidents, submitIncident } from "../lib/api";
import type { IncidentReport as IncidentReportType } from "../lib/mockApi";

const ZONE_OPTIONS = ["Gate A", "Gate B", "Main Stage", "Food Court", "Exit North", "Exit South"];
const CATEGORY_OPTIONS = [
  "Overcrowding",
  "Barricade Issue",
  "Medical Emergency",
  "Suspicious Behavior",
  "Route Blockage",
  "Other",
];

const statusStyle: Record<IncidentReportType["status"], string> = {
  open: "text-red-400 bg-red-950/40 border-red-900",
  investigating: "text-yellow-400 bg-yellow-950/40 border-yellow-900",
  resolved: "text-green-400 bg-green-950/40 border-green-900",
};

export default function IncidentReport() {
  const [incidents, setIncidents] = useState<IncidentReportType[]>([]);
  const [zone, setZone] = useState(ZONE_OPTIONS[0]);
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0]);
  const [description, setDescription] = useState("");
  const [reportedBy, setReportedBy] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadIncidents = async () => {
    try {
      const result = await getIncidents();
      setIncidents(result);
      setError("");
    } catch (err) {
      setError("Failed to load incidents");
    }
  };

  useEffect(() => {
    loadIncidents();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!description.trim() || !reportedBy.trim()) return;

    setSubmitting(true);
    try {
      await submitIncident({ zone_id: zone, category, description, reportedBy });
      await loadIncidents();
      setDescription("");
      setReportedBy("");
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 2500);
    } catch (err) {
      setError("Failed to submit incident");
    } finally {
      setSubmitting(false);
    }
  }

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Incident Report</h1>
      <p className="text-gray-400 text-sm mb-6">
        Report and review crowd safety incidents
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <form
          onSubmit={handleSubmit}
          className="border border-gray-800 rounded-xl bg-gray-900 p-5 space-y-4 h-fit"
        >
          <h2 className="text-lg font-semibold">New Report</h2>

          {submitted && (
            <div className="text-sm text-green-400 bg-green-950/40 border border-green-900 rounded-lg px-3 py-2">
              Incident reported successfully.
            </div>
          )}
          {error && (
            <div className="text-sm text-red-400 bg-red-950/40 border border-red-900 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm text-gray-300 mb-1">Zone</label>
            <select
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white focus:outline-none focus:border-blue-500"
            >
              {ZONE_OPTIONS.map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white focus:outline-none focus:border-blue-500"
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              required
              className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Reported By</label>
            <input
              type="text"
              value={reportedBy}
              onChange={(e) => setReportedBy(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 font-medium transition disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit Report"}
          </button>
        </form>

        <div className="lg:col-span-2 border border-gray-800 rounded-xl bg-gray-900 p-5">
          <h2 className="text-lg font-semibold mb-4">Recent Incidents</h2>
          {incidents.length === 0 ? (
            <p className="text-gray-500 text-sm">No incidents reported yet.</p>
          ) : (
            <div className="space-y-3">
              {incidents.map((inc) => (
                <div key={inc.id} className="border border-gray-800 rounded-lg p-4 bg-gray-950/50">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium">
                      {inc.category} · <span className="text-gray-400">{inc.zone_id}</span>
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${statusStyle[inc.status]}`}>
                      {inc.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300 mb-2">{inc.description}</p>
                  <p className="text-xs text-gray-500">
                    Reported by {inc.reportedBy} · {formatTime(inc.timestamp)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
