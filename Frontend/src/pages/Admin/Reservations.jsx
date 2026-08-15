import React, { useState, useEffect } from 'react';
import * as reservationService from '../../services/reservationService';
import * as recordService from '../../services/recordService';
import { useToast } from '../../components/ui/Toast';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Calendar, Car, XCircle, Search, Loader2 } from 'lucide-react';
import Modal from '../../components/ui/Modal';

const AdminReservations = () => {
  const [activeTab, setActiveTab] = useState('reservations');
  
  const [reservations, setReservations] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const [resStatusFilter, setResStatusFilter] = useState('');
  const [recStatusFilter, setRecStatusFilter] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('');

  const [cancellingRes, setCancellingRes] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const { addToast } = useToast();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resData, recData] = await Promise.all([
        reservationService.getReservations(),
        recordService.getRecords()
      ]);
      setReservations(resData.reservations || resData || []);
      setRecords(recData.records || recData || []);
    } catch (error) {
      console.error(error);
      addToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCancelReservation = async () => {
    if (!cancellingRes) return;
    try {
      setIsCancelling(true);
      await reservationService.cancelReservation(cancellingRes.reservation_id);
      addToast('Reservation cancelled successfully', 'success');
      setCancellingRes(null);
      fetchData();
    } catch (error) {
      console.error(error);
      addToast(error.response?.data?.message || 'Failed to cancel reservation', 'error');
    } finally {
      setIsCancelling(false);
    }
  };

  const filteredReservations = reservations.filter(r => {
    if (resStatusFilter && r.status !== resStatusFilter) return false;
    if (vehicleFilter && !r.license_plate?.toLowerCase().includes(vehicleFilter.toLowerCase())) return false;
    return true;
  });

  const filteredRecords = records.filter(r => {
    if (recStatusFilter === 'active' && r.check_out !== null) return false;
    if (recStatusFilter === 'completed' && r.check_out === null) return false;
    if (vehicleFilter && !r.license_plate?.toLowerCase().includes(vehicleFilter.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-ink">Reservations & Records</h1>
        <p className="text-brand-silver mt-1">System-wide oversight of all parking activity.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-brand-silver/20">
        <button
          className={`px-4 py-2 font-medium text-sm flex items-center gap-2 border-b-2 ${
            activeTab === 'reservations' ? 'border-brand-blue text-brand-blue' : 'border-transparent text-brand-silver hover:text-brand-ink'
          }`}
          onClick={() => setActiveTab('reservations')}
        >
          <Calendar className="h-4 w-4" /> Reservations
        </button>
        <button
          className={`px-4 py-2 font-medium text-sm flex items-center gap-2 border-b-2 ${
            activeTab === 'records' ? 'border-brand-blue text-brand-blue' : 'border-transparent text-brand-silver hover:text-brand-ink'
          }`}
          onClick={() => setActiveTab('records')}
        >
          <Car className="h-4 w-4" /> Parking Records
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 items-center bg-white p-4 rounded-lg border border-brand-silver/20 shadow-sm">
        <div className="flex flex-col w-48">
          <label className="text-xs font-semibold text-brand-silver uppercase mb-1">Vehicle Search</label>
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-brand-silver" />
            <input
              type="text"
              placeholder="License plate..."
              className="w-full pl-9 pr-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue text-sm"
              value={vehicleFilter}
              onChange={(e) => setVehicleFilter(e.target.value)}
            />
          </div>
        </div>

        {activeTab === 'reservations' && (
          <div className="flex flex-col w-48">
            <label className="text-xs font-semibold text-brand-silver uppercase mb-1">Status</label>
            <select
              className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue text-sm"
              value={resStatusFilter}
              onChange={(e) => setResStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        )}

        {activeTab === 'records' && (
          <div className="flex flex-col w-48">
            <label className="text-xs font-semibold text-brand-silver uppercase mb-1">Status</label>
            <select
              className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue text-sm"
              value={recStatusFilter}
              onChange={(e) => setRecStatusFilter(e.target.value)}
            >
              <option value="">All Records</option>
              <option value="active">In Progress (Active)</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg border border-brand-silver/20 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-48">
             <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
          </div>
        ) : activeTab === 'reservations' ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vehicle & Owner</TableHead>
                <TableHead>Zone & Slot</TableHead>
                <TableHead>Time Window</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReservations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-brand-silver">
                    No reservations found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredReservations.map((res) => (
                  <TableRow key={res.reservation_id}>
                    <TableCell>
                      <div className="font-medium text-brand-ink">{res.license_plate}</div>
                      <div className="text-xs text-brand-silver">User ID: {res.user_id}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-brand-ink">{res.zone_name}</div>
                      <div className="text-xs text-brand-silver">Slot {res.slot_number}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{new Date(res.reservation_date).toLocaleDateString()}</div>
                      <div className="text-xs text-brand-silver">{res.start_time} - {res.end_time}</div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={
                          res.status === 'active' ? 'success' : 
                          res.status === 'completed' ? 'neutral' : 'danger'
                        }
                      >
                        {res.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {res.status === 'active' && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-status-danger hover:bg-status-danger/10 p-1 h-auto"
                          onClick={() => setCancellingRes(res)}
                          title="Cancel Reservation"
                        >
                          <XCircle className="h-5 w-5" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vehicle</TableHead>
                <TableHead>Zone & Slot</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Fee & Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-brand-silver">
                    No parking records found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredRecords.map((rec) => (
                  <TableRow key={rec.record_id}>
                    <TableCell>
                      <div className="font-medium text-brand-ink">{rec.license_plate}</div>
                      <div className="text-xs text-brand-silver">User ID: {rec.user_id}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-brand-ink">{rec.zone_name}</div>
                      <div className="text-xs text-brand-silver">Slot {rec.slot_number}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">In: {new Date(rec.check_in).toLocaleString()}</div>
                      <div className="text-sm">Out: {rec.check_out ? new Date(rec.check_out).toLocaleString() : '--'}</div>
                    </TableCell>
                    <TableCell>
                      {rec.check_out ? (
                        <>
                          <div className="font-medium text-brand-ink">৳{rec.fee}</div>
                          <Badge variant={rec.payment_status === 'paid' ? 'success' : 'danger'} className="mt-1 text-xs">
                            {rec.payment_status}
                          </Badge>
                        </>
                      ) : (
                        <Badge variant="warning">In Progress</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>

      <Modal
        isOpen={!!cancellingRes}
        onClose={() => setCancellingRes(null)}
        title="Cancel Reservation"
      >
        <p className="text-sm text-brand-ink">
          Are you sure you want to forcibly cancel the reservation for vehicle <strong>{cancellingRes?.license_plate}</strong> on <strong>{cancellingRes?.reservation_date && new Date(cancellingRes.reservation_date).toLocaleDateString()}</strong>?
        </p>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="ghost" onClick={() => setCancellingRes(null)}>No, keep it</Button>
          <Button variant="danger" onClick={handleCancelReservation} isLoading={isCancelling}>Yes, cancel it</Button>
        </div>
      </Modal>

    </div>
  );
};

export default AdminReservations;
