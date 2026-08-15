import React, { useState, useEffect } from 'react';
import { getZones, createZone, updateZone, deleteZone } from '../../services/zoneService';
import { getSlots, createSlot, updateSlot, deleteSlot } from '../../services/slotService';
import { useToast } from '../../components/ui/Toast';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { MapPin, Plus, Edit2, Trash2, Settings } from 'lucide-react';
import { Loader2 } from 'lucide-react';

const AdminZonesSlots = () => {
  const [zones, setZones] = useState([]);
  const [selectedZoneId, setSelectedZoneId] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loadingZones, setLoadingZones] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const { addToast } = useToast();

  // Modals state
  const [zoneModal, setZoneModal] = useState({ isOpen: false, mode: 'create', data: null });
  const [slotModal, setSlotModal] = useState({ isOpen: false, mode: 'create', data: null });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forms state
  const [zoneForm, setZoneForm] = useState({ zone_name: '', capacity: '', zone_type: 'student' });
  const [slotForm, setSlotForm] = useState({ slot_number: '' });

  const fetchZones = async () => {
    try {
      setLoadingZones(true);
      const data = await getZones();
      setZones(data.zones);
    } catch (error) {
      console.error(error);
      addToast('Failed to load zones', 'error');
    } finally {
      setLoadingZones(false);
    }
  };

  const fetchSlots = async (zone_id) => {
    if (!zone_id) return;
    try {
      setLoadingSlots(true);
      const data = await getSlots(zone_id);
      setSlots(data.slots);
    } catch (error) {
      console.error(error);
      addToast('Failed to load slots', 'error');
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    fetchZones();
  }, []);

  useEffect(() => {
    if (selectedZoneId) {
      fetchSlots(selectedZoneId);
    } else {
      setSlots([]);
    }
  }, [selectedZoneId]);

  const handleZoneSave = async () => {
    try {
      setIsSubmitting(true);
      if (zoneModal.mode === 'create') {
        await createZone(zoneForm);
        addToast('Zone created successfully', 'success');
      } else {
        await updateZone(zoneModal.data.zone_id, zoneForm);
        addToast('Zone updated successfully', 'success');
      }
      setZoneModal({ isOpen: false, mode: 'create', data: null });
      fetchZones();
    } catch (error) {
      console.error(error);
      addToast(error.response?.data?.message || 'Failed to save zone', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleZoneDelete = async (zone_id) => {
    if (!window.confirm('Are you sure you want to delete this zone?')) return;
    try {
      await deleteZone(zone_id);
      addToast('Zone deleted successfully', 'success');
      if (selectedZoneId === zone_id) setSelectedZoneId(null);
      fetchZones();
    } catch (error) {
      console.error(error);
      addToast(error.response?.data?.message || 'Failed to delete zone', 'error');
    }
  };

  const handleSlotSave = async () => {
    try {
      setIsSubmitting(true);
      if (slotModal.mode === 'create') {
        await createSlot({ zone_id: selectedZoneId, slot_number: slotForm.slot_number });
        addToast('Slot created successfully', 'success');
      } else {
        await updateSlot(slotModal.data.slot_id, { slot_number: slotForm.slot_number });
        addToast('Slot updated successfully', 'success');
      }
      setSlotModal({ isOpen: false, mode: 'create', data: null });
      fetchSlots(selectedZoneId);
      fetchZones(); // Refresh capacity/counts
    } catch (error) {
      console.error(error);
      addToast(error.response?.data?.message || 'Failed to save slot', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSlotDelete = async (slot_id) => {
    if (!window.confirm('Are you sure you want to delete this slot?')) return;
    try {
      await deleteSlot(slot_id);
      addToast('Slot deleted successfully', 'success');
      fetchSlots(selectedZoneId);
      fetchZones(); // Refresh capacity/counts
    } catch (error) {
      console.error(error);
      addToast(error.response?.data?.message || 'Failed to delete slot', 'error');
    }
  };

  const handleToggleMaintenance = async (slot) => {
    try {
      const newStatus = slot.status === 'maintenance' ? 'available' : 'maintenance';
      await updateSlot(slot.slot_id, { status: newStatus });
      addToast(`Slot marked as ${newStatus}`, 'success');
      fetchSlots(selectedZoneId);
      fetchZones();
    } catch (error) {
      console.error(error);
      addToast(error.response?.data?.message || 'Failed to update slot status', 'error');
    }
  };

  const openZoneModal = (mode, zone = null) => {
    setZoneForm(zone ? { zone_name: zone.zone_name, capacity: zone.capacity, zone_type: zone.zone_type } : { zone_name: '', capacity: '', zone_type: 'student' });
    setZoneModal({ isOpen: true, mode, data: zone });
  };

  const openSlotModal = (mode, slot = null) => {
    setSlotForm(slot ? { slot_number: slot.slot_number } : { slot_number: '' });
    setSlotModal({ isOpen: true, mode, data: slot });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-ink">Zones & Slots</h1>
        <p className="text-brand-silver mt-1">Manage parking zones and configure slots.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* ZONES LIST */}
        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-brand-ink flex items-center gap-2">
              <MapPin className="h-5 w-5 text-brand-blue" /> Zones
            </h2>
            <Button size="sm" onClick={() => openZoneModal('create')}><Plus className="h-4 w-4 mr-1" /> New Zone</Button>
          </div>
          
          <div className="bg-white rounded-lg border border-brand-silver/20 shadow-sm overflow-hidden">
            {loadingZones ? (
              <div className="flex justify-center items-center h-48">
                 <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Zone Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Slots</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {zones.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-brand-silver">
                        No zones found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    zones.map((z) => (
                      <TableRow 
                        key={z.zone_id} 
                        className={`cursor-pointer ${selectedZoneId === z.zone_id ? 'bg-brand-blue/5' : ''}`}
                        onClick={() => setSelectedZoneId(z.zone_id)}
                      >
                        <TableCell>
                          <div className="font-medium text-brand-ink">{z.zone_name}</div>
                          <div className="text-xs text-brand-silver">Capacity: {z.capacity}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="neutral" className="uppercase text-xs">{z.zone_type}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm font-medium">{z.total_slots} slots</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={() => openZoneModal('edit', z)}>
                              <Edit2 className="h-4 w-4 text-brand-silver hover:text-brand-blue" />
                            </Button>
                            <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={() => handleZoneDelete(z.zone_id)}>
                              <Trash2 className="h-4 w-4 text-brand-silver hover:text-status-danger" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </div>

        {/* SLOTS LIST */}
        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-brand-ink flex items-center gap-2">
              <Settings className="h-5 w-5 text-brand-blue" /> Slots in {zones.find(z => z.zone_id === selectedZoneId)?.zone_name || 'Selected Zone'}
            </h2>
            {selectedZoneId && (
              <Button size="sm" onClick={() => openSlotModal('create')}><Plus className="h-4 w-4 mr-1" /> Add Slot</Button>
            )}
          </div>

          {!selectedZoneId ? (
            <div className="bg-white rounded-lg border border-brand-silver/20 border-dashed p-12 text-center text-brand-silver">
              Select a zone from the list to view its slots.
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-brand-silver/20 shadow-sm overflow-hidden">
              {loadingSlots ? (
                <div className="flex justify-center items-center h-48">
                   <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Slot Number</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {slots.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center py-8 text-brand-silver">
                          No slots in this zone.
                        </TableCell>
                      </TableRow>
                    ) : (
                      slots.map((s) => (
                        <TableRow key={s.slot_id}>
                          <TableCell className="font-medium text-brand-ink">{s.slot_number}</TableCell>
                          <TableCell>
                            <Badge 
                              variant={
                                s.status === 'available' ? 'success' : 
                                s.status === 'maintenance' ? 'neutral' : 
                                s.status === 'reserved' ? 'warning' : 'danger'
                              }
                            >
                              {s.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={() => handleToggleMaintenance(s)} title="Toggle Maintenance">
                                {s.status === 'maintenance' ? <Settings className="h-4 w-4 text-status-success" /> : <Settings className="h-4 w-4 text-brand-silver hover:text-status-warning" />}
                              </Button>
                              <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={() => openSlotModal('edit', s)}>
                                <Edit2 className="h-4 w-4 text-brand-silver hover:text-brand-blue" />
                              </Button>
                              <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={() => handleSlotDelete(s.slot_id)}>
                                <Trash2 className="h-4 w-4 text-brand-silver hover:text-status-danger" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Zone Modal */}
      <Modal
        isOpen={zoneModal.isOpen}
        onClose={() => setZoneModal({ ...zoneModal, isOpen: false })}
        title={zoneModal.mode === 'create' ? 'Create Zone' : 'Edit Zone'}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-brand-ink mb-1">Zone Name</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue"
              value={zoneForm.zone_name}
              onChange={(e) => setZoneForm({ ...zoneForm, zone_name: e.target.value })}
              placeholder="e.g. Main Student Lot"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-ink mb-1">Capacity</label>
            <input
              type="number"
              className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue"
              value={zoneForm.capacity}
              onChange={(e) => setZoneForm({ ...zoneForm, capacity: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-ink mb-1">Zone Type</label>
            <select
              className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue"
              value={zoneForm.zone_type}
              onChange={(e) => setZoneForm({ ...zoneForm, zone_type: e.target.value })}
            >
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
              <option value="vip">VIP</option>
              <option value="visitor">Visitor</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" onClick={() => setZoneModal({ ...zoneModal, isOpen: false })}>Cancel</Button>
            <Button onClick={handleZoneSave} isLoading={isSubmitting}>Save Zone</Button>
          </div>
        </div>
      </Modal>

      {/* Slot Modal */}
      <Modal
        isOpen={slotModal.isOpen}
        onClose={() => setSlotModal({ ...slotModal, isOpen: false })}
        title={slotModal.mode === 'create' ? 'Add Slot' : 'Edit Slot'}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-brand-ink mb-1">Slot Number</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue"
              value={slotForm.slot_number}
              onChange={(e) => setSlotForm({ ...slotForm, slot_number: e.target.value })}
              placeholder="e.g. A-01"
            />
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" onClick={() => setSlotModal({ ...slotModal, isOpen: false })}>Cancel</Button>
            <Button onClick={handleSlotSave} isLoading={isSubmitting}>Save Slot</Button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default AdminZonesSlots;
