import api from './api';

export const getFines = async () => {
  const response = await api.get('/fines');
  return response.data;
};

export const issueFine = async (fineData) => {
  const response = await api.post('/fines', fineData);
  return response.data;
};
