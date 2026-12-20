// File: dataquest-frontend/src/pages/QueryDetective.jsx
import { useState } from 'react';
import { Search, ShieldCheck, Play, CheckCircle, XCircle, Lightbulb, Terminal } from 'lucide-react'; // <-- Fixed imports

const challenges = [
  {
    id: 1,
    title: 'The Heavy Limit',
    db: 'SQL',
    difficulty: 'Easy',
    points: 50,
    problem: 'Fetching all 20,000 records into the frontend is slow. Rewrite the query to select only 10 records where the city is "Multan".',
    originalQuery: 'SELECT * FROM dbo.CityData',
    hint: 'Use TOP 10 and a WHERE clause.',
    validate: (result) => result.row_count === 10 && result.data.every(r => r.cityName === 'Multan')
  },
  {
    id: 2,
    title: 'The Missing Index',
    db: 'MongoDB',
    difficulty: 'Medium',
    points: 100,
    problem: 'You are searching for "Parks" by category, which causes a slow Full Collection Scan (COLLSCAN). Rewrite the query to search by "cityName" instead, which uses our B-Tree index.',
    originalQuery: '{"category": "Park"}',
    hint: 'Query for "cityName": "Karachi".',
    validate: (result, explain) => explain && explain.stage === 'IXSCAN'
  },
  {
    id: 3,
    title: 'The Sharp Shooter',
    db: 'MongoDB',
    difficulty: 'Hard',
    points: 150,
    problem: 'You are fetching entire documents just to get the city and rating. Write a MongoDB find query that filters by "cityName": "Lahore", and only returns the "cityName" and "rating" fields (exclude "_id").',
    originalQuery: '{"cityName": "Lahore"}',
    hint: 'The API expects a JSON object. Use a projection: {"cityName": 1, "rating": 1, "_id": 0}',
    validate: (result) => result.data && result.data.length > 0 && Object.keys(result.data[0]).length === 2 && result.data[0].cityName === 'Lahore'
  }
];

export default function QueryDetective() {
  const [activeChallenge, setActiveChallenge] = useState(challenges[0]);
  const [userQuery, setUserQuery] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState([]);

  const handleSubmit = async () => {
    if (!userQuery.trim()) return;
    setIsExecuting(true);
    setFeedback(null);

    try {
      if (activeChallenge.db === 'SQL') {
        const res = await fetch('http://127.0.0.1:8000/api/execute-query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ db_type: 'SQL', query: userQuery })
        });
        const data = await res.json();
        
        if (data.status === 'error') throw new Error(data.message);
        
        if (activeChallenge.validate(data)) {
          handleSuccess();
        } else {
          setFeedback({ type: 'error', message: 'Query executed, but the result is not optimized correctly. Check your WHERE clause or limit.' });
        }
      } 
      else if (activeChallenge.db === 'MongoDB') {
        const execRes = await fetch('http://127.0.0.1:8000/api/execute-query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ db_type: 'MongoDB', query: userQuery })
        });
        const execData = await execRes.json();

        const explainRes = await fetch('http://127.0.0.1:8000/api/explain-query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ db_type: 'MongoDB', query: userQuery })
        });
        const explainData = await explainRes.json();

        if (execData.status === 'error' || explainData.status === 'error') {
          throw new Error(execData.message || explainData.message);
        }

        if (activeChallenge.validate(execData, explainData.metrics)) {
          handleSuccess();
        } else {
          setFeedback({ type: 'error', message: 'Query executed, but it did not meet the optimization criteria. Did it use the index? Did you project the correct fields?' });
        }
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Syntax error in query.' });
    }
    setIsExecuting(false);
  };

  const handleSuccess = () => {
    setFeedback({ type: 'success', message: `Correct! +${activeChallenge.points} points.` });
    if (!completed.includes(activeChallenge.id)) {
      setScore(prev => prev + activeChallenge.points);
      setCompleted([...completed, activeChallenge.id]);
    }
  };

  const loadChallenge = (challenge) => {
    setActiveChallenge(challenge);
    setUserQuery('');
    setFeedback(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-slate-900 border border-slate-800 p-6 rounded-xl">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Search className="text-purple-400" /> Query Detective {/* <-- Fixed Icon */}
          </h2>
          <p className="text-slate-400">Optimize inefficient queries to earn points and prove your skills.</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-400 mb-1">Total Score</p>
          <p className="text-3xl font-bold text-cyan-400">{score} <span className="text-lg text-slate-500">pts</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Challenge List Sidebar */}
        <div className="lg:col-span-1 space-y-3">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Missions</h3>
          {challenges.map(c => (
            <button 
              key={c.id}
              onClick={() => loadChallenge(c)}
              className={`w-full text-left p-4 rounded-lg border transition-all ${
                activeChallenge.id === c.id 
                  ? 'bg-slate-800 border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.15)]' 
                  : 'bg-slate-900 border-slate-800 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${c.db === 'SQL' ? 'bg-blue-900/50 text-blue-400' : 'bg-emerald-900/50 text-emerald-400'}`}>
                  {c.db}
                </span>
                {completed.includes(c.id) && <CheckCircle size={16} className="text-emerald-500" />}
              </div>
              <h4 className="text-slate-200 font-medium text-sm mt-2">{c.title}</h4>
              <p className="text-xs text-slate-500 mt-1">{c.difficulty} • {c.points} pts</p>
            </button>
          ))}
        </div>

        {/* Active Challenge Area */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-slate-100">{activeChallenge.title}</h3>
              <span className="text-sm text-purple-400 font-mono">{activeChallenge.points} Points</span>
            </div>
            
            <p className="text-slate-300 mb-6">{activeChallenge.problem}</p>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Original (Slow) Query</label>
                <div className="bg-red-900/20 border border-red-900/50 text-red-300 font-mono text-sm p-4 rounded-lg">
                  {activeChallenge.originalQuery}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-cyan-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <Terminal size={14} /> Your Optimized Query
                </label>
                <textarea
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Type your optimized query here..."
                  className="w-full bg-slate-950 border border-slate-700 text-cyan-300 font-mono text-sm p-4 rounded-lg focus:outline-none focus:border-cyan-500 min-h-[100px]"
                  spellCheck="false"
                />
              </div>

              <div className="flex items-center gap-4 bg-slate-800/50 p-3 rounded-lg border border-slate-800">
                <Lightbulb size={18} className="text-yellow-500 shrink-0" />
                <p className="text-sm text-slate-400"><strong className="text-slate-300">Hint:</strong> {activeChallenge.hint}</p>
              </div>

              <button 
                onClick={handleSubmit}
                disabled={isExecuting || !userQuery.trim()}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-lg font-bold flex justify-center items-center gap-2 transition-colors disabled:opacity-50"
              >
                <Play size={18} /> {isExecuting ? 'Running against live database...' : 'Execute & Validate'}
              </button>

              {feedback && (
                <div className={`p-4 rounded-lg flex items-start gap-3 border ${feedback.type === 'success' ? 'bg-emerald-900/20 border-emerald-800 text-emerald-400' : 'bg-red-900/20 border-red-800 text-red-400'}`}>
                  {feedback.type === 'success' ? <ShieldCheck size={20} className="shrink-0" /> : <XCircle size={20} className="shrink-0" />}
                  <p className="text-sm font-medium">{feedback.message}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}