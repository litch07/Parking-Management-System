import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Users, Car, Calendar, Receipt, DollarSign, Loader2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import * as vehicleService from '../../services/vehicleService';
import * as reservationService from '../../services/reservationService';
import { reportService } from '../../services/reportService';
import Badge from '../../components/ui/Badge';
import { useToast } from '../../components/ui/Toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalVehicles: 0,
    activeReservations: 0,
    unpaidFinesTotal: 0,
    revenueThisMonth: 0,
  });
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

      const [users, vehicles, reservations, unpaidFines, revenueData, occupancy] = await Promise.all([
        adminService.getUsers(),
        vehicleService.getVehicles(),
        reservationService.getReservations({ status: 'active' }),
        reportService.getUnpaidFinesReport(),
        reportService.getRevenueReport(firstDay, lastDay),
        reportService.getOccupancyReport()
      ]);

      const allReservations = reservations.reservations || reservations || [];
      const activeReservationCount = allReservations.filter(r => r.status === 'active').length;

      const unpaidTotal = unpaidFines.reduce((sum, fine) => sum + Number(fine.amount), 0);
      setStats({
        totalUsers: users.length,
        totalVehicles: vehicles.vehicles ? vehicles.vehicles.length : (vehicles.length || 0),
        activeReservations: activeReservationCount,
        unpaidFinesTotal: unpaidTotal,
        revenueThisMonth: revenueData.revenue?.total_revenue || 0,
      });

      setZones(occupancy);
    } catch (error) {
      console.error(error);
      addToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-ink">Admin Dashboard</h1>
        <p className="text-brand-silver mt-1">System overview and live occupancy.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-brand-silver uppercase tracking-wider">Total Users</p>
                <p className="text-3xl font-bold text-brand-ink mt-2">{stats.totalUsers}</p>
              </div>
              <div className="h-12 w-12 bg-brand-blue/10 rounded-full flex items-center justify-center text-brand-blue">
                <Users className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-brand-silver uppercase tracking-wider">Vehicles</p>
                <p className="text-3xl font-bold text-brand-ink mt-2">{stats.totalVehicles}</p>
              </div>
              <div className="h-12 w-12 bg-brand-blue/10 rounded-full flex items-center justify-center text-brand-blue">
                <Car className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-brand-silver uppercase tracking-wider">Active Res.</p>
                <p className="text-3xl font-bold text-brand-ink mt-2">{stats.activeReservations}</p>
              </div>
              <div className="h-12 w-12 bg-status-warning/10 rounded-full flex items-center justify-center text-status-warning">
                <Calendar className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-brand-silver uppercase tracking-wider">Unpaid Fines</p>
                <p className="text-3xl font-bold text-status-danger mt-2">৳{stats.unpaidFinesTotal}</p>
              </div>
              <div className="h-12 w-12 bg-status-danger/10 rounded-full flex items-center justify-center text-status-danger">
                <Receipt className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-brand-silver uppercase tracking-wider">Mtd Revenue</p>
                <p className="text-3xl font-bold text-status-success mt-2">৳{stats.revenueThisMonth}</p>
              </div>
              <div className="h-12 w-12 bg-status-success/10 rounded-full flex items-center justify-center text-status-success">
                <DollarSign className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-xl font-bold text-brand-ink mt-8 mb-4">Live Occupancy (Right Now)</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {zones.map((zone) => (
          <Card key={zone.zone_id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle>{zone.zone_name}</CardTitle>
                <Badge variant="neutral">{zone.zone_type}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between mt-4">
                <div>
                  <p className="text-sm text-brand-silver mb-1">Available</p>
                  <p className="text-2xl font-bold text-status-success">{zone.available}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-brand-silver mb-1">Total</p>
                  <p className="text-xl font-semibold text-brand-ink">{zone.total_slots}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4 text-xs font-medium text-brand-silver">
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-status-danger"></div>
                  {zone.occupied} Occ
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-status-warning"></div>
                  {zone.reserved} Res
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-brand-silver"></div>
                  {zone.maintenance} Mnt
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
        {zones.length === 0 && (
          <div className="col-span-full py-8 text-center text-brand-silver">
            No zones found. Go to Manage Zones to create some.
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
