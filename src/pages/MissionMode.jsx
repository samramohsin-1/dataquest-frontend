// File: dataquest-frontend/src/pages/MissionMode.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Target, CheckCircle, Circle, ArrowRight,
  Terminal, Search, Layers, GitBranch, Network, MapPin, Swords
} from 'lucide-react';

const MISSIONS = [
  {
    id: 'index-master',
    title: 'Index Master',
    difficulty: 'Intermediate',
    points: 100,
    path: '/query-lab',
    icon: Terminal,
    color: 'text-cyan-400',
    bg: 'bg-cyan-900/20 border-cyan-800/50',
    description: 'Run an indexed vs non-indexed benchmark and inspect IXSCAN vs COLLSCAN execution plans.',
    skills: ['B-Tree Indexing', 'explain("executionStats")', 'Query Optimization'],
  },
  {
    id: 'query-detective',
    title: 'Query Detective',
    difficulty: 'Intermediate',
    points: 120,
    path: '/detective',
    icon: Search,
    color: 'text-purple-400',
    bg: 'bg-purple-900/20 border-purple-800/50',
    description: 'Optimize slow SQL and MongoDB queries and validate them against live databases.',
    skills: ['Projection Pushdown', 'Selectivity', 'Query Rewriting'],
  },
  {
    id: 'normalization-expert',
    title: 'Normalization Expert',
    difficulty: 'Advanced',
    points: 150,
    path: '/normalization',
    icon: Layers,
    color: 'text-emerald-400',
    bg: 'bg-emerald-900/20 border-emerald-800/50',
    description: 'Decompose datasets from UNF through 5NF and eliminate insert, update, and delete anomalies.',
    skills: ['1NF–5NF', 'Functional Dependencies', 'Lossless Decomposition'],
  },
  {
    id: 'tree-architect',
    title: 'Tree Architect',
    difficulty: 'Intermediate',
    points: 100,
    path: '/tree-studio',
    icon: GitBranch,
    color: 'text-amber-400',
    bg: 'bg-amber-900/20 border-amber-800/50',
    description: 'Demonstrate B-Tree / B+ Tree node behavior and hash bucket indexing.',
    skills: ['B-Tree / B+ Tree', 'Node Splitting', 'Hash Indexing'],
  },
  {
    id: 'shard-commander',
    title: 'Shard Commander',
    difficulty: 'Advanced',
    points: 140,
    path: '/sharding',
    icon: Network,
    color: 'text-blue-400',
    bg: 'bg-blue-900/20 border-blue-800/50',
    description: 'Route targeted queries across shards using range and hashed shard keys.',
    skills: ['Shard Keys', 'Mongos Routing', 'Data Distribution'],
  },
  {
    id: 'geo-explorer',
    title: 'Geo Explorer',
    difficulty: 'Intermediate',
    points: 110,
    path: '/geo',
    icon: MapPin,
    color: 'text-teal-400',
    bg: 'bg-teal-900/20 border-teal-800/50',
    description: 'Execute MongoDB 2dsphere $near geospatial queries and inspect spatial radius results.',
    skills: ['2dsphere Index', '$near Queries', 'GeoJSON'],
  },
  {
    id: 'battle-arena',
    title: 'Database Duelist',
    difficulty: 'Advanced',
    points: 130,
    path: '/battle-arena',
    icon: Swords,
    color: 'text-rose-400',
    bg: 'bg-rose-900/20 border-rose-800/50',
    description: 'Benchmark equivalent SQL Server and MongoDB read and aggregation workloads.',
    skills: ['SQL vs NoSQL', 'Aggregation Pipelines', 'Benchmarking'],
  },
];

export default function MissionMode() {
  const [completed, setCompleted] = useState([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('dq_mission_progress') || '[]');
      setCompleted(saved);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const toggleMission = (id) => {
    const updated = completed.includes(id)
      ? completed.filter((m) => m !== id)
      : [...completed, id];
    setCompleted(updated);
    localStorage.setItem('dq_mission_progress', JSON.stringify(updated));
  };

  const totalPoints = MISSIONS.reduce(
    (sum, m) => (completed.includes(m.id) ? sum + m.points : sum),
    0
  );
  const completionPercent = Math.round((completed.length / MISSIONS.length) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Target className="text-cyan-400" /> Mission Mode
          </h2>
          <p className="text-slate-400">
            Track mastery of Advanced Database Systems modules and practical challenges
          </p>
        </div>
        <div className="flex gap-6">
          <div className="text-right">
            <p className="text-xs text-slate-400 uppercase">Mastery Score</p>
            <p className="text-3xl font-bold text-cyan-400">
              {totalPoints} <span className="text-sm text-slate-500">pts</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400 uppercase">Completed</p>
            <p className="text-3xl font-bold text-emerald-400">
              {completed.length}/{MISSIONS.length}
            </p>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex justify-between text-sm text-slate-300 mb-2">
          <span>Overall Completion</span>
          <span className="font-bold text-cyan-400">{completionPercent}%</span>
        </div>
        <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
          <div
            className="bg-gradient-to-r from-cyan-500 to-emerald-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </div>

      {/* Missions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {MISSIONS.map((m) => {
          const isDone = completed.includes(m.id);
          const Icon = m.icon;
          return (
            <div
              key={m.id}
              className={`bg-slate-900 border rounded-xl p-5 flex flex-col justify-between transition-all ${
                isDone
                  ? 'border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.1)]'
                  : 'border-slate-800'
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div className={`p-3 rounded-lg border ${m.bg}`}>
                    <Icon size={22} className={m.color} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {m.difficulty}
                    </span>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-cyan-900/30 text-cyan-300 border border-cyan-800">
                      +{m.points} pts
                    </span>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-100">{m.title}</h3>
                <p className="text-sm text-slate-400 mt-1">{m.description}</p>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {m.skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-[11px] px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400 font-mono"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-800">
                <Link
                  to={m.path}
                  className="text-sm font-medium text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5"
                >
                  Open Module <ArrowRight size={15} />
                </Link>

                <button
                  onClick={() => toggleMission(m.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-colors ${
                    isDone
                      ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-600/30'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {isDone ? <CheckCircle size={15} /> : <Circle size={15} />}
                  {isDone ? 'Completed' : 'Mark Complete'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}