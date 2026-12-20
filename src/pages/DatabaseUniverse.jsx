// File: dataquest-frontend/src/pages/DatabaseUniverse.jsx
import { useState } from 'react';
import { Monitor, Server, Database, Leaf, ArrowDown, X, Info, Network, ShieldCheck } from 'lucide-react';

const nodesData = {
  react: {
    title: 'React Frontend',
    icon: Monitor,
    color: 'text-cyan-400',
    bg: 'bg-cyan-900/20',
    border: 'border-cyan-500/50',
    port: '5173',
    tech: 'React.js + Vite + Tailwind CSS',
    description: 'The presentation layer. It renders the interactive UI, handles routing, and makes asynchronous fetch requests to the FastAPI backend. It does not connect directly to the databases.',
    facts: ['Uses Recharts for data visualization', 'Uses React-Leaflet for geospatial mapping', 'Maintains global state for UI notifications']
  },
  fastapi: {
    title: 'FastAPI Backend',
    icon: Server,
    color: 'text-purple-400',
    bg: 'bg-purple-900/20',
    border: 'border-purple-500/50',
    port: '8000',
    tech: 'Python + FastAPI + Uvicorn',
    description: 'The application layer. It acts as the API gateway, routing HTTP requests from React to the appropriate database using PyMongo and PyODBC.',
    facts: ['Handles CORS for secure frontend communication', 'Executes raw SQL and MongoDB queries', 'Uses psutil for real-time hardware monitoring']
  },
  sql: {
    title: 'SQL Server',
    icon: Database,
    color: 'text-blue-400',
    bg: 'bg-blue-900/20',
    border: 'border-blue-500/50',
    port: '1433',
    tech: 'Microsoft SQL Server (Relational)',
    description: 'The relational database. It stores the CityData in a structured table with strict schemas, primary keys, and relationships.',
    facts: ['Table: dbo.CityData', 'Stores 20,000 rows', 'Optimized for structured ACID transactions', 'Connected via ODBC Driver 17']
  },
  mongo: {
    title: 'MongoDB',
    icon: Leaf,
    color: 'text-emerald-400',
    bg: 'bg-emerald-900/20',
    border: 'border-emerald-500/50',
    port: '27017',
    tech: 'MongoDB (NoSQL Document)',
    description: 'The document database. It stores data as flexible JSON-like BSON documents, allowing for nested objects and advanced geospatial indexing.',
    facts: ['Collection: CityData', 'Stores 20,000 documents', 'Uses 2dsphere index for Geo queries', 'Uses $regex for live text search']
  }
};

export default function DatabaseUniverse() {
  const [selectedNode, setSelectedNode] = useState(null);

  const Node = ({ id, position }) => {
    const data = nodesData[id];
    const Icon = data.icon;
    return (
      <button 
        onClick={() => setSelectedNode(id)}
        className={`relative z-10 flex flex-col items-center justify-center p-6 w-48 rounded-xl border-2 transition-all duration-300 hover:scale-105 shadow-xl ${data.bg} ${data.border} ${selectedNode === id ? 'ring-4 ring-white/20' : ''}`}
      >
        <Icon size={40} className={`${data.color} mb-3`} />
        <span className="font-bold text-slate-100">{data.title}</span>
        <span className="text-xs text-slate-400 mt-1">:{data.port}</span>
      </button>
    );
  };

  return (
    <div className="space-y-6 h-[85vh] flex flex-col">
      <div>
        <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Network className="text-cyan-400" /> Database Universe
        </h2>
        <p className="text-slate-400">Interactive architecture visualization of the DataQuest stack</p>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Interactive Diagram Area */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl relative flex flex-col items-center justify-center p-8 overflow-hidden bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800/20 via-slate-900 to-slate-900">
          
          <Node id="react" />

          {/* Connecting Lines */}
          <div className="h-12 w-0.5 bg-slate-700"></div>
          <ArrowDown size={16} className="text-slate-600 mb-2" />

          <Node id="fastapi" />

          {/* Connecting Lines (Branching) */}
          <div className="h-12 w-0.5 bg-slate-700"></div>
          <div className="w-64 h-0.5 bg-slate-700"></div>
          <div className="flex w-64 justify-between">
            <div className="h-8 w-0.5 bg-slate-700"></div>
            <div className="h-8 w-0.5 bg-slate-700"></div>
          </div>
          
          <div className="flex gap-16 mt-2">
            <Node id="sql" />
            <Node id="mongo" />
          </div>

        </div>

        {/* Inspector Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 relative">
          {selectedNode ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex justify-between items-start">
                <div className={`p-4 rounded-xl ${nodesData[selectedNode].bg} ${nodesData[selectedNode].border} border`}>
                  {(() => {
                    const Icon = nodesData[selectedNode].icon;
                    return <Icon size={32} className={nodesData[selectedNode].color} />
                  })()}
                </div>
                <button onClick={() => setSelectedNode(null)} className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 text-slate-400">
                  <X size={20} />
                </button>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-slate-100">{nodesData[selectedNode].title}</h3>
                <p className="text-sm font-mono text-slate-500 mt-1">{nodesData[selectedNode].tech}</p>
              </div>

              <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
                <p className="text-slate-300 text-sm leading-relaxed">
                  {nodesData[selectedNode].description}
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Info size={14} /> Key Details
                </h4>
                <ul className="space-y-2">
                  {nodesData[selectedNode].facts.map((fact, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-300">
                      <ShieldCheck size={16} className="text-cyan-500 shrink-0 mt-0.5" />
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-4">
              <Network size={48} className="opacity-20" />
              <p className="text-center text-sm px-8">
                Click on any component in the architecture diagram to inspect its configuration, technology stack, and role.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}