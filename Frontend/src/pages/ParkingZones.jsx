import React, { useState, useEffect } from 'react';
import { RefreshCw, MapPin } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { useToast } from '../components/ui/Toast';

import { getZones } from '../services/zoneService';
import { getSlotAvailability } from '../services/slotService';
import { getVehicles } from '../services/vehicleService';
import { createReservation } from '../services/reservationService';

export default function ParkingZones() {
  const { addToast } = useToast();
  
  const [zones, setZones] = useState([]);
  const [loadingZones, setLoadingZones] = useState(true);
  
  const [selectedZone, setSelectedZone] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const getToday = () => new Date().toISOString().split('T')[0];
  const getMaxDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 7); // MAX_RESERVATION_DAYS_AHEAD = 7
    return d.toISOString().split('T')[0];
  };
  const getCurrentHour = () => {
    const d = new Date();
    d.setMinutes(0, 0, 0);
    return d.toTimeString().slice(0, 5);
  };
  const getNextHour = (hours) => {
    const d = new Date();
    d.setHours(d.getHours() + hours, 0, 0, 0);
    return d.toTimeString().slice(0, 5);
  };

  const [browseDate, setBrowseDate] = useState(getToday());
  const [browseStart, setBrowseStart] = useState(getCurrentHour());
  const [browseEnd, setBrowseEnd] = useState(getNextHour(2));
  
  // Track the actual window currently being displayed (vs what's in the inputs)
  const [displayedWindow, setDisplayedWindow] = useState({ date: '', start: '', end: '' });
  
  const [vehicles, setVehicles] = useState([]);
  
  const [reservationModalOpen, setReservationModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isReserving, setIsReserving] = useState(false);
  const [reservationForm, setReservationForm] = useState({
    vehicle_id: '',
    reservation_date: '',
    start_time: '',
    end_time: ''
  });
  const [formError, setFormError] = useState('');

  const fetchZones = async () => {
    setLoadingZones(true);
    try {
      const data = await getZones();
      setZones(data.zones);
    } catch (error) {
      addToast('Failed to load parking zones', 'error');
    } finally {
      setLoadingZones(false);
    }
  };

  const fetchSlots = async (zoneId) => {
    setLoadingSlots(true);
    try {
      const data = await getSlotAvailability(zoneId, browseDate, browseStart, browseEnd);
      
      const mappedSlots = data.slots.map(s => {
        let computedStatus = 'available';
        if (s.status === 'maintenance') {
          computedStatus = 'maintenance';
        } else if (s.has_open_record) {
          computedStatus = 'occupied';
        } else if (s.has_reservation_conflict) {
          computedStatus = 'reserved';
        }
        
        return {
          ...s,
          status: computedStatus
        };
      });
      
      setSlots(mappedSlots);
      setDisplayedWindow({ date: browseDate, start: browseStart, end: browseEnd });
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to load parking slots', 'error');
    } finally {
      setLoadingSlots(false);
    }
  };

  const fetchUserVehicles = async () => {
    try {
      const data = await getVehicles();
      setVehicles(data.vehicles);
    } catch (error) {
      addToast('Failed to load vehicles', 'error');
    }
  };

  useEffect(() => {
    fetchZones();
    fetchUserVehicles();
  }, []);

  const handleRefresh = () => {
    fetchZones();
    if (selectedZone) {
      fetchSlots(selectedZone.zone_id);
    }
  };

  const handleZoneClick = (zone) => {
    setSelectedZone(zone);
    fetchSlots(zone.zone_id);
  };

  const handleReserveClick = (slot) => {
    setSelectedSlot(slot);
    setReservationForm({
      vehicle_id: vehicles.length > 0 ? vehicles[0].vehicle_id : '',
      reservation_date: displayedWindow.date || browseDate,
      start_time: displayedWindow.start || browseStart,
      end_time: displayedWindow.end || browseEnd
    });
    setFormError('');
    setReservationModalOpen(true);
  };

  const handleReservationSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    
    if (!reservationForm.vehicle_id || !reservationForm.reservation_date || !reservationForm.start_time || !reservationForm.end_time) {
      setFormError('All fields are required.');
      return;
    }

    setIsReserving(true);
    try {
      await createReservation({
        vehicle_id: parseInt(reservationForm.vehicle_id, 10),
        slot_id: selectedSlot.slot_id,
        reservation_date: reservationForm.reservation_date,
        start_time: reservationForm.start_time,
        end_time: reservationForm.end_time
      });
      addToast('Reservation successful!', 'success');
      setReservationModalOpen(false);
      handleRefresh(); // Refresh zone and slots data
    } catch (error) {
      if (error.response && error.response.status === 409) {
        addToast(error.response.data.message || 'Reservation conflict', 'error');
        setFormError(error.response.data.message || 'Reservation conflict');
      } else {
        addToast(error.response?.data?.message || 'Failed to reserve slot', 'error');
        setFormError(error.response?.data?.message || 'Failed to reserve slot');
      }
    } finally {
      setIsReserving(false);
    }
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'available': return 'success';
      case 'occupied': return 'danger';
      case 'reserved': return 'warning';
      case 'maintenance': return 'neutral';
      default: return 'neutral';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-ink">Parking Zones</h1>
          <p className="text-sm text-brand-silver mt-1">Browse live availability and reserve a slot.</p>
        </div>
        <Button variant="secondary" onClick={handleRefresh} className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4" />
          Refresh Status
        </Button>
      </div>

      <div className="bg-white p-5 rounded-lg shadow-sm border border-brand-silver/20 flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1 w-full">
          <Input 
            label="Date (Max 7 days ahead)" 
            type="date" 
            value={browseDate} 
            onChange={(e) => setBrowseDate(e.target.value)}
            min={getToday()}
            max={getMaxDate()}
          />
        </div>
        <div className="flex-1 w-full">
          <Input 
            label="Start Time" 
            type="time" 
            value={browseStart} 
            onChange={(e) => setBrowseStart(e.target.value)}
          />
        </div>
        <div className="flex-1 w-full">
          <Input 
            label="End Time" 
            type="time" 
            value={browseEnd} 
            onChange={(e) => setBrowseEnd(e.target.value)}
          />
        </div>
        <div className="w-full md:w-auto">
          <Button className="w-full" onClick={() => selectedZone && fetchSlots(selectedZone.zone_id)}>
            Check Availability
          </Button>
        </div>
      </div>

      {loadingZones ? (
        <div className="flex justify-center p-8 text-brand-silver">Loading zones...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {zones.map((zone) => (
            <Card 
              key={zone.zone_id} 
              className={`cursor-pointer transition-all hover:border-brand-blue hover:shadow-md ${selectedZone?.zone_id === zone.zone_id ? 'border-brand-blue ring-1 ring-brand-blue' : ''}`}
              onClick={() => handleZoneClick(zone)}
            >
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-brand-blue" />
                      {zone.zone_name}
                    </CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <CardDescription className="capitalize">{zone.zone_type} Zone</CardDescription>
                      <Badge variant="neutral" className="text-[10px] py-0 px-1.5 uppercase tracking-wider bg-brand-silver/10 text-brand-ink/70">
                        Live Now
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-brand-ink">{zone.available}</span>
                    <span className="text-sm text-brand-silver ml-1">/ {zone.total_slots} left</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2 mt-4 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-status-success"></span>
                    <span className="text-brand-silver">Available: {zone.available}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-status-warning"></span>
                    <span className="text-brand-silver">Reserved: {zone.reserved}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-status-danger"></span>
                    <span className="text-brand-silver">Occupied: {zone.occupied}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-status-neutral"></span>
                    <span className="text-brand-silver">Maint: {zone.maintenance}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {selectedZone && (
        <div className="mt-8">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-brand-ink">
              Slots in {selectedZone.zone_name}
            </h2>
            {displayedWindow.date && (
              <p className="text-sm text-brand-blue font-medium mt-1">
                Showing availability for {displayedWindow.date} ({displayedWindow.start} - {displayedWindow.end})
              </p>
            )}
          </div>
          {loadingSlots ? (
            <div className="flex justify-center p-8 text-brand-silver">Loading slots...</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {slots.map((slot) => (
                <div 
                  key={slot.slot_id}
                  className={`border rounded-md p-4 flex flex-col items-center gap-3 bg-white shadow-sm transition-all ${slot.status === 'available' ? 'hover:border-brand-blue hover:shadow-md' : 'opacity-80'}`}
                >
                  <span className="font-bold text-lg text-brand-ink">{slot.slot_number}</span>
                  <Badge variant={getStatusBadgeVariant(slot.status)}>
                    {slot.status}
                  </Badge>
                  {slot.status === 'available' && (
                    <Button 
                      size="sm" 
                      className="w-full mt-2"
                      onClick={() => handleReserveClick(slot)}
                    >
                      Reserve
                    </Button>
                  )}
                </div>
              ))}
              {slots.length === 0 && (
                <div className="col-span-full text-center text-brand-silver py-8">
                  No slots found in this zone.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <Modal
        isOpen={reservationModalOpen}
        onClose={() => setReservationModalOpen(false)}
        title={`Reserve Slot ${selectedSlot?.slot_number}`}
      >
        <form onSubmit={handleReservationSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 bg-red-50 text-status-danger text-sm rounded-md border border-red-100">
              {formError}
            </div>
          )}
          
          <div>
            <label className="mb-1 block text-sm font-medium text-brand-ink">Select Vehicle</label>
            <Select
              value={reservationForm.vehicle_id}
              onChange={(e) => setReservationForm({ ...reservationForm, vehicle_id: e.target.value })}
              required
            >
              <option value="">-- Choose a vehicle --</option>
              {vehicles.map(v => (
                <option key={v.vehicle_id} value={v.vehicle_id}>
                  {v.license_plate} ({v.make} {v.model})
                </option>
              ))}
            </Select>
            {vehicles.length === 0 && (
              <p className="text-xs text-status-danger mt-1">You must register a vehicle first.</p>
            )}
          </div>

          <Input
            label="Date"
            type="date"
            value={reservationForm.reservation_date}
            onChange={(e) => setReservationForm({ ...reservationForm, reservation_date: e.target.value })}
            required
            min={getToday()}
            max={getMaxDate()}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Time"
              type="time"
              value={reservationForm.start_time}
              onChange={(e) => setReservationForm({ ...reservationForm, start_time: e.target.value })}
              required
            />
            <Input
              label="End Time"
              type="time"
              value={reservationForm.end_time}
              onChange={(e) => setReservationForm({ ...reservationForm, end_time: e.target.value })}
              required
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setReservationModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isReserving} disabled={vehicles.length === 0}>
              Confirm Reservation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
