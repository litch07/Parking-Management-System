import api from './api';

export const getSlots = async (zone_id, status) => {
  let url = '/slots';
  const params = new URLSearchParams();
  if (zone_id) params.append('zone_id', zone_id);
  if (status) params.append('status', status);
  
  if (params.toString()) {
    url += `?${params.toString()}`;
  }
  
  const response = await api.get(url);
  return response.data;
};

export const getSlotAvailability = async (zone_id, date, start, end) => {
  const params = new URLSearchParams({ zone_id, date, start, end });
  const response = await api.get(`/slots/availability?${params.toString()}`);
  return response.data;
};

export const createSlot = async (slotData) => {
  const response = await api.post('/slots', slotData);
  return response.data;
};

export const updateSlot = async (slot_id, slotData) => {
  const response = await api.put(`/slots/${slot_id}`, slotData);
  return response.data;
};

export const deleteSlot = async (slot_id) => {
  const response = await api.delete(`/slots/${slot_id}`);
  return response.data;
};
