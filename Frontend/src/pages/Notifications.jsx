import React, { useState, useEffect } from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import { getNotifications, markNotificationAsRead } from '../services/notificationService';
import { Check, CheckCircle2 } from 'lucide-react';

export default function Notifications() {
  const { addToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const data = await getNotifications();
      setNotifications(data.notifications || []);
    } catch (error) {
      addToast('Failed to load notifications', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationAsRead(id);
      setNotifications(notifications.map(n => 
        n.noti_id === id ? { ...n, is_read: 1 } : n
      ));
    } catch (error) {
      addToast('Failed to mark notification as read', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-ink">Notifications</h1>
        <p className="text-sm text-brand-silver mt-1">View your alerts, updates, and reminders.</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-brand-silver/20 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Status</TableHead>
              <TableHead>Notification</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-brand-silver">
                  Loading notifications...
                </TableCell>
              </TableRow>
            ) : notifications.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-brand-silver">
                  No notifications found.
                </TableCell>
              </TableRow>
            ) : (
              notifications.map((notification) => (
                <TableRow key={notification.noti_id} className={!notification.is_read ? 'bg-brand-blue/5' : ''}>
                  <TableCell>
                    {notification.is_read ? (
                      <Badge variant="neutral">Read</Badge>
                    ) : (
                      <Badge variant="warning">New</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="font-bold text-brand-ink mb-1">{notification.title}</div>
                    <div className="text-sm text-brand-silver">{notification.message}</div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {new Date(notification.created_at).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {!notification.is_read ? (
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => handleMarkAsRead(notification.noti_id)}
                        className="text-brand-blue hover:text-brand-blue hover:bg-brand-blue/10"
                      >
                        <Check className="w-4 h-4 mr-2" />
                        Mark Read
                      </Button>
                    ) : (
                      <div className="flex justify-end items-center text-status-success text-sm">
                        <CheckCircle2 className="w-4 h-4 mr-1" />
                        Done
                      </div>
                    )}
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
