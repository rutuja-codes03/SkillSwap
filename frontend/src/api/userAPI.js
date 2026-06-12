import axiosInstance from './axiosInstance';

export const getMatchesAPI = () => axiosInstance.get('/users/matches');
export const getUserByIdAPI = (id) => axiosInstance.get(`/users/${id}`);
export const updateProfileAPI = (data) => axiosInstance.put('/users/profile', data);
export const getAllUsersAPI = () => axiosInstance.get('/users');
export const toggleUserAPI = (id) => axiosInstance.put(`/users/${id}/toggle`);
