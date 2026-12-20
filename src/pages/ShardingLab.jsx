// File: dataquest-frontend/src/pages/ShardingLab.jsx
import { useState, useEffect } from 'react';
import {
  Network, Server, Database, ArrowDown, Swords, Zap,
  Trophy, ShieldAlert, CheckCircle, Flame, RefreshCw, Info
} from 'lucide-react';

const MISSIONS = [
  {
    id: 'targeted-city',
    title: 'Targeted Read (City Shard Key)',
    desc: 'Run a query on cityName = "Lahore" using cityName shard key.',
    xp: 120,
    shardKey: 'cityName',
    field: 'cityName',
    value: 'Lahore',
    wantsTargeted: true,
  },
  {
    id: 'scatter-trap',
    title: 'The Scatter-Gather Trap',
    desc: 'Query category = "Park" (non-shard-key) and observe broadcast scan penalty.',
    xp: 80,
    shardKey: 'cityName',
    field: 'category',
    value: 'Park',
    wantsTargeted: false,
  },
  {
    id: 'hashed-id',
    title: 'Hashed Shard Key Routing',
    desc: 'Switch to id shard key and query id = 42.',
    xp: 150,
    shardKey: 'id',
    field: 'id',
    value: '42',
    wantsTargeted: true,
  },
  {
    id: 'rating-range',
    title: 'Range Partition by Rating',
    desc: 'Switch to rating shard key and query rating >= 4.5.',
    xp: 140,
    shardKey: 'rating',
    field: 'rating',
    value: '4.5',
    wantsTargeted: true,
  },
];

export default function ShardingLab() {
  const [shardKey, setShardKey] = useState('cityName');
  const [field, setField] = useState('cityName');
  const [value, setValue] = useState('Lahore');
  const [cluster, setCluster] = useState(null);
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);

  // Game state
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [budget, setBudget] = useState(100);
  const [completedMissions, setCompletedMissions] = useState([]);
  const [activeMission, setActiveMission] = useState(MISSIONS[0]);
  const [logMsg, setLogMsg] = useState(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('dq_shard_commander') || '{}');
      if (saved.xp) setXp(saved.xp);
      if (saved.completed) setCompletedMissions(saved.completed);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const saveGame = (newXp, newCompleted) => {
    setXp(newXp);
    setCompletedMissions(newCompleted);
    localStorage.setItem(
      'dq_shard_commander',
      JSON.stringify({ xp: newXp, completed: newCompleted })
    );
  };

  const loadClusterStats = async (key = shardKey) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/sharding/cluster-stats?shardKey=${key}`);
      const data = await res.json();
      setCluster(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadClusterStats(shardKey);
  }, [shardKey]);

  const executeGameQuery = async () => {
    if (!value.trim()) return;
    setRunning(true);
    setResult(null);

    try {
      const res = await fetch('http://127.0.0.1:8000/api/sharding/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shardKey, field, value }),
      });
      const data = await res.json();
      setResult(data);

      const targeted = data.routingType === 'TARGETED';
      const nextStreak = targeted ? streak + 1 : 0;
      setStreak(nextStreak);

      // Latency budget mechanic
      const budgetDelta = targeted ? 5 : -18;
      setBudget((b) => Math.max(0, Math.min(100, b + budgetDelta)));

      // Mission / XP reward
      const missionDone = MISSIONS.find(
        (m) =>
          m.shardKey === shardKey &&
          m.field === field &&
          m.value.toLowerCase() === value.toLowerCase() &&
          ((m.wantsTargeted && targeted) || (!m.wantsTargeted && !targeted))
      );

      if (missionDone && !completedMissions.includes(missionDone.id)) {
        const bonus = nextStreak >= 2 ? 25 : 0;
        const newXp = xp + missionDone.xp + bonus;
        const newCompleted = [...completedMissions, missionDone.id];
        saveGame(newXp, newCompleted);
        setLogMsg({
          success: true,
          text: `Mission "${missionDone.title}" cleared! +${missionDone.xp + bonus} XP${bonus ? ' (Streak Bonus!)' : ''}`,
        });
      } else if (targeted) {
        setLogMsg({
          success: true,
          text: `Targeted shard hit! Only ${data.shardsHit.length} shard queried (${data.latencyMs} ms).`,
        });
      } else {
        setLogMsg({
          success: false,
          text: `Scatter-Gather penalty! Broadcast to all 3 shards — examined ${data.totalExamined.toLocaleString()} docs.`,
        });
      }
    } catch (err) {
      console.error(err);
    }
    setRunning(false);
  };

  const loadMission = (m) => {
    setActiveMission(m);
    setShardKey(m.shardKey);
    setField(m.field);
    setValue(m.value);
    setResult(null);
    setLogMsg(null);
  };

  const rank = xp >= 500 ? 'Grand Shard Commander' : xp >= 250 ? 'Cluster Architect' : xp >= 100 ? 'Router Operator' : 'Cadet';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Swords className="text-cyan-400" /> Shard Commander
          </h2>
          <p className="text-slate-400">
            Route targeted vs scatter-gather queries across live MongoDB partitions
          </p>
        </div>
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-950/40 border border-amber-800/60 text-amber-300 text-xs self-start">
          <Info size={14} /> Single-node partition engine backed by live 20k MongoDB documents
        </span>
      </div>

      {/* Game HUD */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
          <div className="p-2.5 bg-cyan-900/30 rounded-lg text-cyan-400"><Trophy size={20} /></div>
          <div>
            <p className="text-xs text-slate-400">Rank / XP</p>
            <p className="text-lg font-bold text-slate-100">{xp} XP</p>
            <p className="text-[11px] text-cyan-400">{rank}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
          <div className="p-2.5 bg-orange-900/30 rounded-lg text-orange-400"><Flame size={20} /></div>
          <div>
            <p className="text-xs text-slate-400">Targeted Streak</p>
            <p className="text-lg font-bold text-slate-100">{streak}x</p>
            <p className="text-[11px] text-slate-500">Consecutive targeted hits</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-400">Cluster Latency Budget</span>
            <span className={`font-bold ${budget < 40 ? 'text-red-400' : 'text-emerald-400'}`}>{budget}%</span>
          </div>
          <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
            <div
              className={`h-2.5 transition-all duration-300 ${budget < 40 ? 'bg-red-500' : 'bg-emerald-500'}`}
              style={{ width: `${budget}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Scatter-gather queries drain budget</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
          <div className="p-2.5 bg-purple-900/30 rounded-lg text-purple-400"><Zap size={20} /></div>
          <div>
            <p className="text-xs text-slate-400">Missions Cleared</p>
            <p className="text-lg font-bold text-slate-100">{completedMissions.length}/{MISSIONS.length}</p>
          </div>
        </div>
      </div>

      {/* Missions Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400">Missions</h3>
          <button
            onClick={() => {
              setBudget(100);
              setStreak(0);
              setLogMsg(null);
            }}
            className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
          >
            <RefreshCw size={13} /> Reset Budget & Streak
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {MISSIONS.map((m) => {
            const done = completedMissions.includes(m.id);
            const active = activeMission.id === m.id;
            return (
              <button
                key={m.id}
                onClick={() => loadMission(m)}
                className={`text-left p-3.5 rounded-lg border transition-all ${
                  active
                    ? 'bg-slate-800 border-cyan-500/60 shadow-[0_0_12px_rgba(34,211,238,0.15)]'
                    : 'bg-slate-950 border-slate-800 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-cyan-400">+{m.xp} XP</span>
                  {done && <CheckCircle size={15} className="text-emerald-400" />}
                </div>
                <p className="text-sm font-semibold text-slate-100">{m.title}</p>
                <p className="text-xs text-slate-400 mt-1">{m.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Query Control Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Shard Key</label>
            <select
              value={shardKey}
              onChange={(e) => {
                setShardKey(e.target.value);
                setField(e.target.value === 'rating' ? 'rating' : e.target.value);
                setResult(null);
              }}
              className="w-full bg-slate-950 border border-slate-700 text-cyan-300 px-3 py-2 rounded-lg font-mono text-sm"
            >
              <option value="cityName">cityName (Range)</option>
              <option value="id">id (Hashed % 3)</option>
              <option value="rating">rating (Range)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Query Field</label>
            <select
              value={field}
              onChange={(e) => setField(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 px-3 py-2 rounded-lg font-mono text-sm"
            >
              <option value="cityName">cityName</option>
              <option value="category">category (Non-key)</option>
              <option value="id">id</option>
              <option value="rating">rating</option>
              <option value="activityName">activityName (Non-key)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Query Value</label>
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g. Lahore, Park, 42, 4.5"
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 px-3 py-2 rounded-lg font-mono text-sm"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={executeGameQuery}
              disabled={running}
              className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Zap size={16} /> {running ? 'Routing...' : 'Execute Query'}
            </button>
          </div>
        </div>

        {logMsg && (
          <div
            className={`p-3.5 rounded-lg border text-sm flex items-center gap-2 ${
              logMsg.success
                ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                : 'bg-amber-950/40 border-amber-800 text-amber-300'
            }`}
          >
            {logMsg.success ? <CheckCircle size={17} /> : <ShieldAlert size={17} />}
            <span>{logMsg.text}</span>
          </div>
        )}
      </div>

      {/* Cluster Diagram */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col items-center">
        <div className="bg-slate-800 border border-slate-700 px-5 py-2.5 rounded-lg flex items-center gap-2 mb-3">
          <Database size={16} className="text-slate-400" />
          <span className="text-sm text-slate-200 font-medium">Client Query ({field} = "{value}")</span>
        </div>

        <ArrowDown size={20} className="text-slate-600 mb-3" />

        <div
          className={`px-6 py-3 rounded-xl flex items-center gap-3 mb-6 border-2 transition-all ${
            result
              ? result.routingType === 'TARGETED'
                ? 'bg-cyan-900/30 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.3)]'
                : 'bg-red-900/30 border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)]'
              : 'bg-cyan-900/20 border-cyan-500/60'
          }`}
        >
          <Network size={22} className={result?.routingType === 'SCATTER_GATHER' ? 'text-red-400' : 'text-cyan-400'} />
          <div>
            <h4 className="font-bold text-sm text-slate-100">Mongos Router</h4>
            <p className="text-xs text-slate-400">
              {result
                ? result.routingType === 'TARGETED'
                  ? 'Targeted Routing (1 Shard)'
                  : 'Scatter-Gather Broadcast (All 3 Shards)'
                : 'Waiting for query...'}
            </p>
          </div>
        </div>

        <div className="w-3/4 h-6 border-t-2 border-l-2 border-r-2 border-slate-700 rounded-t-lg mb-3" />

        {/* Shards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
          {(cluster?.shards || []).map((s) => {
            const hitInfo = result?.perShard?.find((p) => p.id === s.id);
            const wasHit = hitInfo?.hit;
            const colorBorder =
              s.id === 1 ? 'border-blue-500/70' : s.id === 2 ? 'border-emerald-500/70' : 'border-purple-500/70';

            return (
              <div
                key={s.id}
                className={`rounded-xl p-4 border-2 bg-slate-950 transition-all ${
                  wasHit
                    ? result.routingType === 'TARGETED'
                      ? 'border-cyan-400 ring-2 ring-cyan-400/40 scale-[1.02]'
                      : 'border-red-500 ring-2 ring-red-500/40'
                    : wasHit === false
                    ? 'opacity-40 border-slate-800'
                    : colorBorder
                }`}
              >
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Server size={17} className="text-slate-300" />
                    <span className="font-bold text-slate-100 text-sm">{s.name}</span>
                  </div>
                  {s.hotspot && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-900/50 text-amber-300 border border-amber-700">
                      Hotspot
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-400 font-mono mb-2">{s.range}</p>
                <p className="text-lg font-bold text-cyan-300">
                  {s.records.toLocaleString()} <span className="text-xs text-slate-500">docs ({s.percent}%)</span>
                </p>
                <div className="w-full bg-slate-900 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-cyan-500 h-1.5" style={{ width: `${s.percent}%` }} />
                </div>

                {wasHit && (
                  <div className="mt-3 pt-2.5 border-t border-slate-800 text-xs font-mono text-slate-300 space-y-0.5">
                    <div>Scanned: <span className="text-amber-300">{hitInfo.examined.toLocaleString()}</span></div>
                    <div>Returned: <span className="text-emerald-300">{hitInfo.returned.toLocaleString()}</span></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Result Summary */}
      {result && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap justify-between items-center gap-4 text-sm">
          <div>
            <span className="text-slate-400">Routing Mode: </span>
            <strong className={result.routingType === 'TARGETED' ? 'text-emerald-400' : 'text-red-400'}>
              {result.routingType}
            </strong>
          </div>
          <div>
            <span className="text-slate-400">Shards Hit: </span>
            <strong className="text-slate-100">{result.shardsHit.length} / 3</strong>
          </div>
          <div>
            <span className="text-slate-400">Total Docs Examined: </span>
            <strong className="text-amber-300">{result.totalExamined.toLocaleString()}</strong>
          </div>
          <div>
            <span className="text-slate-400">Matches Returned: </span>
            <strong className="text-cyan-300">{result.totalReturned.toLocaleString()}</strong>
          </div>
          <div>
            <span className="text-slate-400">Real Latency: </span>
            <strong className="text-emerald-400">{result.latencyMs} ms</strong>
          </div>
        </div>
      )}
    </div>
  );
}