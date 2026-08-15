import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';

const PlaceholderDashboard = ({ title }) => {
  const { user } = useAuth();
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-brand-blue">
          {title || `${user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)} Dashboard`}
        </h2>
        <p className="text-brand-silver mt-1">
          Welcome back, {user?.full_name}.
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Phase X Module</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-brand-ink">
            This module has not been built yet. It will be implemented in a future phase.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PlaceholderDashboard;
