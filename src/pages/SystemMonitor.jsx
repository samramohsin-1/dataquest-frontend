import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Cpu, HardDrive, Activity, Server } from 'lucide-react';

export default function SystemMonitor() {
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ cpu_usage: 0, ram_usage: 0, disk_usage: 0, api_latency_ms: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/system-stats');
        const data = await response.json();
        
        setStats(data);
        
        // Keep the last 20 data points for the chart
        setHistory(prev => {
          const newHistory = [...prev, { 
            time: new Date().toLocaleTimeString().split(' ')[0], 
            cpu: data.cpu_usage, 
            ram: data.ram_usage 
          }];
          return newHistory.slice(-20);
        });
      } catch (error) {
        console.error("Failed to fetch system stats");
      }
    };

    fetchStats(); // Fetch immediately
    const interval = setInterval(fetchStats, 2000); // Then fetch every 2 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-100">System Monitor</h2>
        <p className="text-slate-400">Real-time hardware and API performance metrics</p>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
          <div className="p-3 bg-cyan-900/50 rounded-lg text-cyan-400"><Cpu size={24} /></div>
          <div>
            <p className="text-xs text-slate-400">CPU Usage</p>
            <p className="text-xl font-bold text-slate-100">{stats.cpu_usage}%</p>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
          <div className="p-3 bg-purple-900/50 rounded-lg text-purple-400"><Activity size={24} /></div>
          <div>
            <p className="text-xs text-slate-400">RAM Usage</p>
            <p className="text-xl font-bold text-slate-100">{stats.ram_usage}%</p>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
          <div className="p-3 bg-emerald-900/50 rounded-lg text-emerald-400"><HardDrive size={24} /></div>
          <div>
            <p className="text-xs text-slate-400">Disk Usage</p>
            <p className="text-xl font-bold text-slate-100">{stats.disk_usage}%</p>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
          <div className="p-3 bg-orange-900/50 rounded-lg text-orange-400"><Server size={24} /></div>
          <div>
            <p className="text-xs text-slate-400">API Latency</p>
            <p className="text-xl font-bold text-slate-100">{stats.api_latency_ms} ms</p>
          </div>
        </div>
      </div>

      {/* Live Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-lg font-bold text-slate-100 mb-6">Resource Usage Over Time</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history}>
              <defs>
                <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorRam" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c084fc" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#c084fc" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f1f5f9' }} />
              <Area type="monotone" dataKey="cpu" name="CPU %" stroke="#22d3ee" strokeWidth={2} fillOpacity={1} fill="url(#colorCpu)" />
              <Area type="monotone" dataKey="ram" name="RAM %" stroke="#c084fc" strokeWidth={2} fillOpacity={1} fill="url(#colorRam)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}