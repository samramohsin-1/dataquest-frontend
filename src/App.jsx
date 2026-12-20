// File: src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import DatabaseUniverse from './pages/DatabaseUniverse';
import DataExplorer from './pages/DataExplorer';
import SchemaViewer from './pages/SchemaViewer';
import BattleArena from './pages/BattleArena';
import QueryDetective from './pages/QueryDetective';
import QueryLab from './pages/QueryLab';
import TreeStudio from './pages/TreeStudio';
import NormalizationStudio from './pages/NormalizationStudio';
import ShardingLab from './pages/ShardingLab';
import GeoExplorer from './pages/GeoExplorer';
import SystemMonitor from './pages/SystemMonitor';
import MissionMode from './pages/MissionMode';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="universe" element={<DatabaseUniverse />} />
          <Route path="explorer" element={<DataExplorer />} />
          <Route path="schema" element={<SchemaViewer />} />
          <Route path="battle-arena" element={<BattleArena />} />
          <Route path="detective" element={<QueryDetective />} />
          <Route path="query-lab" element={<QueryLab />} />
          <Route path="tree-studio" element={<TreeStudio />} />
          <Route path="normalization" element={<NormalizationStudio />} />
          <Route path="sharding" element={<ShardingLab />} />
          <Route path="geo" element={<GeoExplorer />} />
          <Route path="monitor" element={<SystemMonitor />} />
          <Route path="missions" element={<MissionMode />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;