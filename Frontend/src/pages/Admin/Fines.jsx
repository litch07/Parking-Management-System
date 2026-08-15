import React, { useState, useEffect } from 'react';
import * as fineService from '../../services/fineService';
import * as vehicleService from '../../services/vehicleService';
import { useToast } from '../../components/ui/Toast';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { AlertCircle, Plus, Search, Loader2 } from 'lucide-react';

const AdminFines = () => {
  const [fines, setFines] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form
  const [fineForm, setFineForm] = useState({
    vehicle_id: '',
    violation_type: '',
    amount: '',
    record_id: ''
  });

  const { addToast } = useToast();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [finesData, vehiclesData] = await Promise.all([
        fineService.getFines(),
        vehicleService.getVehicles() // Admin gets all vehicles
      ]);
      setFines(finesData.fines || finesData || []);
      setVehicles(vehiclesData.vehicles || vehiclesData || []);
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

  const handleIssueFine = async () => {
    if (!fineForm.vehicle_id || !fineForm.violation_type || !fineForm.amount) {
      addToast('Please fill in all required fields', 'error');
      return;
    }
    
    try {
      setIsSubmitting(true);
      const payload = { ...fineForm, amount: Number(fineForm.amount) };
      if (!payload.record_id) delete payload.record_id;

      await fineService.issueFine(payload);
      addToast('Fine issued successfully', 'success');
      setIsModalOpen(false);
      setFineForm({ vehicle_id: '', violation_type: '', amount: '', record_id: '' });
      fetchData();
    } catch (error) {
      console.error(error);
      addToast(error.response?.data?.message || 'Failed to issue fine', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-ink">Manage Fines</h1>
          <p className="text-brand-silver mt-1">Issue fines and track payment statuses.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Issue New Fine
        </Button>
      </div>

      <div className="bg-white rounded-lg border border-brand-silver/20 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-48">
             <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fine ID</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Violation Type</TableHead>
                <TableHead>Issue Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fines.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-brand-silver">
                    No fines have been issued yet.
                  </TableCell>
                </TableRow>
              ) : (
                fines.map((f) => (
                  <TableRow key={f.fine_id}>
                    <TableCell className="font-medium text-brand-ink">
                      #{f.fine_id}
                      {f.record_id && <div className="text-xs text-brand-silver font-normal mt-1">Rec: #{f.record_id}</div>}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-brand-ink">{f.license_plate || `Veh #${f.vehicle_id}`}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{f.violation_type}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{new Date(f.issue_date).toLocaleDateString()}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-brand-ink">৳{f.amount}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={f.payment_status === 'paid' ? 'success' : 'danger'}>
                        {f.payment_status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Issue New Fine"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-brand-ink mb-1">Vehicle *</label>
            <select
              className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue"
              value={fineForm.vehicle_id}
              onChange={(e) => setFineForm({ ...fineForm, vehicle_id: e.target.value })}
            >
              <option value="">-- Select a Vehicle --</option>
              {vehicles.map(v => (
                <option key={v.vehicle_id} value={v.vehicle_id}>
                  {v.license_plate} (Owner ID: {v.user_id})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-ink mb-1">Violation Type *</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue"
              placeholder="e.g. Parking in Reserved Spot"
              value={fineForm.violation_type}
              onChange={(e) => setFineForm({ ...fineForm, violation_type: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-ink mb-1">Amount (BDT) *</label>
            <input
              type="number"
              className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue"
              placeholder="e.g. 500"
              value={fineForm.amount}
              onChange={(e) => setFineForm({ ...fineForm, amount: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-ink mb-1">Linked Record ID (Optional)</label>
            <input
              type="number"
              className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue"
              placeholder="e.g. 42"
              value={fineForm.record_id}
              onChange={(e) => setFineForm({ ...fineForm, record_id: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleIssueFine} isLoading={isSubmitting}>Issue Fine</Button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default AdminFines;
