import api from './api';

export const getReservations = async () => {
  const response = await api.get('/reservations');
  return response.data;
};

export const createReservation = async (reservationData) => {
  const response = await api.post('/reservations', reservationData);
  return response.data;
};

export const cancelReservation = async (reservationId) => {
  const response = await api.put(`/reservations/${reservationId}/cancel`);
  return response.data;
};
