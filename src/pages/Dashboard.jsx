// File: dataquest-frontend/src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import { Database, Server, GitBranch, Activity, Cpu, HardDrive, RefreshCw } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useToast } from '../context/ToastContext';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalRecords: 0, sqlRecords: 0, mongoRecords: 0,
    sqlLatency: 0, mongoLatency: 0, activeIndexes: 0,
    cpuUsage: 0, ramUsage: 0
  });
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/stats');
      const data = await res.json();
      setStats(data);

      // Update chart data (keep last 10 points)
      setChartData(prev => {
        const newData = [...prev, { 
          time: new Date().toLocaleTimeString().split(' ')[0], 
          sql: data.sqlLatency, 
          mongo: data.mongoLatency 
        }];
        return newData.slice(-10); // Keep last 10 data points
      });
    } catch (err) {
      console.error(err);
      showToast("Failed to fetch dashboard stats", "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchStats(); // Initial fetch
    const interval = setInterval(fetchStats, 5000); // Auto refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-slate-700 transition-colors">
      <div className="flex justify-between items-start relative z-10">
        <div>
          <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-slate-100">{value}</h3>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon size={24} className="text-white" />
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-4 relative z-10">{subtitle}</p>
      <div className={`absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity ${color.replace('bg-', 'text-')}`}>
        <Icon size={100} />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">System Overview</h2>
          <p className="text-slate-400">Live metrics from SQL Server and MongoDB</p>
        </div>
        <button 
          onClick={fetchStats}
          disabled={loading}
          className="bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} /> 
          {loading ? 'Syncing...' : 'Refresh'}
        </button>
      </div>

      {/* Primary Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Records" 
          value={stats.totalRecords.toLocaleString()} 
          icon={Database} 
          color="bg-blue-600"
          subtitle={`${stats.sqlRecords.toLocaleString()} in SQL, ${stats.mongoRecords.toLocaleString()} in Mongo`}
        />
        <StatCard 
          title="SQL Server Latency" 
          value={`${stats.sqlLatency} ms`} 
          icon={Server} 
          color="bg-emerald-600"
          subtitle="Live connection speed"
        />
        <StatCard 
          title="MongoDB Latency" 
          value={`${stats.mongoLatency} ms`} 
          icon={Server} 
          color="bg-emerald-600"
          subtitle="Live connection speed"
        />
        <StatCard 
          title="Active Indexes" 
          value={stats.activeIndexes} 
          icon={GitBranch} 
          color="bg-purple-600"
          subtitle="B-Tree & Geospatial indexes"
        />
      </div>

      {/* Hardware Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg flex items-center gap-6">
          <div className="p-4 bg-cyan-900/30 rounded-full"><Cpu size={32} className="text-cyan-400" /></div>
          <div className="flex-1">
            <div className="flex justify-between mb-2">
              <p className="text-slate-300 font-medium">CPU Utilization</p>
              <p className="text-cyan-400 font-bold">{stats.cpuUsage}%</p>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-2">
              <div className="bg-cyan-500 h-2 rounded-full transition-all duration-500" style={{ width: `${stats.cpuUsage}%` }}></div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg flex items-center gap-6">
          <div className="p-4 bg-purple-900/30 rounded-full"><HardDrive size={32} className="text-purple-400" /></div>
          <div className="flex-1">
            <div className="flex justify-between mb-2">
              <p className="text-slate-300 font-medium">RAM Utilization</p>
              <p className="text-purple-400 font-bold">{stats.ramUsage}%</p>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-2">
              <div className="bg-purple-500 h-2 rounded-full transition-all duration-500" style={{ width: `${stats.ramUsage}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Latency Comparison Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Activity className="text-cyan-400" size={20} />
            <h3 className="text-lg font-bold text-slate-100">Database Latency Trend (Live)</h3>
          </div>
          <span className="text-xs text-slate-500">Auto-refreshes every 5s</span>
        </div>
        
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorSql" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorMongo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f1f5f9' }}
                itemStyle={{ color: '#f1f5f9' }}
              />
              <Area type="monotone" dataKey="sql" name="SQL Server" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorSql)" />
              <Area type="monotone" dataKey="mongo" name="MongoDB" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorMongo)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}