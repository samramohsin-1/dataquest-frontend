// File: dataquest-frontend/src/pages/DataExplorer.jsx
import { useState, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, Star, Trash2, X, Download } from 'lucide-react';
import { useToast } from '../context/ToastContext'; // Import Toast hook

export default function DataExplorer() {
  const [records, setRecords] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const limit = 10;
  
  // Initialize Toast
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [searchQuery, setSearchQuery] = useState(''); 

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    cityName: '', category: 'Restaurant', activityName: '', rating: 4.5, latitude: 24.8607, longitude: 67.0011
  });

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setSearchQuery(searchTerm);
      setPage(0); 
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const fetchData = () => {
    setLoading(true);
    fetch(`http://127.0.0.1:8000/api/records/mongo?skip=${page * limit}&limit=${limit}&search=${searchQuery}`)
      .then(res => res.json())
      .then(data => {
        setRecords(data.data);
        setTotalRecords(data.total);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching data:", err);
        showToast("Failed to connect to the database.", "error");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, [page, searchQuery]);

  const handleAddRecord = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://127.0.0.1:8000/api/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        setShowForm(false);
        fetchData(); 
        // Trigger Success Toast
        showToast("Record added successfully to both databases!", "success");
      } else {
        showToast("Failed to add record. Please check inputs.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("An error occurred while adding the record.", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/records/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData(); 
        // Trigger Success Toast
        showToast("Record deleted successfully.", "success");
      } else {
        showToast("Failed to delete the record.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("An error occurred during deletion.", "error");
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Data Explorer</h2>
          <p className="text-slate-400">Browse and manage the CityData dataset</p>
        </div>
        
        <div className="flex gap-3">
          <a 
            href="http://127.0.0.1:8000/api/export-csv"
            className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg font-medium transition-colors border border-slate-700 flex items-center gap-2"
          >
            <Download size={18} /> Export CSV
          </a>
          <button 
            onClick={() => setShowForm(true)}
            className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            + Add Record
          </button>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-100">Add New Record</h3>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white"><X size={20}/></button>
            </div>
            <form onSubmit={handleAddRecord} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">City Name</label>
                <input required type="text" value={formData.cityName} onChange={e => setFormData({...formData, cityName: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200" />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Activity Name</label>
                <input required type="text" value={formData.activityName} onChange={e => setFormData({...formData, activityName: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Category</label>
                  <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200">
                    <option>Restaurant</option>
                    <option>Cafe</option>
                    <option>Park</option>
                    <option>Museum</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Rating (1-5)</label>
                  <input required type="number" step="0.1" max="5" min="1" value={formData.rating} onChange={e => setFormData({...formData, rating: parseFloat(e.target.value)})} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Latitude</label>
                  <input required type="number" step="0.0001" value={formData.latitude} onChange={e => setFormData({...formData, latitude: parseFloat(e.target.value)})} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Longitude</label>
                  <input required type="number" step="0.0001" value={formData.longitude} onChange={e => setFormData({...formData, longitude: parseFloat(e.target.value)})} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200" />
                </div>
              </div>
              <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-2 rounded-lg font-bold mt-2">Save to Databases</button>
            </form>
          </div>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-3 text-slate-500" size={20} />
        <input 
          type="text" 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search database for city or activity..." 
          className="w-full bg-slate-900 border border-slate-800 text-slate-200 pl-10 pr-4 py-2.5 rounded-lg focus:outline-none focus:border-cyan-500"
        />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-800/50 text-slate-400 font-medium border-b border-slate-800">
            <tr>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">City</th>
              <th className="px-6 py-4">Activity</th>
              <th className="px-6 py-4">Rating</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {loading ? (
              <tr><td colSpan="5" className="px-6 py-8 text-center text-cyan-400">Searching database...</td></tr>
            ) : records.length === 0 ? (
              <tr><td colSpan="5" className="px-6 py-8 text-center">No records found matching "{searchTerm}".</td></tr>
            ) : (
              records.map((record) => (
                <tr key={record.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4">{record.id}</td>
                  <td className="px-6 py-4 font-medium text-slate-100">{record.cityName}</td>
                  <td className="px-6 py-4">{record.activityName}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-yellow-500">
                      <Star size={14} fill="currentColor" />
                      <span className="text-slate-200">{record.rating}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleDelete(record.id)} className="p-2 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center">
        <span className="text-sm text-slate-500">
          Showing page {page + 1} • {totalRecords.toLocaleString()} total records found
        </span>
        <div className="flex gap-2">
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="p-2 bg-slate-900 border border-slate-800 rounded-lg hover:bg-slate-800 disabled:opacity-50 text-slate-300"><ChevronLeft size={20} /></button>
          <button onClick={() => setPage(p => p + 1)} disabled={records.length < limit} className="p-2 bg-slate-900 border border-slate-800 rounded-lg hover:bg-slate-800 disabled:opacity-50 text-slate-300"><ChevronRight size={20} /></button>
        </div>
      </div>
    </div>
  );
}