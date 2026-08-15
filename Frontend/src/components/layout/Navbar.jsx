import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, LogOut, User, Bell } from 'lucide-react';
import { Button } from '../ui/Button';
import { Link } from 'react-router-dom';
import { getNotifications } from '../../services/notificationService';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      getNotifications().then(res => {
        const count = (res.notifications || []).filter(n => !n.is_read).length;
        setUnreadCount(count);
      }).catch(err => console.error("Failed to load notifications", err));
    }
  }, [user]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-brand-silver/20 bg-white">
      <div className="flex h-16 items-center justify-between px-6">
        {/* Logo Section */}
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-brand-blue leading-none">BRACU</h1>
            <span className="text-[10px] font-semibold tracking-wider text-brand-silver uppercase">Parking System</span>
          </div>
        </div>

        {/* User Menu */}
        {user && (
          <div className="flex items-center gap-4">
            <Link to={`/${user.role}/notifications`} className="relative p-2 text-brand-silver hover:text-brand-blue transition-colors">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-status-danger text-[9px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
            
            <div className="hidden md:flex flex-col items-end border-l border-brand-silver/20 pl-4 ml-2">
              <span className="text-sm font-medium text-brand-ink">{user.name}</span>
              <span className="text-xs text-brand-silver capitalize px-2 py-0.5 bg-brand-bg rounded-full">{user.role}</span>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-bg border border-brand-silver/20 text-brand-blue">
              <User className="h-5 w-5" />
            </div>
            <Button variant="ghost" size="icon" onClick={logout} title="Logout">
              <LogOut className="h-5 w-5 text-brand-silver hover:text-status-danger transition-colors" />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
