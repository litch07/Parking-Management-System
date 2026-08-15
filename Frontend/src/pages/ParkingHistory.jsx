import React, { useState, useEffect } from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import { getRecords } from '../services/recordService';

export default function ParkingHistory() {
  const { addToast } = useToast();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const data = await getRecords();
      setRecords(data.records || []);
    } catch (error) {
      addToast('Failed to load parking history', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const getStatusBadgeVariant = (checkOut) => {
    return checkOut ? 'neutral' : 'success'; // neutral for completed, success for active
  };

  const getPaymentBadgeVariant = (status) => {
    if (status === 'paid') return 'success';
    return 'danger'; // unpaid
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-ink">Parking History</h1>
        <p className="text-sm text-brand-silver mt-1">View your past and current parking sessions.</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-brand-silver/20 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vehicle</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Check-In</TableHead>
              <TableHead>Check-Out</TableHead>
              <TableHead>Fee (BDT)</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-brand-silver">
                  Loading history...
                </TableCell>
              </TableRow>
            ) : records.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-brand-silver">
                  No parking records found.
                </TableCell>
              </TableRow>
            ) : (
              records.map((record) => (
                <TableRow key={record.record_id}>
                  <TableCell>
                    <div className="font-medium">{record.license_plate}</div>
                    <div className="text-xs text-brand-silver">{record.model} {record.color}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">Slot {record.slot_number}</div>
                    <div className="text-xs text-brand-silver">{record.zone_name}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{new Date(record.check_in).toLocaleString()}</div>
                  </TableCell>
                  <TableCell>
                    {record.check_out ? (
                      <div className="font-medium">{new Date(record.check_out).toLocaleString()}</div>
                    ) : (
                      <span className="text-brand-silver text-sm italic">In Progress</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {record.fee !== null ? record.fee : '-'}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1 items-start">
                      <Badge variant={getStatusBadgeVariant(record.check_out)}>
                        {record.check_out ? 'Completed' : 'In Progress'}
                      </Badge>
                      {record.fee > 0 && (
                        <Badge variant={getPaymentBadgeVariant(record.payment_status)}>
                          {record.payment_status === 'paid' ? 'Paid' : 'Unpaid'}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
