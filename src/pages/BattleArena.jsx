// File: dataquest-frontend/src/pages/BattleArena.jsx
import { useState } from 'react';
import { Swords, Server, Database, Zap, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function BattleArena() {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const runBattle = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/battle-arena');
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  // Format data for the Recharts Bar Chart
  const chartData = results ? [
    { name: 'Read (50 rows)', SQL: results.read.sql_time, MongoDB: results.read.mongo_time },
    { name: 'Aggregation (Group By)', SQL: results.aggregate.sql_time, MongoDB: results.aggregate.mongo_time },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Swords className="text-cyan-400" /> Database Battle Arena
          </h2>
          <p className="text-slate-400">Benchmark SQL Server vs MongoDB in real-time</p>
        </div>
        <button 
          onClick={runBattle}
          disabled={loading}
          className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-colors disabled:opacity-50 shadow-[0_0_15px_rgba(34,211,238,0.3)]"
        >
          <Zap size={18} /> {loading ? 'Running Benchmarks...' : 'Start Battle'}
        </button>
      </div>

      {/* Comparison Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* SQL Server Panel */}
        <div className="bg-slate-900 border border-blue-900/50 rounded-xl p-6 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10"><Server size={100} /></div>
          <h3 className="text-xl font-bold text-blue-400 mb-4 flex items-center gap-2">
            <Server size={20} /> SQL Server
          </h3>
          {results ? (
            <div className="space-y-4 relative z-10">
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                <p className="text-xs text-slate-400 mb-1">Read Operation</p>
                <p className="text-2xl font-mono font-bold text-slate-200">{results.read.sql_time} <span className="text-sm text-slate-500">ms</span></p>
                <p className="text-xs text-slate-500">{results.read.sql_count} rows fetched</p>
              </div>
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                <p className="text-xs text-slate-400 mb-1">Aggregation</p>
                <p className="text-2xl font-mono font-bold text-slate-200">{results.aggregate.sql_time} <span className="text-sm text-slate-500">ms</span></p>
                <p className="text-xs text-slate-500">{results.aggregate.sql_count} groups returned</p>
              </div>
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-slate-600 italic">Awaiting battle...</div>
          )}
        </div>

        {/* MongoDB Panel */}
        <div className="bg-slate-900 border border-emerald-900/50 rounded-xl p-6 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10"><Database size={100} /></div>
          <h3 className="text-xl font-bold text-emerald-400 mb-4 flex items-center gap-2">
            <Database size={20} /> MongoDB
          </h3>
          {results ? (
            <div className="space-y-4 relative z-10">
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                <p className="text-xs text-slate-400 mb-1">Read Operation</p>
                <p className="text-2xl font-mono font-bold text-slate-200">{results.read.mongo_time} <span className="text-sm text-slate-500">ms</span></p>
                <p className="text-xs text-slate-500">{results.read.mongo_count} rows fetched</p>
              </div>
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                <p className="text-xs text-slate-400 mb-1">Aggregation</p>
                <p className="text-2xl font-mono font-bold text-slate-200">{results.aggregate.mongo_time} <span className="text-sm text-slate-500">ms</span></p>
                <p className="text-xs text-slate-500">{results.aggregate.mongo_count} groups returned</p>
              </div>
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-slate-600 italic">Awaiting battle...</div>
          )}
        </div>
      </div>

      {/* Visual Comparison Chart */}
      {results && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg mt-8">
          <h3 className="text-lg font-bold text-slate-100 mb-6 flex items-center gap-2">
            <Clock size={20} className="text-cyan-400" /> Execution Time Comparison (Lower is Better)
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" label={{ value: 'Time (ms)', angle: -90, position: 'insideLeft', fill: '#64748b' }} />
                <Tooltip 
                  cursor={{fill: '#1e293b'}}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f1f5f9' }}
                />
                <Legend />
                <Bar dataKey="SQL" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="MongoDB" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}