import axiosInstance from './axiosInstance';

export const submitReviewAPI = (data) => axiosInstance.post('/reviews', data);
export const getUserReviewsAPI = (userId) => axiosInstance.get(`/reviews/${userId}`);
