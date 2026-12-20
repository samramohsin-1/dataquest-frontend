import { useState } from 'react';
import { GitBranch, Hash, ArrowRight, Database } from 'lucide-react';

export default function TreeStudio() {
  const [activeTab, setActiveTab] = useState('btree');
  
  // B-Tree Simulation State
  const [treeData, setTreeData] = useState([10, 20, 5, 6, 12, 30, 7, 17]);
  const [newKey, setNewKey] = useState('');

  // Hashing Simulation State
  const [hashKey, setHashKey] = useState('');
  const [hashTable, setHashTable] = useState(Array(10).fill([]));

  const handleInsertTree = () => {
    if (newKey && !isNaN(newKey)) {
      setTreeData([...treeData, parseInt(newKey)].sort((a,b) => a-b));
      setNewKey('');
    }
  };

  const handleHash = () => {
    if (!hashKey) return;
    // Simple hash function: sum of character codes % table size
    let hash = 0;
    for (let i = 0; i < hashKey.length; i++) {
      hash = (hash + hashKey.charCodeAt(i)) % 10;
    }
    
    const newTable = [...hashTable];
    if (!newTable[hash].includes(hashKey)) {
      newTable[hash] = [...newTable[hash], hashKey];
      setHashTable(newTable);
    }
    setHashKey('');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Index & Tree Studio</h2>
          <p className="text-slate-400">Interactive visualizations for B-Trees, B+ Trees, and Hashing</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-800 pb-4">
        <button onClick={() => setActiveTab('btree')} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'btree' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}>
          <GitBranch size={18} /> B-Tree / B+ Tree
        </button>
        <button onClick={() => setActiveTab('hash')} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'hash' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}>
          <Hash size={18} /> Hashing Index
        </button>
      </div>

      {/* B-Tree Visualization */}
      {activeTab === 'btree' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-slate-100 mb-4">Interactive B-Tree Structure</h3>
            <p className="text-slate-400 text-sm mb-6">
              B-Trees keep data sorted and allow searches, insertions, and deletions in logarithmic time. 
              When a node becomes full, it <strong>splits</strong> into two nodes (Node Splitting).
            </p>

            <div className="flex items-center gap-4 mb-8">
              <input 
                type="number" 
                value={newKey} 
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="Enter a number to insert..."
                className="bg-slate-950 border border-slate-700 text-slate-200 px-4 py-2 rounded-lg w-64"
              />
              <button onClick={handleInsertTree} className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2 rounded-lg font-medium">
                Insert Key
              </button>
            </div>

            {/* Visual Tree Representation */}
            <div className="flex flex-col items-center justify-center p-8 bg-slate-950 rounded-xl border border-slate-800">
              
              {/* Root Node */}
              <div className="flex gap-2 p-3 bg-slate-800 border-2 border-cyan-500 rounded-lg shadow-[0_0_15px_rgba(34,211,238,0.2)] mb-4 relative z-10">
                <span className="text-xs text-slate-400 absolute -top-6 left-2 font-mono">Root Node</span>
                {treeData.slice(0, 2).map(num => (
                  <div key={num} className="px-4 py-2 bg-slate-900 rounded text-cyan-400 font-bold">{num}</div>
                ))}
              </div>

              {/* Connecting Lines (CSS visualization) */}
              <div className="w-1 h-8 bg-slate-700"></div>
              <div className="w-48 h-1 bg-slate-700"></div>
              <div className="flex justify-between w-64">
                <div className="w-1 h-8 bg-slate-700"></div>
                <div className="w-1 h-8 bg-slate-700"></div>
              </div>

              {/* Leaf Nodes */}
              <div className="flex gap-8 relative z-10 mt-2">
                <div className="flex gap-2 p-3 bg-slate-800 border border-slate-600 rounded-lg">
                  <span className="text-xs text-slate-400 absolute -top-6 left-2 font-mono">Leaf 1</span>
                  {treeData.slice(2, 5).map(num => (
                    <div key={num} className="px-3 py-1 bg-slate-900 rounded text-slate-300">{num}</div>
                  ))}
                </div>
                <div className="flex gap-2 p-3 bg-slate-800 border border-slate-600 rounded-lg">
                  <span className="text-xs text-slate-400 absolute -top-6 left-2 font-mono">Leaf 2</span>
                  {treeData.slice(5, 9).map(num => (
                    <div key={num} className="px-3 py-1 bg-slate-900 rounded text-slate-300">{num}</div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-blue-900/20 border border-blue-800 rounded-lg">
              <h4 className="font-bold text-blue-400 text-sm mb-2">Instructor Note (B+ Tree Difference):</h4>
              <p className="text-sm text-slate-300">
                In a <strong>B-Tree</strong>, data is stored in both internal (root) nodes and leaf nodes. 
                In a <strong>B+ Tree</strong> (commonly used in SQL Server), data is <em>only</em> stored in the leaf nodes, and the root nodes only act as routing guides. This makes range queries much faster.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Hashing Visualization */}
      {activeTab === 'hash' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-slate-100 mb-4">Hash Index Visualizer</h3>
            <p className="text-slate-400 text-sm mb-6">
              Hashing converts a key into an array index using a mathematical formula. It provides O(1) time complexity for exact matches, but is not suitable for range queries.
            </p>

            <div className="flex items-center gap-4 mb-8">
              <input 
                type="text" 
                value={hashKey} 
                onChange={(e) => setHashKey(e.target.value)}
                placeholder="Enter a word (e.g. 'Karachi')..."
                className="bg-slate-950 border border-slate-700 text-slate-200 px-4 py-2 rounded-lg w-64"
              />
              <button onClick={handleHash} className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-lg font-medium">
                Apply Hash Function
              </button>
            </div>

            <div className="space-y-2">
              {hashTable.map((bucket, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-16 text-right font-mono text-slate-500 text-sm">Bucket {index}</div>
                  <ArrowRight size={16} className="text-slate-600" />
                  <div className="flex-1 bg-slate-950 border border-slate-800 rounded-lg p-3 min-h-[50px] flex items-center gap-2">
                    {bucket.length === 0 ? (
                      <span className="text-slate-700 italic text-sm">Empty</span>
                    ) : (
                      bucket.map((item, i) => (
                        <div key={i} className="px-3 py-1 bg-purple-900/50 border border-purple-700 text-purple-200 rounded text-sm">
                          {item}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}