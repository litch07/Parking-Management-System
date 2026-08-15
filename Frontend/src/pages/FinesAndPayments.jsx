import React, { useState, useEffect } from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { getRecords } from '../services/recordService';
import { getFines } from '../services/fineService';
import { getPayments, createPayment } from '../services/paymentService';

export default function FinesAndPayments() {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('dues'); // 'dues' or 'history'
  
  const [unpaidFees, setUnpaidFees] = useState([]);
  const [fines, setFines] = useState([]);
  const [payments, setPayments] = useState([]);
  
  const [loading, setLoading] = useState(true);
  
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedDue, setSelectedDue] = useState(null); // { type: 'fee'|'fine', data: object }
  const [isPaying, setIsPaying] = useState(false);
  const [payMethod, setPayMethod] = useState('cash');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [recordsRes, finesRes, paymentsRes] = await Promise.all([
        getRecords(),
        getFines(),
        getPayments()
      ]);
      
      const recordsData = recordsRes.records || [];
      setUnpaidFees(recordsData.filter(r => r.fee > 0 && r.payment_status === 'unpaid'));
      setFines(finesRes.fines || []);
      setPayments(paymentsRes.payments || []);
    } catch (error) {
      addToast('Failed to load fines and payments', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePayClick = (type, data) => {
    setSelectedDue({ type, data });
    setPaymentModalOpen(true);
  };

  const handleConfirmPayment = async () => {
    if (!selectedDue) return;
    setIsPaying(true);
    
    try {
      const payload = {};
      if (selectedDue.type === 'fee') {
        payload.record_id = selectedDue.data.record_id;
      } else {
        payload.fine_id = selectedDue.data.fine_id;
      }
      
      const response = await createPayment({ ...payload, pay_method: payMethod });
      addToast(`Payment successful! Receipt: ${response.receipt_no}`, 'success');
      
      setPaymentModalOpen(false);
      fetchData(); // refresh all data
    } catch (error) {
      addToast(error.response?.data?.message || 'Payment failed', 'error');
    } finally {
      setIsPaying(false);
    }
  };

  const getStatusBadgeVariant = (status) => {
    if (status === 'paid') return 'success';
    return 'danger'; // unpaid
  };

  const unpaidFines = fines.filter(f => f.payment_status === 'unpaid');
  const paidFines = fines.filter(f => f.payment_status === 'paid');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-ink">Fines & Payments</h1>
          <p className="text-sm text-brand-silver mt-1">Manage your parking fees and violation fines.</p>
        </div>
      </div>

      <div className="flex border-b border-brand-silver/20 mb-6">
        <button
          className={`py-3 px-6 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'dues'
              ? 'border-brand-blue text-brand-blue'
              : 'border-transparent text-brand-silver hover:text-brand-ink'
          }`}
          onClick={() => setActiveTab('dues')}
        >
          Pending Dues
        </button>
        <button
          className={`py-3 px-6 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'history'
              ? 'border-brand-blue text-brand-blue'
              : 'border-transparent text-brand-silver hover:text-brand-ink'
          }`}
          onClick={() => setActiveTab('history')}
        >
          Payment History
        </button>
      </div>

      {activeTab === 'dues' && (
        <div className="space-y-8">
          {/* Unpaid Fines Section */}
          <div>
            <h2 className="text-lg font-bold text-brand-ink mb-4">Unpaid Fines</h2>
            <div className="bg-white rounded-lg shadow-sm border border-brand-silver/20 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Violation</TableHead>
                    <TableHead>Date Issued</TableHead>
                    <TableHead>Amount (BDT)</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-4 text-brand-silver">Loading...</TableCell>
                    </TableRow>
                  ) : unpaidFines.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-4 text-brand-silver">No unpaid fines.</TableCell>
                    </TableRow>
                  ) : (
                    unpaidFines.map(fine => (
                      <TableRow key={`fine-${fine.fine_id}`}>
                        <TableCell>
                          <div className="font-medium">{fine.license_plate}</div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium capitalize">{fine.violation_type.replace('_', ' ')}</div>
                        </TableCell>
                        <TableCell>
                          {new Date(fine.issue_date).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="font-bold text-status-danger">
                          {fine.amount}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" onClick={() => handlePayClick('fine', fine)}>
                            Pay Now
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Unpaid Parking Fees Section */}
          <div>
            <h2 className="text-lg font-bold text-brand-ink mb-4">Unpaid Parking Fees</h2>
            <div className="bg-white rounded-lg shadow-sm border border-brand-silver/20 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Check-Out Time</TableHead>
                    <TableHead>Amount (BDT)</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-4 text-brand-silver">Loading...</TableCell>
                    </TableRow>
                  ) : unpaidFees.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-4 text-brand-silver">No unpaid parking fees.</TableCell>
                    </TableRow>
                  ) : (
                    unpaidFees.map(fee => (
                      <TableRow key={`fee-${fee.record_id}`}>
                        <TableCell>
                          <div className="font-medium">{fee.license_plate}</div>
                        </TableCell>
                        <TableCell>
                          Slot {fee.slot_number} ({fee.zone_name})
                        </TableCell>
                        <TableCell>
                           {new Date(fee.check_out).toLocaleString()}
                        </TableCell>
                        <TableCell className="font-bold text-status-danger">
                          {fee.fee}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" onClick={() => handlePayClick('fee', fee)}>
                            Pay Now
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-8">
          <div>
            <h2 className="text-lg font-bold text-brand-ink mb-4">Completed Payments</h2>
            <div className="bg-white rounded-lg shadow-sm border border-brand-silver/20 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Receipt No.</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead className="text-right">Amount (BDT)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-brand-silver">Loading...</TableCell>
                    </TableRow>
                  ) : payments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-brand-silver">No payment history found.</TableCell>
                    </TableRow>
                  ) : (
                    payments.map(payment => (
                      <TableRow key={payment.payment_id}>
                        <TableCell>
                          <div className="font-mono text-sm text-brand-ink">{payment.receipt_no}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="neutral">
                            {payment.fine_id ? 'Fine' : 'Parking Fee'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(payment.payment_date).toLocaleString()}
                        </TableCell>
                        <TableCell className="capitalize">
                          {payment.pay_method.replace('_', ' ')}
                        </TableCell>
                        <TableCell className="text-right font-bold text-status-success">
                          {payment.amount}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
          
          <div>
            <h2 className="text-lg font-bold text-brand-ink mb-4">Paid Fines History</h2>
            <div className="bg-white rounded-lg shadow-sm border border-brand-silver/20 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Violation</TableHead>
                    <TableHead>Date Issued</TableHead>
                    <TableHead className="text-right">Amount (BDT)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-4 text-brand-silver">Loading...</TableCell>
                    </TableRow>
                  ) : paidFines.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-4 text-brand-silver">No paid fines.</TableCell>
                    </TableRow>
                  ) : (
                    paidFines.map(fine => (
                      <TableRow key={`paid-fine-${fine.fine_id}`}>
                        <TableCell>
                          <div className="font-medium">{fine.license_plate}</div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium capitalize">{fine.violation_type.replace('_', ' ')}</div>
                        </TableCell>
                        <TableCell>
                           {new Date(fine.issue_date).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right font-bold">
                          {fine.amount}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        title="Confirm Payment"
      >
        {selectedDue && (
          <div className="space-y-4">
            <div className="bg-brand-bg p-4 rounded-md border border-brand-silver/20">
              <p className="text-sm text-brand-silver">You are about to pay for:</p>
              <h3 className="font-bold text-lg text-brand-ink mt-1">
                {selectedDue.type === 'fine' ? 'Violation Fine' : 'Parking Fee'}
              </h3>
              <div className="mt-4 flex justify-between items-center border-t border-brand-silver/20 pt-4">
                <span className="font-medium text-brand-ink">Total Amount:</span>
                <span className="text-2xl font-bold text-brand-blue">
                  {selectedDue.type === 'fine' ? selectedDue.data.amount : selectedDue.data.fee} BDT
                </span>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-brand-ink mb-2">Payment Method</label>
              <select
                className="w-full px-3 py-2 border border-brand-silver/30 rounded-md focus:outline-none focus:border-brand-blue text-brand-ink"
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)}
              >
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="mobile_banking">Mobile Banking (bKash/Nagad)</option>
              </select>
            </div>

            <div className="pt-4 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setPaymentModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleConfirmPayment} isLoading={isPaying}>
                Pay Now
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
