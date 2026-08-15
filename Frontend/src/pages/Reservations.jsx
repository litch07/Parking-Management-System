import React, { useState, useEffect } from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { getReservations, cancelReservation } from '../services/reservationService';

export default function Reservations() {
  const { addToast } = useToast();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const data = await getReservations();
      setReservations(data.reservations);
    } catch (error) {
      addToast('Failed to load reservations', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleCancelClick = (reservation) => {
    setSelectedReservation(reservation);
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedReservation) return;
    setIsCancelling(true);
    try {
      await cancelReservation(selectedReservation.reservation_id);
      addToast('Reservation cancelled successfully', 'success');
      setCancelModalOpen(false);
      fetchReservations(); // Refresh the list
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to cancel reservation', 'error');
    } finally {
      setIsCancelling(false);
    }
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'completed': return 'neutral';
      case 'cancelled': return 'danger';
      default: return 'neutral';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-ink">My Reservations</h1>
        <p className="text-sm text-brand-silver mt-1">Manage your upcoming and past parking reservations.</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-brand-silver/20 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vehicle</TableHead>
              <TableHead>Slot / Zone</TableHead>
              <TableHead>Date & Time</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-brand-silver">
                  Loading reservations...
                </TableCell>
              </TableRow>
            ) : reservations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-brand-silver">
                  No reservations found.
                </TableCell>
              </TableRow>
            ) : (
              reservations.map((res) => (
                <TableRow key={res.reservation_id}>
                  <TableCell>
                    <div className="font-medium">{res.license_plate}</div>
                    <div className="text-xs text-brand-silver">{res.model} {res.color}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">Slot {res.slot_number}</div>
                    <div className="text-xs text-brand-silver">{res.zone_name}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{new Date(res.reservation_date).toLocaleDateString()}</div>
                    <div className="text-xs text-brand-silver">{res.start_time} - {res.end_time}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(res.status)}>
                      {res.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {res.status === 'active' && (
                      <Button 
                        variant="danger" 
                        size="sm"
                        onClick={() => handleCancelClick(res)}
                      >
                        Cancel
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Reservation"
      >
        <div className="space-y-4">
          <p className="text-sm text-brand-ink">
            Are you sure you want to cancel this reservation? 
            This will free up the slot for others. This action cannot be undone.
          </p>
          <div className="pt-4 flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setCancelModalOpen(false)}>
              Keep Reservation
            </Button>
            <Button 
              variant="danger" 
              onClick={handleConfirmCancel}
              isLoading={isCancelling}
            >
              Yes, Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
