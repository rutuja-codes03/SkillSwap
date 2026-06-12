import axiosInstance from './axiosInstance';

export const sendRequestAPI = (data) => axiosInstance.post('/requests', data);
export const getSentRequestsAPI = () => axiosInstance.get('/requests/sent');
export const getReceivedRequestsAPI = () => axiosInstance.get('/requests/received');
export const acceptRequestAPI = (id) => axiosInstance.put(`/requests/${id}/accept`);
export const rejectRequestAPI = (id) => axiosInstance.put(`/requests/${id}/reject`);
