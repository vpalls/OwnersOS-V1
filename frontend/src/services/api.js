import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8100',
  timeout: 10000,
});

export const fetchKPIs = () => api.get('/api/dashboard/kpis');
export const fetchPLSummary = () => api.get('/api/dashboard/pl-summary');
export const fetchBridgeAnalysis = () => api.get('/api/dashboard/bridge-analysis');
export const fetchReceivables = () => api.get('/api/receivables/');
export const fetchPayables = () => api.get('/api/payables/');
export const fetchPersonal = () => api.get('/api/personal/');

export default api;
