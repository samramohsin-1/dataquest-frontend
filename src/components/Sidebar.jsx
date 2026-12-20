// File: src/components/Sidebar.jsx
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Database, Terminal, GitBranch,
  Table, Network, MapPin, Activity, Swords, Search, Target
} from 'lucide-react';

const menuItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Database Universe', path: '/universe', icon: Network },
  { name: 'Data Explorer', path: '/explorer', icon: Database },
  { name: 'Schema Diagram', path: '/schema', icon: Table },
  { name: 'Battle Arena', path: '/battle-arena', icon: Swords },
  { name: 'Query Detective', path: '/detective', icon: Search },
  { name: 'Query Studio', path: '/query-lab', icon: Terminal },
  { name: 'Index & Tree Studio', path: '/tree-studio', icon: GitBranch },
  { name: 'Normalization Studio', path: '/normalization', icon: Table },
  { name: 'Sharding Studio', path: '/sharding', icon: Network },
  { name: 'Geo Explorer', path: '/geo', icon: MapPin },
  { name: 'System Monitor', path: '/monitor', icon: Activity },
  { name: 'Mission Mode', path: '/missions', icon: Target },
];

export default function Sidebar() {
  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen text-slate-300">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-cyan-400 flex items-center gap-2">
          <Database className="text-cyan-400" />
          DataQuest
        </h1>
        <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">
          Database Explorer
        </p>
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-slate-800 text-cyan-400 border-l-4 border-cyan-400'
                    : 'hover:bg-slate-800/50 hover:text-slate-100'
                }`
              }
            >
              <Icon size={20} />
              <span className="font-medium text-sm">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center">
        Advanced Database Systems
      </div>
    </div>
  );
}