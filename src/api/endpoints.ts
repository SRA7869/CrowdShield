import api from './client';

export const login = (email: string, password: string) =>
  api.post('/login', { email, password });

export const getAlerts = () => api.get('/alerts');

export const getHeatmap = () => api.get('/heatmap');

export const getAnalytics = () => api.get('/analytics');

export const postAnnouncement = (message: string, zone: string) =>
  api.post('/announcement', { message, zone });

export const reportIncident = (formData: FormData) =>
  api.post('/report', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
