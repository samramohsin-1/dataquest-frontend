import GeoExplorer from './pages/GeoExplorer';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import DataExplorer from './pages/DataExplorer';
import QueryLab from './pages/QueryLab';

// Temporary placeholders for the remaining modules
const Placeholder = ({ title }) => (
  <div className="flex flex-col items-center justify-center h-[70vh] text-slate-500">
    <h2 className="text-3xl font-bold text-slate-300 mb-2">{title}</h2>
    <p>This module is under construction.</p>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="explorer" element={<DataExplorer />} />
          <Route path="query-lab" element={<QueryLab />} />
          <Route path="tree-studio" element={<Placeholder title="Index & Tree Studio" />} />
          <Route path="normalization" element={<Placeholder title="Normalization Lab" />} />
          <Route path="sharding" element={<Placeholder title="Sharding Lab" />} />
          <Route path="geo" element={<GeoExplorer />} />
          <Route path="monitor" element={<Placeholder title="System Monitor" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;