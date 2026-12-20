import { Database, Server, Key, Type } from 'lucide-react';

export default function SchemaViewer() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-100">Database Schema Diagram</h2>
        <p className="text-slate-400">Visualizing the same CityData dataset in Relational (SQL) and Document (NoSQL) formats</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        
        {/* SQL Server Relational Schema */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="bg-blue-900/30 p-4 border-b border-blue-900/50 flex items-center gap-3">
            <Server className="text-blue-400" />
            <h3 className="text-lg font-bold text-blue-400">SQL Server Schema</h3>
          </div>
          <div className="p-6">
            <div className="bg-slate-950 rounded-lg border border-slate-700 overflow-hidden shadow-xl">
              <div className="bg-slate-800 px-4 py-3 border-b border-slate-700 flex items-center justify-between">
                <span className="font-mono text-slate-200 font-bold">dbo.CityData</span>
                <span className="text-xs text-slate-400">Table</span>
              </div>
              <div className="divide-y divide-slate-800/50">
                <div className="flex justify-between px-4 py-2 hover:bg-slate-900/50">
                  <div className="flex items-center gap-2"><Key size={14} className="text-yellow-500"/><span className="text-slate-200 font-mono">id</span></div>
                  <div className="flex items-center gap-2 text-xs text-slate-500"><Type size={12}/> INT (PK)</div>
                </div>
                <div className="flex justify-between px-4 py-2 hover:bg-slate-900/50">
                  <div className="flex items-center gap-2"><span className="text-slate-200 font-mono pl-6">cityName</span></div>
                  <div className="flex items-center gap-2 text-xs text-slate-500"><Type size={12}/> NVARCHAR(100)</div>
                </div>
                <div className="flex justify-between px-4 py-2 hover:bg-slate-900/50">
                  <div className="flex items-center gap-2"><span className="text-slate-200 font-mono pl-6">category</span></div>
                  <div className="flex items-center gap-2 text-xs text-slate-500"><Type size={12}/> NVARCHAR(100)</div>
                </div>
                <div className="flex justify-between px-4 py-2 hover:bg-slate-900/50">
                  <div className="flex items-center gap-2"><span className="text-slate-200 font-mono pl-6">activityName</span></div>
                  <div className="flex items-center gap-2 text-xs text-slate-500"><Type size={12}/> NVARCHAR(200)</div>
                </div>
                <div className="flex justify-between px-4 py-2 hover:bg-slate-900/50">
                  <div className="flex items-center gap-2"><span className="text-slate-200 font-mono pl-6">rating</span></div>
                  <div className="flex items-center gap-2 text-xs text-slate-500"><Type size={12}/> FLOAT</div>
                </div>
                <div className="flex justify-between px-4 py-2 hover:bg-slate-900/50">
                  <div className="flex items-center gap-2"><span className="text-slate-200 font-mono pl-6">latitude</span></div>
                  <div className="flex items-center gap-2 text-xs text-slate-500"><Type size={12}/> FLOAT</div>
                </div>
                <div className="flex justify-between px-4 py-2 hover:bg-slate-900/50">
                  <div className="flex items-center gap-2"><span className="text-slate-200 font-mono pl-6">longitude</span></div>
                  <div className="flex items-center gap-2 text-xs text-slate-500"><Type size={12}/> FLOAT</div>
                </div>
                <div className="flex justify-between px-4 py-2 hover:bg-slate-900/50">
                  <div className="flex items-center gap-2"><span className="text-slate-200 font-mono pl-6">timestamp</span></div>
                  <div className="flex items-center gap-2 text-xs text-slate-500"><Type size={12}/> DATETIME2</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* MongoDB Document Schema */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="bg-emerald-900/30 p-4 border-b border-emerald-900/50 flex items-center gap-3">
            <Database className="text-emerald-400" />
            <h3 className="text-lg font-bold text-emerald-400">MongoDB Document Schema</h3>
          </div>
          <div className="p-6">
            <div className="bg-slate-950 rounded-lg border border-slate-700 overflow-hidden p-4 font-mono text-sm shadow-xl">
              <p className="text-slate-400">{"{"}</p>
              <p className="pl-4"><span className="text-cyan-400">"_id"</span>: <span className="text-amber-300">ObjectId("...")</span>,</p>
              <p className="pl-4"><span className="text-cyan-400">"id"</span>: <span className="text-purple-400">1</span>,</p>
              <p className="pl-4"><span className="text-cyan-400">"cityName"</span>: <span className="text-emerald-300">"Karachi"</span>,</p>
              <p className="pl-4"><span className="text-cyan-400">"category"</span>: <span className="text-emerald-300">"Park"</span>,</p>
              <p className="pl-4"><span className="text-cyan-400">"activityName"</span>: <span className="text-emerald-300">"Family Picnic"</span>,</p>
              <p className="pl-4"><span className="text-cyan-400">"rating"</span>: <span className="text-purple-400">4.6</span>,</p>
              <p className="pl-4"><span className="text-cyan-400">"latitude"</span>: <span className="text-purple-400">24.877</span>,</p>
              <p className="pl-4"><span className="text-cyan-400">"longitude"</span>: <span className="text-purple-400">66.961</span>,</p>
              <p className="pl-4"><span className="text-cyan-400">"timestamp"</span>: <span className="text-emerald-300">"2026-01-30T19:39:23"</span>,</p>
              <p className="pl-4 text-amber-200">"location": {"{"}</p>
              <p className="pl-8"><span className="text-cyan-400">"type"</span>: <span className="text-emerald-300">"Point"</span>,</p>
              <p className="pl-8"><span className="text-cyan-400">"coordinates"</span>: [<span className="text-purple-400">66.961</span>, <span className="text-purple-400">24.877</span>]</p>
              <p className="pl-4 text-amber-200">{"}"}</p>
              <p className="text-slate-400">{"}"}</p>
            </div>
            
            <div className="mt-4 p-4 bg-emerald-900/10 border border-emerald-900/50 rounded-lg">
              <p className="text-xs text-emerald-400">
                <strong>Note on Geolocation:</strong> MongoDB uses a nested <code className="bg-slate-900 px-1 py-0.5 rounded">location</code> object with GeoJSON formatting for the <code className="bg-slate-900 px-1 py-0.5 rounded">2dsphere</code> index, whereas SQL Server would require separate geometry columns or spatial types.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}