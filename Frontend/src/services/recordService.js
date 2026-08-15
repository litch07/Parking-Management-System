import api from './api';

export const getRecords = async () => {
  const response = await api.get('/records');
  return response.data;
};
