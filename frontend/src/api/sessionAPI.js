import axiosInstance from './axiosInstance';

export const getSessionsAPI = () => axiosInstance.get('/sessions');
export const scheduleSessionAPI = (id, data) => axiosInstance.put(`/sessions/${id}/schedule`, data);
export const completeSessionAPI = (id) => axiosInstance.put(`/sessions/${id}/complete`);
