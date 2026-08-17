import axios from 'axios';
import type {
  DashboardData,
  AlertData,
  MapZone,
  HeatCell,
  TrendPoint,
  RiskBreakdown,
  IncidentReport,
} from './mockApi';

const API_BASE_URL = 'http://localhost:5000';

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export async function login(email: string, password: string): Promise<{ token: string }> {
  const res = await api.post('/login', { email, password });
  return res.data;
}

export async function getDashboardData(): Promise<DashboardData> {
  const res = await api.get('/dashboard');
  return res.data;
}

export async function getAlerts(): Promise<AlertData[]> {
  const res = await api.get('/alerts');
  return res.data;
}

export async function getMapData(): Promise<MapZone[]> {
  const res = await api.get('/map');
  return res.data;
}

export async function getHeatmapData(): Promise<HeatCell[]> {
  const res = await api.get('/heatmap');
  return res.data;
}

export async function getTrendData(): Promise<TrendPoint[]> {
  const res = await api.get('/trends');
  return res.data;
}

export async function getRiskBreakdown(): Promise<RiskBreakdown[]> {
  const res = await api.get('/risk-breakdown');
  return res.data;
}

export async function getIncidents(): Promise<IncidentReport[]> {
  const res = await api.get('/incidents');
  return res.data;
}

export async function submitIncident(
  data: Omit<IncidentReport, 'id' | 'timestamp' | 'status'>
): Promise<IncidentReport> {
  const res = await api.post('/incidents', data);
  return res.data;
}

export default api;
