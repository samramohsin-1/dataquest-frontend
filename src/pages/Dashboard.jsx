import { Database, Server, GitBranch, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Temporary mock data for the chart
const chartData = [
  { name: '10:00', queries: 12 },
  { name: '10:05', queries: 19 },
  { name: '10:10', queries: 15 },
  { name: '10:15', queries: 45 },
  { name: '10:20', queries: 32 },
  { name: '10:25', queries: 60 },
  { name: '10:30', queries: 40 },
];

const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between shadow-lg">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-slate-100">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
    <p className="text-xs text-slate-500 mt-4">{subtitle}</p>
  </div>
);

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">System Overview</h2>
          <p className="text-slate-400">Welcome to DataQuest. Here is the current database status.</p>
        </div>
        <button className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-lg font-medium transition-colors">
          Refresh Data
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Records" 
          value="45,203" 
          icon={Database} 
          color="bg-blue-600"
          subtitle="Across SQL Server & MongoDB"
        />
        <StatCard 
          title="SQL Server Status" 
          value="Connected" 
          icon={Server} 
          color="bg-emerald-600"
          subtitle="Latency: 4ms"
        />
        <StatCard 
          title="MongoDB Status" 
          value="Connected" 
          icon={Server} 
          color="bg-emerald-600"
          subtitle="Latency: 7ms"
        />
        <StatCard 
          title="Active Indexes" 
          value="12" 
          icon={GitBranch} 
          color="bg-purple-600"
          subtitle="Across all collections"
        />
      </div>

      {/* Charts & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart Area */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="text-cyan-400" size={20} />
            <h3 className="text-lg font-bold text-slate-100">Query Execution Trend</h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorQueries" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f1f5f9' }}
                  itemStyle={{ color: '#22d3ee' }}
                />
                <Area type="monotone" dataKey="queries" stroke="#22d3ee" strokeWidth={3} fillOpacity={1} fill="url(#colorQueries)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-bold text-slate-100 mb-6">Recent Activities</h3>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="flex items-start gap-3 border-b border-slate-800/50 pb-3 last:border-0">
                <div className="w-2 h-2 mt-2 rounded-full bg-cyan-500"></div>
                <div>
                  <p className="text-sm text-slate-300 font-medium">Executed SELECT query on Locations</p>
                  <p className="text-xs text-slate-500">2 minutes ago</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}