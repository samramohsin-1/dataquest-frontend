import Dashboard from './pages/Dashboard';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';

// Temporary placeholders for the 8 modules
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
          <Route path="explorer" element={<Placeholder title="Data Explorer" />} />
          <Route path="query-lab" element={<Placeholder title="Query Lab" />} />
          <Route path="tree-studio" element={<Placeholder title="Index & Tree Studio" />} />
          <Route path="normalization" element={<Placeholder title="Normalization Lab" />} />
          <Route path="sharding" element={<Placeholder title="Sharding Lab" />} />
          <Route path="geo" element={<Placeholder title="Geo Explorer" />} />
          <Route path="monitor" element={<Placeholder title="System Monitor" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;