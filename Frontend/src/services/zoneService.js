import api from './api';

export const getZones = async () => {
  const response = await api.get('/zones');
  return response.data;
};

export const createZone = async (zoneData) => {
  const response = await api.post('/zones', zoneData);
  return response.data;
};

export const updateZone = async (zone_id, zoneData) => {
  const response = await api.put(`/zones/${zone_id}`, zoneData);
  return response.data;
};

export const deleteZone = async (zone_id) => {
  const response = await api.delete(`/zones/${zone_id}`);
  return response.data;
};
