import { useState, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, Star } from 'lucide-react';

export default function DataExplorer() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const limit = 10;

  useEffect(() => {
    setLoading(true);
    // Fetch real data from FastAPI backend
    fetch(`http://127.0.0.1:8000/api/records/mongo?skip=${page * limit}&limit=${limit}`)
      .then(res => res.json())
      .then(data => {
        setRecords(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching data:", err);
        setLoading(false);
      });
  }, [page]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Data Explorer</h2>
          <p className="text-slate-400">Browse and manage the CityData dataset</p>
        </div>
        <button className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-lg font-medium transition-colors">
          Add Record
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-3 text-slate-500" size={20} />
        <input 
          type="text" 
          placeholder="Search by city or activity..." 
          className="w-full bg-slate-900 border border-slate-800 text-slate-200 pl-10 pr-4 py-2.5 rounded-lg focus:outline-none focus:border-cyan-500"
        />
      </div>

      {/* Data Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-800/50 text-slate-400 font-medium border-b border-slate-800">
            <tr>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">City</th>
              <th className="px-6 py-4">Activity</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Rating</th>
              <th className="px-6 py-4">Coordinates</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {loading ? (
              <tr><td colSpan="6" className="px-6 py-8 text-center text-cyan-400">Loading records from database...</td></tr>
            ) : records.length === 0 ? (
              <tr><td colSpan="6" className="px-6 py-8 text-center">No records found.</td></tr>
            ) : (
              records.map((record) => (
                <tr key={record.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4">{record.id}</td>
                  <td className="px-6 py-4 font-medium text-slate-100">{record.cityName}</td>
                  <td className="px-6 py-4">{record.activityName}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 bg-slate-800 text-xs rounded-full border border-slate-700">{record.category}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-yellow-500">
                      <Star size={14} fill="currentColor" />
                      <span className="text-slate-200">{record.rating}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-500">
                    {record.latitude.toFixed(4)}, {record.longitude.toFixed(4)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center">
        <span className="text-sm text-slate-500">
          Showing page {page + 1}
        </span>
        <div className="flex gap-2">
          <button 
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0}
            className="p-2 bg-slate-900 border border-slate-800 rounded-lg hover:bg-slate-800 disabled:opacity-50 text-slate-300"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            onClick={() => setPage(p => p + 1)}
            className="p-2 bg-slate-900 border border-slate-800 rounded-lg hover:bg-slate-800 text-slate-300"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}