import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Car, Calendar, Receipt, AlertCircle, Users, MapPin, Clock } from 'lucide-react';
import { cn } from '../../lib/utils';

const Sidebar = () => {
  const { user } = useAuth();
  if (!user) return null;

  const role = user.role;

  // Base links everyone sees (conceptually, though admins see all)
  let links = [
    { to: `/${role}/dashboard`, label: 'Dashboard', icon: LayoutDashboard },
  ];

  if (role === 'admin' || role === 'staff') {
    links = [
      { to: `/${role}/dashboard`, label: 'Dashboard', icon: LayoutDashboard },
      { to: `/${role}/zones`, label: 'Manage Zones', icon: MapPin },
      { to: `/${role}/fines`, label: 'Manage Fines', icon: AlertCircle },
      { to: `/${role}/records`, label: 'Parking Records', icon: Car },
    ];
    if (role === 'admin') {
      links.push({ to: '/admin/users', label: 'User Management', icon: Users });
      links.push({ to: '/admin/reports', label: 'Reports', icon: Receipt });
    }
    if (role === 'staff') {
      // Staff also needs to be able to park
      links.push({ to: `/${role}/vehicles`, label: 'My Vehicles', icon: Car });
      links.push({ to: `/${role}/parking-zones`, label: 'Browse Zones', icon: MapPin });
      links.push({ to: `/${role}/reservations`, label: 'My Reservations', icon: Calendar });
      links.push({ to: `/${role}/parking-history`, label: 'Parking History', icon: Clock });
      links.push({ to: `/${role}/fines-payments`, label: 'Fines & Payments', icon: Receipt });
    }
  } else {
    // Student, Faculty, Visitor
    links.push({ to: `/${role}/vehicles`, label: 'My Vehicles', icon: Car });
    links.push({ to: `/${role}/parking-zones`, label: 'Browse Zones', icon: MapPin });
    links.push({ to: `/${role}/reservations`, label: 'My Reservations', icon: Calendar });
    links.push({ to: `/${role}/parking-history`, label: 'Parking History', icon: Clock });
    links.push({ to: `/${role}/fines-payments`, label: 'Fines & Payments', icon: Receipt });
  }

  return (
    <aside className="w-64 border-r border-brand-silver/20 bg-white min-h-[calc(100vh-4rem)] flex-shrink-0">
      <nav className="flex flex-col gap-1 p-4">
        <p className="px-4 text-xs font-semibold text-brand-silver uppercase tracking-wider mb-2">Menu</p>
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-brand-blue/10 text-brand-blue"
                    : "text-brand-ink hover:bg-brand-bg hover:text-brand-blue"
                )
              }
            >
              <Icon className="h-5 w-5" />
              {link.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
