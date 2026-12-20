// File: dataquest-frontend/src/pages/QueryLab.jsx
import { useState, useEffect } from 'react';
import { 
  Play, Database, Server, Clock, Zap, FileSearch, 
  History, Bookmark, Trash2, Search, Save 
} from 'lucide-react';

const defaultSavedQueries = [
  { id: 1, db: 'SQL', name: 'Top 10 High Ratings', query: 'SELECT TOP 10 * FROM dbo.CityData ORDER BY rating DESC' },
  { id: 2, db: 'SQL', name: 'City Activity Count', query: 'SELECT cityName, COUNT(*) AS total FROM dbo.CityData GROUP BY cityName' },
  { id: 3, db: 'MongoDB', name: 'Indexed City Query', query: '{"cityName": "Karachi"}' },
  { id: 4, db: 'MongoDB', name: 'High Rating Filter (>4.5)', query: '{"rating": {"$gt": 4.5}}' },
];

export default function QueryLab() {
  const [dbType, setDbType] = useState('SQL');
  const [query, setQuery] = useState('SELECT TOP 5 * FROM dbo.CityData');
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [execTime, setExecTime] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);

  // Benchmark states
  const [benchmark, setBenchmark] = useState(null);
  const [isBenchmarking, setIsBenchmarking] = useState(false);

  // Explain plan states
  const [explainResult, setExplainResult] = useState(null);
  const [isExplaining, setIsExplaining] = useState(false);

  // Query History & Saved Queries
  const [history, setHistory] = useState([]);
  const [historyFilter, setHistoryFilter] = useState('');
  const [historyDbFilter, setHistoryDbFilter] = useState('ALL');
  const [savedQueries, setSavedQueries] = useState(defaultSavedQueries);
  const [saveName, setSaveName] = useState('');
  const [showSaveInput, setShowSaveInput] = useState(false);

  // Load history & saved queries from localStorage on mount
  useEffect(() => {
    try {
      const storedHistory = JSON.parse(localStorage.getItem('dq_query_history') || '[]');
      setHistory(storedHistory);
      const storedSaved = JSON.parse(localStorage.getItem('dq_saved_queries') || 'null');
      if (storedSaved && storedSaved.length > 0) setSavedQueries(storedSaved);
    } catch (e) {
      console.error('Failed loading history', e);
    }
  }, []);

  const persistHistory = (newHistory) => {
    setHistory(newHistory);
    localStorage.setItem('dq_query_history', JSON.stringify(newHistory.slice(0, 30)));
  };

  const addHistoryEntry = (entry) => {
    const updated = [entry, ...history].slice(0, 30);
    persistHistory(updated);
  };

  const handleExecute = async () => {
    if (!query.trim()) return;
    setIsExecuting(true);
    setError(null);
    setResults(null);
    setExplainResult(null);
    const start = performance.now();

    try {
      const response = await fetch('http://127.0.0.1:8000/api/execute-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ db_type: dbType, query: query })
      });
      const data = await response.json();
      const end = performance.now();
      const duration = (end - start).toFixed(2);
      setExecTime(duration);

      if (data.status === 'error') {
        setError(data.message);
        addHistoryEntry({
          id: Date.now(),
          db: dbType,
          query,
          timeMs: Number(duration),
          rows: 0,
          status: 'error',
          timestamp: new Date().toLocaleTimeString()
        });
      } else {
        setResults(data);
        addHistoryEntry({
          id: Date.now(),
          db: dbType,
          query,
          timeMs: Number(duration),
          rows: data.row_count,
          status: 'success',
          timestamp: new Date().toLocaleTimeString()
        });
      }
    } catch (err) {
      setError('Failed to connect to backend.');
    }
    setIsExecuting(false);
  };

  const handleDbChange = (type) => {
    setDbType(type);
    setResults(null);
    setError(null);
    setExplainResult(null);
    if (type === 'SQL') {
      setQuery('SELECT TOP 10 * FROM dbo.CityData');
    } else {
      setQuery('{"cityName": "Karachi"}');
    }
  };

  const runBenchmark = async () => {
    setIsBenchmarking(true);
    setBenchmark(null);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/benchmark');
      const data = await response.json();
      setBenchmark(data);
    } catch (err) {
      console.error(err);
    }
    setIsBenchmarking(false);
  };

  const runExplain = async () => {
    setIsExplaining(true);
    setExplainResult(null);
    setError(null);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/explain-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ db_type: 'MongoDB', query: query })
      });
      const data = await response.json();
      if (data.status === 'error') {
        setError(data.message);
      } else {
        setExplainResult(data.metrics);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to analyze query.');
    }
    setIsExplaining(false);
  };

  const handleSaveQuery = () => {
    if (!saveName.trim() || !query.trim()) return;
    const newItem = {
      id: Date.now(),
      db: dbType,
      name: saveName.trim(),
      query: query.trim()
    };
    const updated = [newItem, ...savedQueries];
    setSavedQueries(updated);
    localStorage.setItem('dq_saved_queries', JSON.stringify(updated));
    setSaveName('');
    setShowSaveInput(false);
  };

  const deleteSavedQuery = (id) => {
    const updated = savedQueries.filter((q) => q.id !== id);
    setSavedQueries(updated);
    localStorage.setItem('dq_saved_queries', JSON.stringify(updated));
  };

  const filteredHistory = history.filter((item) => {
    const matchesDb = historyDbFilter === 'ALL' || item.db === historyDbFilter;
    const matchesText = item.query.toLowerCase().includes(historyFilter.toLowerCase());
    return matchesDb && matchesText;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-100">Query Studio</h2>
        <p className="text-slate-400">Execute live SQL and MongoDB queries with execution plans, benchmarking, and history</p>
      </div>

      {/* Database Selector */}
      <div className="flex flex-wrap gap-4">
        <button
          onClick={() => handleDbChange('SQL')}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
            dbType === 'SQL'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'
          }`}
        >
          <Server size={18} /> SQL Server
        </button>
        <button
          onClick={() => handleDbChange('MongoDB')}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
            dbType === 'MongoDB'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'
          }`}
        >
          <Database size={18} /> MongoDB
        </button>
      </div>

      {/* Query Editor */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
          <label className="text-sm font-medium text-slate-300">
            {dbType === 'SQL' ? 'T-SQL Query Editor' : 'MongoDB Find Query Editor (JSON)'}
          </label>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <Clock size={14} /> {execTime ? `Execution time: ${execTime} ms` : 'Not executed yet'}
          </div>
        </div>

        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-sm p-4 rounded-lg focus:outline-none focus:border-cyan-500 min-h-[120px]"
          spellCheck="false"
        />

        <div className="flex flex-wrap items-center gap-4 mt-4">
          <button
            onClick={handleExecute}
            disabled={isExecuting}
            className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            <Play size={18} /> {isExecuting ? 'Executing...' : 'Run Query'}
          </button>

          {dbType === 'MongoDB' && (
            <button
              onClick={runExplain}
              disabled={isExplaining}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              <FileSearch size={18} /> {isExplaining ? 'Analyzing...' : 'Explain Query Plan'}
            </button>
          )}

          <button
            onClick={() => setShowSaveInput(!showSaveInput)}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-2 rounded-lg font-medium transition-colors ml-auto"
          >
            <Save size={16} /> Save Query
          </button>
        </div>

        {showSaveInput && (
          <div className="mt-4 p-4 bg-slate-950 border border-slate-800 rounded-lg flex flex-wrap gap-3 items-center">
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder="Query name (e.g., Top Rated Cafes)"
              className="flex-1 bg-slate-900 border border-slate-700 text-slate-200 px-3 py-2 rounded-lg text-sm"
            />
            <button
              onClick={handleSaveQuery}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              Save
            </button>
          </div>
        )}

        {/* Index Benchmark Section */}
        <div className="mt-8 pt-6 border-t border-slate-800">
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <button
              onClick={runBenchmark}
              disabled={isBenchmarking}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              <Zap size={18} /> {isBenchmarking ? 'Running Benchmark...' : 'Benchmark Index (MongoDB)'}
            </button>
            <span className="text-xs text-slate-500">Compares indexed vs. non-indexed execution speed.</span>
          </div>

          {benchmark && (
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xs text-slate-400 mb-1">Without Index (Collection Scan)</p>
                <p className="text-xl font-bold text-red-400">{benchmark.unindexed_ms} ms</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">With Index (B-Tree)</p>
                <p className="text-xl font-bold text-emerald-400">{benchmark.indexed_ms} ms</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Performance Boost</p>
                <p className="text-2xl font-bold text-cyan-400">{benchmark.speedup}x faster</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-800 text-red-200 p-4 rounded-lg">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Explain Plan */}
      {explainResult && (
        <div className="bg-slate-900 border border-indigo-500/50 rounded-xl p-6 shadow-[0_0_20px_rgba(99,102,241,0.15)]">
          <h3 className="text-lg font-bold text-indigo-400 mb-4 flex items-center gap-2">
            <FileSearch size={20} /> MongoDB Execution Plan (explain)
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
              <p className="text-xs text-slate-400 mb-1">Winning Stage</p>
              <p className={`text-lg font-bold ${explainResult.stage === 'IXSCAN' ? 'text-emerald-400' : 'text-red-400'}`}>
                {explainResult.stage}
              </p>
            </div>
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
              <p className="text-xs text-slate-400 mb-1">Docs Examined</p>
              <p className="text-lg font-bold text-slate-200">{explainResult.totalDocsExamined}</p>
            </div>
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
              <p className="text-xs text-slate-400 mb-1">Keys Examined</p>
              <p className="text-lg font-bold text-slate-200">{explainResult.totalKeysExamined}</p>
            </div>
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
              <p className="text-xs text-slate-400 mb-1">Docs Returned</p>
              <p className="text-lg font-bold text-slate-200">{explainResult.nReturned}</p>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
            {explainResult.stage === 'COLLSCAN' ? (
              <p className="text-sm text-red-400">
                <strong>Warning:</strong> The database had to scan the entire collection (COLLSCAN). Ensure you have an index on the filtered field.
              </p>
            ) : (
              <p className="text-sm text-emerald-400">
                <strong>Optimized:</strong> The database used an Index Scan (IXSCAN) without scanning the whole collection.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Query Results */}
      {results && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-800 flex justify-between items-center">
            <h3 className="font-medium text-slate-200">Query Results</h3>
            <span className="text-xs bg-slate-800 text-cyan-400 px-3 py-1 rounded-full">
              {results.row_count} rows returned
            </span>
          </div>
          <div className="overflow-x-auto max-h-[400px]">
            {results.data && results.data.length > 0 ? (
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-800/50 text-slate-400 border-b border-slate-800 sticky top-0">
                  <tr>
                    {Object.keys(results.data[0]).map((key) => (
                      <th key={key} className="px-6 py-3 font-medium">{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {results.data.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-800/30">
                      {Object.values(row).map((val, j) => (
                        <td key={j} className="px-6 py-3 truncate max-w-[200px]">{String(val)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-8 text-center text-slate-500">Query executed successfully, but returned no rows.</div>
            )}
          </div>
        </div>
      )}

      {/* Saved Queries & History Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Saved Queries */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-bold text-slate-100 mb-4 flex items-center gap-2">
            <Bookmark size={18} className="text-cyan-400" /> Saved Queries
          </h3>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {savedQueries.map((item) => (
              <div
                key={item.id}
                className="p-3 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between gap-3 hover:border-slate-700"
              >
                <button
                  onClick={() => {
                    setDbType(item.db);
                    setQuery(item.query);
                  }}
                  className="text-left flex-1"
                >
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      item.db === 'SQL' ? 'bg-blue-900/50 text-blue-400' : 'bg-emerald-900/50 text-emerald-400'
                    }`}>
                      {item.db}
                    </span>
                    <span className="text-sm font-medium text-slate-200">{item.name}</span>
                  </div>
                  <p className="text-xs font-mono text-slate-400 truncate mt-1">{item.query}</p>
                </button>
                <button
                  onClick={() => deleteSavedQuery(item.id)}
                  className="p-1.5 text-slate-500 hover:text-red-400"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Query History */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-bold text-slate-100 mb-4 flex items-center gap-2">
            <History size={18} className="text-purple-400" /> Execution History
          </h3>

          <div className="flex gap-2 mb-4">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                value={historyFilter}
                onChange={(e) => setHistoryFilter(e.target.value)}
                placeholder="Filter history..."
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs pl-8 pr-3 py-2 rounded-lg"
              />
            </div>
            <select
              value={historyDbFilter}
              onChange={(e) => setHistoryDbFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-300 text-xs px-3 py-2 rounded-lg"
            >
              <option value="ALL">All DBs</option>
              <option value="SQL">SQL</option>
              <option value="MongoDB">MongoDB</option>
            </select>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {filteredHistory.length === 0 ? (
              <p className="text-xs text-slate-500 italic text-center py-6">No query history yet. Run a query to record it.</p>
            ) : (
              filteredHistory.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setDbType(item.db);
                    setQuery(item.query);
                  }}
                  className="w-full text-left p-3 bg-slate-950 border border-slate-800 rounded-lg hover:border-cyan-500/40 transition-colors"
                >
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className={`font-bold ${item.db === 'SQL' ? 'text-blue-400' : 'text-emerald-400'}`}>{item.db}</span>
                    <span className="text-slate-500">{item.timestamp}</span>
                  </div>
                  <p className="text-xs font-mono text-slate-300 truncate">{item.query}</p>
                  <div className="flex gap-4 mt-1.5 text-[11px] text-slate-400">
                    <span>Time: <strong className="text-cyan-400">{item.timeMs} ms</strong></span>
                    <span>Rows: <strong className="text-slate-200">{item.rows}</strong></span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}