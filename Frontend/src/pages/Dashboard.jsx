import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { getVehicles } from '../services/vehicleService';
import { getPermits } from '../services/permitService';
import { getReservations, getFines, getNotifications } from '../services/dashboardService';
import { Car, Calendar, Receipt, AlertCircle, Bell, Loader2 } from 'lucide-react';
import { useToast } from '../components/ui/Toast';

const Dashboard = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState({
    vehicles: 0,
    permits: 0,
    reservations: 0,
    fines: 0,
    notifications: 0
  });

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        setLoading(true);
        // Fire all requests concurrently
        const [
          vehiclesRes,
          permitsRes,
          reservationsRes,
          finesRes,
          notificationsRes
        ] = await Promise.allSettled([
          getVehicles(),
          getPermits(),
          getReservations(),
          getFines(),
          getNotifications()
        ]);

        let vehiclesCount = 0;
        let permitsCount = 0;
        let reservationsCount = 0;
        let finesCount = 0;
        let notificationsCount = 0;

        if (vehiclesRes.status === 'fulfilled') {
          const data = vehiclesRes.value.vehicles || vehiclesRes.value || [];
          vehiclesCount = data.length;
        }

        if (permitsRes.status === 'fulfilled') {
          const data = permitsRes.value.permits || permitsRes.value || [];
          // Count active permits
          permitsCount = data.filter(p => p.status === 'active').length;
        }

        if (reservationsRes.status === 'fulfilled') {
          const data = reservationsRes.value.reservations || reservationsRes.value || [];
          // Count active or upcoming
          reservationsCount = data.filter(r => r.status === 'active' || r.status === 'pending').length;
        }

        if (finesRes.status === 'fulfilled') {
          const data = finesRes.value.fines || finesRes.value || [];
          finesCount = data.filter(f => f.payment_status === 'unpaid').length;
        }

        if (notificationsRes.status === 'fulfilled') {
          const data = notificationsRes.value.notifications || notificationsRes.value || [];
          notificationsCount = data.filter(n => !n.is_read).length;
        }

        setCounts({
          vehicles: vehiclesCount,
          permits: permitsCount,
          reservations: reservationsCount,
          fines: finesCount,
          notifications: notificationsCount
        });
      } catch (error) {
        addToast('Error loading dashboard data', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchCounts();
  }, [addToast]);

  const statCards = [
    {
      title: 'Registered Vehicles',
      value: counts.vehicles,
      icon: Car,
      color: 'text-brand-blue',
      bg: 'bg-brand-blue/10'
    },
    {
      title: 'Active Permits',
      value: counts.permits,
      icon: Receipt,
      color: 'text-status-success',
      bg: 'bg-status-success/10'
    },
    {
      title: 'Upcoming Reservations',
      value: counts.reservations,
      icon: Calendar,
      color: 'text-status-warning',
      bg: 'bg-status-warning/10'
    },
    {
      title: 'Unpaid Fines',
      value: counts.fines,
      icon: AlertCircle,
      color: 'text-status-danger',
      bg: 'bg-status-danger/10'
    },
    {
      title: 'Unread Notifications',
      value: counts.notifications,
      icon: Bell,
      color: 'text-brand-silver',
      bg: 'bg-brand-silver/10'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-ink">Welcome back, {user?.name || user?.email?.split('@')[0] || 'User'}!</h1>
        <p className="text-sm text-brand-silver mt-1">Here's an overview of your parking account.</p>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="border-none shadow-sm bg-white overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-brand-silver">{stat.title}</p>
                      <h3 className="text-2xl font-bold text-brand-ink mt-1">{stat.value}</h3>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
