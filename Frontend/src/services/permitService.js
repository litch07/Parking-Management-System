import api from './api';

export const getPermits = async () => {
  const response = await api.get('/permits');
  return response.data;
};

export const issuePermit = async (permitData) => {
  const response = await api.post('/permits', permitData);
  return response.data;
};

export const renewPermit = async (id, data) => {
  const response = await api.put(`/permits/${id}/renew`, data);
  return response.data;
};

export const cancelPermit = async (id) => {
  const response = await api.put(`/permits/${id}/cancel`);
  return response.data;
};
