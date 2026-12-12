import { useState } from 'react';
import { Play, Database, Server, Clock } from 'lucide-react';

export default function QueryLab() {
  const [dbType, setDbType] = useState('SQL');
  const [query, setQuery] = useState('SELECT TOP 5 * FROM dbo.CityData');
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [execTime, setExecTime] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);

  const handleExecute = async () => {
    setIsExecuting(true);
    setError(null);
    setResults(null);
    const start = performance.now();

    try {
      const response = await fetch('http://127.0.0.1:8000/api/execute-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ db_type: dbType, query: query })
      });
      const data = await response.json();
      
      const end = performance.now();
      setExecTime((end - start).toFixed(2));

      if (data.status === 'error') {
        setError(data.message);
      } else {
        setResults(data);
      }
    } catch (err) {
      setError("Failed to connect to backend.");
    }
    setIsExecuting(false);
  };

  const handleDbChange = (type) => {
    setDbType(type);
    setResults(null);
    setError(null);
    if (type === 'SQL') {
      setQuery('SELECT TOP 10 * FROM dbo.CityData');
    } else {
      setQuery('{"cityName": "Karachi"}');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-100">Query Lab</h2>
        <p className="text-slate-400">Execute live SQL and MongoDB queries side-by-side</p>
      </div>

      <div className="flex gap-4">
        <button 
          onClick={() => handleDbChange('SQL')}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${dbType === 'SQL' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'}`}
        >
          <Server size={18} /> SQL Server
        </button>
        <button 
          onClick={() => handleDbChange('MongoDB')}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${dbType === 'MongoDB' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'}`}
        >
          <Database size={18} /> MongoDB
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex justify-between items-center mb-4">
          <label className="text-sm font-medium text-slate-300">
            {dbType === 'SQL' ? 'T-SQL Query' : 'MongoDB Find Query (JSON format)'}
          </label>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Clock size={14} /> {execTime ? `Execution time: ${execTime} ms` : 'Not executed yet'}
          </div>
        </div>
        
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-sm p-4 rounded-lg focus:outline-none focus:border-cyan-500 min-h-[120px]"
          spellCheck="false"
        />
        
        <button 
          onClick={handleExecute}
          disabled={isExecuting}
          className="mt-4 flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          <Play size={18} /> {isExecuting ? 'Executing...' : 'Run Query'}
        </button>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-800 text-red-200 p-4 rounded-lg">
          <strong>Error:</strong> {error}
        </div>
      )}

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
                    {Object.keys(results.data[0]).map(key => (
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
    </div>
  );
}