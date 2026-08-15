import api from './api';

export const getReservations = async () => {
  const response = await api.get('/reservations');
  return response.data;
};

export const getFines = async () => {
  const response = await api.get('/fines');
  return response.data;
};

export const getNotifications = async () => {
  const response = await api.get('/notifications');
  return response.data;
};
