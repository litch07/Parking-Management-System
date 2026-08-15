import React, { useState, useEffect } from 'react';
import { reportService } from '../../services/reportService';
import { useToast } from '../../components/ui/Toast';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import { Loader2, Calendar } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const COLORS = ['#253494', '#478765', '#d28e2c', '#c24b4e', '#8b8b8b'];

const AdminReports = () => {
  const [loading, setLoading] = useState(true);
  
  // Date range (defaults to last 7 days)
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const [usageData, setUsageData] = useState([]);
  const [revenueData, setRevenueData] = useState([
    { name: 'Parking Fees', value: 0 },
    { name: 'Fines', value: 0 }
  ]);
  const [unpaidFines, setUnpaidFines] = useState([]);

  const { addToast } = useToast();

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [usage, revenue, fines] = await Promise.all([
        reportService.getUsageReport(startDate, endDate),
        reportService.getRevenueReport(startDate, endDate),
        reportService.getUnpaidFinesReport()
      ]);

      // Process usage data for Recharts (Group by Date, zones as keys)
      const usageMap = {};
      const zoneNames = new Set();
      
      usage.usage.forEach(item => {
        // Date comes back as ISO string from MySQL DATE()
        const dateStr = new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        if (!usageMap[dateStr]) {
          usageMap[dateStr] = { date: dateStr };
        }
        usageMap[dateStr][item.zone_name] = item.check_ins;
        zoneNames.add(item.zone_name);
      });
      
      const processedUsage = Object.values(usageMap);
      
      setUsageData({
        data: processedUsage,
        zones: Array.from(zoneNames)
      });

      // Process revenue for PieChart
      setRevenueData([
        { name: 'Parking Fees', value: revenue.revenue.fee_revenue },
        { name: 'Fines', value: revenue.revenue.fine_revenue }
      ]);

      setUnpaidFines(fines);
    } catch (error) {
      console.error(error);
      addToast('Failed to load reports', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [startDate, endDate]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-brand-silver/20 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-ink">Analytical Reports</h1>
          <p className="text-brand-silver mt-1">Usage and financial analytics.</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white p-2 rounded-lg border border-brand-silver/20 shadow-sm">
          <Calendar className="h-5 w-5 text-brand-silver" />
          <input 
            type="date" 
            className="px-2 py-1 text-sm border-none focus:outline-none focus:ring-0 text-brand-ink"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <span className="text-brand-silver">to</span>
          <input 
            type="date" 
            className="px-2 py-1 text-sm border-none focus:outline-none focus:ring-0 text-brand-ink"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
           <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Usage Chart */}
            <div className="lg:col-span-2 bg-white rounded-lg border border-brand-silver/20 shadow-sm p-6">
              <h2 className="text-lg font-semibold text-brand-ink mb-6">Zone Usage (Check-ins per Day)</h2>
              <div className="h-72">
                {usageData.data.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-brand-silver">No usage data for this period.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={usageData.data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#999999' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#999999' }} />
                      <RechartsTooltip 
                        cursor={{ fill: '#F7F8FA' }}
                        contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
                      {usageData.zones.map((zone, index) => (
                        <Bar key={zone} dataKey={zone} stackId="a" fill={COLORS[index % COLORS.length]} radius={[2, 2, 0, 0]} />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Revenue Chart */}
            <div className="bg-white rounded-lg border border-brand-silver/20 shadow-sm p-6">
              <h2 className="text-lg font-semibold text-brand-ink mb-6">Revenue Split</h2>
              <div className="h-72">
                {revenueData[0].value === 0 && revenueData[1].value === 0 ? (
                  <div className="flex h-full items-center justify-center text-brand-silver">No revenue for this period.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={revenueData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {revenueData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? '#253494' : '#c24b4e'} />
                        ))}
                      </Pie>
                      <RechartsTooltip 
                        formatter={(value) => `৳${value}`}
                        contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB' }}
                      />
                      <Legend iconType="circle" verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
                
                <div className="text-center mt-2">
                  <p className="text-sm text-brand-silver">Total Revenue</p>
                  <p className="text-2xl font-bold text-brand-ink">
                    ৳{revenueData.reduce((sum, item) => sum + item.value, 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Unpaid Fines Table */}
          <div className="bg-white rounded-lg border border-brand-silver/20 shadow-sm overflow-hidden mt-6">
            <div className="p-4 border-b border-brand-silver/20">
              <h2 className="text-lg font-semibold text-brand-ink">Unpaid Fines</h2>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fine ID</TableHead>
                  <TableHead>Issue Date</TableHead>
                  <TableHead>Vehicle & Owner</TableHead>
                  <TableHead>Violation</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {unpaidFines.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-brand-silver">
                      No unpaid fines. Good job!
                    </TableCell>
                  </TableRow>
                ) : (
                  unpaidFines.map((f) => (
                    <TableRow key={f.fine_id}>
                      <TableCell className="font-medium text-brand-ink">#{f.fine_id}</TableCell>
                      <TableCell className="text-sm">{new Date(f.issue_date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="font-medium text-brand-ink">{f.license_plate}</div>
                        <div className="text-xs text-brand-silver">{f.owner_name} ({f.owner_email})</div>
                      </TableCell>
                      <TableCell className="text-sm">{f.violation_type}</TableCell>
                      <TableCell className="font-medium text-brand-ink">৳{f.amount}</TableCell>
                      <TableCell>
                        <Badge variant="danger">Unpaid</Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminReports;
