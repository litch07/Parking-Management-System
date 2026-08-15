import React, { useEffect, useState } from 'react';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { getVehicles, createVehicle, updateVehicle, deleteVehicle } from '../services/vehicleService';
import { getPermits, issuePermit, renewPermit, cancelPermit } from '../services/permitService';
import { Loader2, Plus, Edit2, Trash2, Shield, ShieldOff, RefreshCw } from 'lucide-react';

const Vehicles = () => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [permits, setPermits] = useState([]);

  // Modals state
  const [vehicleModal, setVehicleModal] = useState({ isOpen: false, mode: 'add', data: null });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, vehicle: null });
  const [permitModal, setPermitModal] = useState({ isOpen: false, mode: '', vehicle: null, permit: null });

  // Form state
  const [formData, setFormData] = useState({ license_plate: '', model: '', color: '' });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [vehiclesRes, permitsRes] = await Promise.all([
        getVehicles(),
        getPermits()
      ]);
      setVehicles(vehiclesRes.vehicles || vehiclesRes || []);
      setPermits(permitsRes.permits || permitsRes || []);
    } catch (error) {
      addToast('Error loading data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.license_plate) errors.license_plate = 'License plate is required';
    if (!formData.model) errors.model = 'Model is required';
    if (!formData.color) errors.color = 'Color is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleVehicleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setActionLoading(true);
      if (vehicleModal.mode === 'add') {
        await createVehicle(formData);
        addToast('Vehicle added successfully', 'success');
      } else {
        await updateVehicle(vehicleModal.data.vehicle_id, formData);
        addToast('Vehicle updated successfully', 'success');
      }
      setVehicleModal({ isOpen: false, mode: 'add', data: null });
      fetchData();
    } catch (error) {
      addToast(error.response?.data?.message || 'Error saving vehicle', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteVehicle = async () => {
    try {
      setActionLoading(true);
      await deleteVehicle(deleteModal.vehicle.vehicle_id);
      addToast('Vehicle deleted successfully', 'success');
      setDeleteModal({ isOpen: false, vehicle: null });
      fetchData();
    } catch (error) {
      // Show exact 409 error message from backend
      addToast(error.response?.data?.message || 'Error deleting vehicle', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePermitAction = async () => {
    try {
      setActionLoading(true);
      const { mode, vehicle, permit } = permitModal;

      if (mode === 'request') {
        const today = new Date();
        const nextYear = new Date();
        nextYear.setFullYear(today.getFullYear() + 1);
        
        await issuePermit({ 
          vehicle_id: vehicle.vehicle_id,
          permit_type: 'standard',
          issue_date: today.toISOString().split('T')[0],
          expiry_date: nextYear.toISOString().split('T')[0]
        });
        addToast('Permit requested successfully', 'success');
      } else if (mode === 'renew') {
        let currentExpiry = new Date();
        if (permit.expiry_date) {
            currentExpiry = new Date(permit.expiry_date);
        }
        currentExpiry.setFullYear(currentExpiry.getFullYear() + 1);
        
        await renewPermit(permit.permit_id, {
          expiry_date: currentExpiry.toISOString().split('T')[0]
        });
        addToast('Permit renewed successfully', 'success');
      } else if (mode === 'cancel') {
        await cancelPermit(permit.permit_id);
        addToast('Permit cancelled successfully', 'success');
      }

      setPermitModal({ isOpen: false, mode: '', vehicle: null, permit: null });
      fetchData();
    } catch (error) {
      addToast(error.response?.data?.message || `Error ${permitModal.mode}ing permit`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const getVehiclePermit = (vehicleId) => {
    // Return active first, else expired, else null
    const vehiclePermits = permits.filter(p => p.vehicle_id === vehicleId);
    const active = vehiclePermits.find(p => p.status === 'active');
    if (active) return active;
    const expired = vehiclePermits.find(p => p.status === 'expired');
    if (expired) return expired;
    return null; // or revoked/cancelled
  };

  const openVehicleModal = (mode, vehicle = null) => {
    if (mode === 'edit' && vehicle) {
      setFormData({
        license_plate: vehicle.license_plate,
        model: vehicle.model,
        color: vehicle.color
      });
    } else {
      setFormData({ license_plate: '', model: '', color: '' });
    }
    setFormErrors({});
    setVehicleModal({ isOpen: true, mode, data: vehicle });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand-ink">My Vehicles</h1>
          <p className="text-sm text-brand-silver mt-1">Manage your registered vehicles and permits.</p>
        </div>
        <Button onClick={() => openVehicleModal('add')}>
          <Plus className="mr-2 h-4 w-4" /> Add Vehicle
        </Button>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-brand-silver/20 overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>License Plate</TableHead>
                <TableHead>Model</TableHead>
                <TableHead>Color</TableHead>
                <TableHead>Permit Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vehicles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-brand-silver">
                    No vehicles registered yet.
                  </TableCell>
                </TableRow>
              ) : (
                vehicles.map(vehicle => {
                  const permit = getVehiclePermit(vehicle.vehicle_id);
                  let permitBadge = <Badge status="neutral">None</Badge>;
                  if (permit) {
                    if (permit.status === 'active') permitBadge = <Badge status="success">Active</Badge>;
                    else if (permit.status === 'expired') permitBadge = <Badge status="warning">Expired</Badge>;
                    else permitBadge = <Badge status="neutral" className="capitalize">{permit.status}</Badge>;
                  }

                  return (
                    <TableRow key={vehicle.vehicle_id}>
                      <TableCell className="font-medium">{vehicle.license_plate}</TableCell>
                      <TableCell>{vehicle.model}</TableCell>
                      <TableCell>{vehicle.color}</TableCell>
                      <TableCell>{permitBadge}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Permit Actions */}
                          {!permit || permit.status === 'revoked' || permit.status === 'cancelled' ? (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="text-brand-blue hover:text-brand-blue/80 hover:bg-brand-blue/10"
                              onClick={() => setPermitModal({ isOpen: true, mode: 'request', vehicle, permit: null })}
                            >
                              <Shield className="mr-1 h-4 w-4" /> Request Permit
                            </Button>
                          ) : permit.status === 'active' ? (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="text-status-danger hover:text-status-danger/80 hover:bg-status-danger/10"
                              onClick={() => setPermitModal({ isOpen: true, mode: 'cancel', vehicle, permit })}
                            >
                              <ShieldOff className="mr-1 h-4 w-4" /> Cancel Permit
                            </Button>
                          ) : permit.status === 'expired' ? (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="text-status-warning hover:text-status-warning/80 hover:bg-status-warning/10"
                              onClick={() => setPermitModal({ isOpen: true, mode: 'renew', vehicle, permit })}
                            >
                              <RefreshCw className="mr-1 h-4 w-4" /> Renew Permit
                            </Button>
                          ) : null}

                          <span className="text-brand-silver/30">|</span>

                          {/* Vehicle Actions */}
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            title="Edit Vehicle"
                            onClick={() => openVehicleModal('edit', vehicle)}
                          >
                            <Edit2 className="h-4 w-4 text-brand-silver hover:text-brand-blue" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            title="Delete Vehicle"
                            onClick={() => setDeleteModal({ isOpen: true, vehicle })}
                          >
                            <Trash2 className="h-4 w-4 text-brand-silver hover:text-status-danger" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Add/Edit Vehicle Modal */}
      <Modal 
        isOpen={vehicleModal.isOpen} 
        onClose={() => setVehicleModal({ ...vehicleModal, isOpen: false })}
        title={vehicleModal.mode === 'add' ? 'Add New Vehicle' : 'Edit Vehicle'}
      >
        <form onSubmit={handleVehicleSubmit} className="space-y-4">
          <Input 
            label="License Plate" 
            placeholder="e.g. DHK-12-3456"
            value={formData.license_plate}
            onChange={(e) => setFormData({ ...formData, license_plate: e.target.value })}
            error={formErrors.license_plate}
          />
          <Input 
            label="Model" 
            placeholder="e.g. Toyota Corolla"
            value={formData.model}
            onChange={(e) => setFormData({ ...formData, model: e.target.value })}
            error={formErrors.model}
          />
          <Input 
            label="Color" 
            placeholder="e.g. Silver"
            value={formData.color}
            onChange={(e) => setFormData({ ...formData, color: e.target.value })}
            error={formErrors.color}
          />
          <div className="flex justify-end gap-3 mt-6">
            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => setVehicleModal({ ...vehicleModal, isOpen: false })}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={actionLoading}>
              {vehicleModal.mode === 'add' ? 'Add Vehicle' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Vehicle Modal */}
      <Modal 
        isOpen={deleteModal.isOpen} 
        onClose={() => setDeleteModal({ isOpen: false, vehicle: null })}
        title="Delete Vehicle"
      >
        <div className="space-y-4">
          <p className="text-brand-ink">
            Are you sure you want to delete the vehicle <span className="font-semibold">{deleteModal.vehicle?.license_plate}</span>?
          </p>
          <p className="text-sm text-status-danger">
            This action cannot be undone. If this vehicle has active permits, reservations, or unpaid fines, deletion will be blocked.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => setDeleteModal({ isOpen: false, vehicle: null })}
            >
              Cancel
            </Button>
            <Button 
              variant="danger" 
              onClick={handleDeleteVehicle}
              isLoading={actionLoading}
            >
              Delete Vehicle
            </Button>
          </div>
        </div>
      </Modal>

      {/* Permit Action Modal */}
      <Modal 
        isOpen={permitModal.isOpen} 
        onClose={() => setPermitModal({ isOpen: false, mode: '', vehicle: null, permit: null })}
        title={
          permitModal.mode === 'request' ? 'Request Permit' : 
          permitModal.mode === 'renew' ? 'Renew Permit' : 'Cancel Permit'
        }
      >
        <div className="space-y-4">
          <p className="text-brand-ink">
            {permitModal.mode === 'request' && `Are you sure you want to request a new parking permit for ${permitModal.vehicle?.license_plate}?`}
            {permitModal.mode === 'renew' && `Are you sure you want to renew the parking permit for ${permitModal.vehicle?.license_plate}?`}
            {permitModal.mode === 'cancel' && `Are you sure you want to cancel the active parking permit for ${permitModal.vehicle?.license_plate}?`}
          </p>
          {permitModal.mode === 'cancel' && (
            <p className="text-sm text-status-warning">
              This will immediately invalidate the permit. You will need to request a new one to park.
            </p>
          )}
          <div className="flex justify-end gap-3 mt-6">
            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => setPermitModal({ isOpen: false, mode: '', vehicle: null, permit: null })}
            >
              Cancel
            </Button>
            <Button 
              variant={permitModal.mode === 'cancel' ? 'danger' : 'primary'} 
              onClick={handlePermitAction}
              isLoading={actionLoading}
            >
              Confirm
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Vehicles;
