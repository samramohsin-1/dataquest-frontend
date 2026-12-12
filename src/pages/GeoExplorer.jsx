import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Search } from 'lucide-react';

// Fix for default Leaflet marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Helper component to force the map to move when center changes
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function GeoExplorer() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Keep the inputs as strings so they can be typed safely
  const [inputLat, setInputLat] = useState("24.8607");
  const [inputLng, setInputLng] = useState("67.0011");
  const [inputRadius, setInputRadius] = useState("10000");

  // The map center only updates when Search is clicked
  const [center, setCenter] = useState([24.8607, 67.0011]);

  const fetchLocations = async (lat, lng, rad) => {
    setLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/geo/nearby?lat=${lat}&lng=${lng}&radius=${rad}`);
      const data = await response.json();
      setLocations(data);
    } catch (error) {
      console.error("Error fetching geo data:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLocations(24.8607, 67.0011, 10000);
  }, []);

  const handleSearch = () => {
    const lat = parseFloat(inputLat);
    const lng = parseFloat(inputLng);
    const rad = parseInt(inputRadius);

    if (isNaN(lat) || isNaN(lng) || isNaN(rad)) {
      alert("Please enter valid numbers for Latitude, Longitude, and Radius.");
      return;
    }

    // This moves the map
    setCenter([lat, lng]);
    // This fetches the new markers from MongoDB
    fetchLocations(lat, lng, rad);
  };

  return (
    <div className="space-y-6 flex flex-col h-[85vh]">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Geo Explorer</h2>
          <p className="text-slate-400">MongoDB 2dsphere geospatial search ($near)</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-4 items-end bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Latitude</label>
          <input type="number" step="0.01" value={inputLat} onChange={(e) => setInputLat(e.target.value)} className="bg-slate-950 border border-slate-700 text-slate-200 px-3 py-2 rounded-lg w-32" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Longitude</label>
          <input type="number" step="0.01" value={inputLng} onChange={(e) => setInputLng(e.target.value)} className="bg-slate-950 border border-slate-700 text-slate-200 px-3 py-2 rounded-lg w-32" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Radius (meters)</label>
          <input type="number" step="1000" value={inputRadius} onChange={(e) => setInputRadius(e.target.value)} className="bg-slate-950 border border-slate-700 text-slate-200 px-3 py-2 rounded-lg w-32" />
        </div>
        <button onClick={handleSearch} className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 h-[42px] transition-colors">
          <Search size={18} /> Search Area
        </button>
        <div className="ml-auto text-sm text-slate-400">
          Found <span className="text-cyan-400 font-bold">{locations.length}</span> locations
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 rounded-xl overflow-hidden border border-slate-800 relative z-0" style={{ minHeight: '400px' }}>
        {loading && (
          <div className="absolute inset-0 bg-slate-900/80 z-[1000] flex items-center justify-center">
            <span className="text-cyan-400 font-bold text-xl animate-pulse">Running $near query...</span>
          </div>
        )}
        
        <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapUpdater center={center} />
          
          {locations.map((loc) => (
            <Marker key={loc.id} position={[loc.latitude, loc.longitude]}>
              <Popup>
                <div className="text-slate-900">
                  <strong className="text-lg">{loc.cityName}</strong><br/>
                  <span className="text-sm text-blue-600 font-semibold">{loc.category}</span><br/>
                  <p>{loc.activityName}</p>
                  <p>⭐ Rating: {loc.rating}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}