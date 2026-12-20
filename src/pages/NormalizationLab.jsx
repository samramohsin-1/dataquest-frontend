import { useState } from 'react';
import { Database, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react';

const steps = [
  { id: 'unf', title: 'Unnormalized (UNF)' },
  { id: '1nf', title: '1NF' },
  { id: '2nf', title: '2NF' },
  { id: '3nf', title: '3NF' },
  { id: 'bcnf', title: 'BCNF' }
];

export default function NormalizationLab() {
  const [activeStep, setActiveStep] = useState('unf');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-100">Normalization Lab</h2>
        <p className="text-slate-400">Step-by-step database decomposition from UNF to BCNF</p>
      </div>

      {/* Progress Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <button
              onClick={() => setActiveStep(step.id)}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                activeStep === step.id 
                  ? 'bg-cyan-600 text-white shadow-[0_0_15px_rgba(34,211,238,0.3)]' 
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              {step.title}
            </button>
            {index < steps.length - 1 && <ArrowRight size={16} className="text-slate-600 mx-2" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Explanation & Anomalies */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-slate-100 mb-4 flex items-center gap-2">
              <Database size={18} className="text-cyan-400" /> Analysis
            </h3>
            
            {activeStep === 'unf' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-300">
                  The Unnormalized Form contains repeating groups (Courses) and redundant data (StudentName and Instructor repeated multiple times).
                </p>
                <div className="bg-red-900/20 border border-red-800 p-4 rounded-lg">
                  <h4 className="text-red-400 font-bold flex items-center gap-2 mb-2"><AlertTriangle size={16} /> Anomalies Present</h4>
                  <ul className="text-sm text-slate-300 list-disc pl-5 space-y-1">
                    <li><strong>Insertion:</strong> Cannot add a new course without a student.</li>
                    <li><strong>Update:</strong> Changing an instructor's name requires updating multiple rows.</li>
                    <li><strong>Deletion:</strong> Deleting a student might accidentally delete the only record of a course.</li>
                  </ul>
                </div>
              </div>
            )}

            {activeStep === '1nf' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-300">
                  <strong>Rule:</strong> Atomic values. Each column must contain indivisible values. No arrays or multiple values in one cell.
                </p>
                <div className="bg-slate-800 p-4 rounded-lg">
                  <p className="text-xs text-slate-400 mb-1">Functional Dependencies:</p>
                  <code className="text-cyan-300 text-sm">(StudentID, Course) → Instructor, StudentName</code>
                </div>
              </div>
            )}

            {activeStep === '2nf' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-300">
                  <strong>Rule:</strong> Must be in 1NF and have no <em>partial dependencies</em>. All non-key columns must depend on the <em>entire</em> primary key.
                </p>
                <p className="text-sm text-slate-300">
                  Here, <code className="text-cyan-300">StudentName</code> only depends on <code className="text-cyan-300">StudentID</code>, not the full composite key <code className="text-cyan-300">(StudentID, Course)</code>. We split them into two tables.
                </p>
              </div>
            )}

            {activeStep === '3nf' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-300">
                  <strong>Rule:</strong> Must be in 2NF and have no <em>transitive dependencies</em>. Non-key columns cannot depend on other non-key columns.
                </p>
                <p className="text-sm text-slate-300">
                  Here, <code className="text-cyan-300">Instructor</code> depends on <code className="text-cyan-300">Course</code> (a non-key attribute). We split the Course table into <code className="text-cyan-300">Courses</code> and <code className="text-cyan-300">Instructors</code>.
                </p>
              </div>
            )}

            {activeStep === 'bcnf' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-300">
                  <strong>Rule:</strong> A stricter version of 3NF. For every functional dependency X → Y, X must be a candidate key.
                </p>
                <div className="bg-emerald-900/20 border border-emerald-800 p-4 rounded-lg">
                  <h4 className="text-emerald-400 font-bold flex items-center gap-2 mb-2"><CheckCircle size={16} /> Fully Normalized</h4>
                  <p className="text-sm text-slate-300">The schema is now free of insertion, update, and deletion anomalies.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Table Visualizations */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 overflow-x-auto">
            <h3 className="text-lg font-bold text-slate-100 mb-4">Table Structure</h3>
            
            {/* UNF Table */}
            {activeStep === 'unf' && (
              <table className="w-full text-sm text-left text-slate-300">
                <thead className="bg-slate-800 text-slate-200">
                  <tr>
                    <th className="px-4 py-2 border border-slate-700">StudentID</th>
                    <th className="px-4 py-2 border border-slate-700">StudentName</th>
                    <th className="px-4 py-2 border border-slate-700">Courses (Repeating)</th>
                    <th className="px-4 py-2 border border-slate-700">Instructor</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-4 py-2 border border-slate-700">101</td>
                    <td className="px-4 py-2 border border-slate-700">Ali</td>
                    <td className="px-4 py-2 border border-slate-700 bg-red-900/30 text-red-300">DB, OS</td>
                    <td className="px-4 py-2 border border-slate-700 bg-red-900/30 text-red-300">Dr. Smith, Dr. Jones</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 border border-slate-700">102</td>
                    <td className="px-4 py-2 border border-slate-700">Sara</td>
                    <td className="px-4 py-2 border border-slate-700 bg-red-900/30 text-red-300">DB</td>
                    <td className="px-4 py-2 border border-slate-700 bg-red-900/30 text-red-300">Dr. Smith</td>
                  </tr>
                </tbody>
              </table>
            )}

            {/* 1NF Table */}
            {activeStep === '1nf' && (
              <table className="w-full text-sm text-left text-slate-300">
                <thead className="bg-slate-800 text-slate-200">
                  <tr>
                    <th className="px-4 py-2 border border-slate-700">StudentID (PK)</th>
                    <th className="px-4 py-2 border border-slate-700">StudentName</th>
                    <th className="px-4 py-2 border border-slate-700">Course (PK)</th>
                    <th className="px-4 py-2 border border-slate-700">Instructor</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-4 py-2 border border-slate-700">101</td>
                    <td className="px-4 py-2 border border-slate-700">Ali</td>
                    <td className="px-4 py-2 border border-slate-700">DB</td>
                    <td className="px-4 py-2 border border-slate-700">Dr. Smith</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 border border-slate-700">101</td>
                    <td className="px-4 py-2 border border-slate-700">Ali</td>
                    <td className="px-4 py-2 border border-slate-700">OS</td>
                    <td className="px-4 py-2 border border-slate-700">Dr. Jones</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 border border-slate-700">102</td>
                    <td className="px-4 py-2 border border-slate-700">Sara</td>
                    <td className="px-4 py-2 border border-slate-700">DB</td>
                    <td className="px-4 py-2 border border-slate-700">Dr. Smith</td>
                  </tr>
                </tbody>
              </table>
            )}

            {/* 2NF Tables */}
            {activeStep === '2nf' && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-cyan-400 text-sm font-bold mb-2">Table 1: Students</h4>
                  <table className="w-full text-sm text-left text-slate-300">
                    <thead className="bg-slate-800 text-slate-200">
                      <tr>
                        <th className="px-4 py-2 border border-slate-700">StudentID (PK)</th>
                        <th className="px-4 py-2 border border-slate-700">StudentName</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td className="px-4 py-2 border border-slate-700">101</td><td className="px-4 py-2 border border-slate-700">Ali</td></tr>
                      <tr><td className="px-4 py-2 border border-slate-700">102</td><td className="px-4 py-2 border border-slate-700">Sara</td></tr>
                    </tbody>
                  </table>
                </div>
                <div>
                  <h4 className="text-cyan-400 text-sm font-bold mb-2">Table 2: Enrollments</h4>
                  <table className="w-full text-sm text-left text-slate-300">
                    <thead className="bg-slate-800 text-slate-200">
                      <tr>
                        <th className="px-4 py-2 border border-slate-700">StudentID (FK)</th>
                        <th className="px-4 py-2 border border-slate-700">Course (PK)</th>
                        <th className="px-4 py-2 border border-slate-700">Instructor</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td className="px-4 py-2 border border-slate-700">101</td><td className="px-4 py-2 border border-slate-700">DB</td><td className="px-4 py-2 border border-slate-700">Dr. Smith</td></tr>
                      <tr><td className="px-4 py-2 border border-slate-700">101</td><td className="px-4 py-2 border border-slate-700">OS</td><td className="px-4 py-2 border border-slate-700">Dr. Jones</td></tr>
                      <tr><td className="px-4 py-2 border border-slate-700">102</td><td className="px-4 py-2 border border-slate-700">DB</td><td className="px-4 py-2 border border-slate-700">Dr. Smith</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3NF / BCNF Tables */}
            {(activeStep === '3nf' || activeStep === 'bcnf') && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-cyan-400 text-sm font-bold mb-2">Table 1: Students</h4>
                  <table className="w-full text-sm text-left text-slate-300">
                    <thead className="bg-slate-800 text-slate-200">
                      <tr>
                        <th className="px-4 py-2 border border-slate-700">StudentID (PK)</th>
                        <th className="px-4 py-2 border border-slate-700">StudentName</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td className="px-4 py-2 border border-slate-700">101</td><td className="px-4 py-2 border border-slate-700">Ali</td></tr>
                      <tr><td className="px-4 py-2 border border-slate-700">102</td><td className="px-4 py-2 border border-slate-700">Sara</td></tr>
                    </tbody>
                  </table>
                </div>
                <div>
                  <h4 className="text-cyan-400 text-sm font-bold mb-2">Table 2: Courses</h4>
                  <table className="w-full text-sm text-left text-slate-300">
                    <thead className="bg-slate-800 text-slate-200">
                      <tr>
                        <th className="px-4 py-2 border border-slate-700">Course (PK)</th>
                        <th className="px-4 py-2 border border-slate-700">InstructorID (FK)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td className="px-4 py-2 border border-slate-700">DB</td><td className="px-4 py-2 border border-slate-700">1</td></tr>
                      <tr><td className="px-4 py-2 border border-slate-700">OS</td><td className="px-4 py-2 border border-slate-700">2</td></tr>
                    </tbody>
                  </table>
                </div>
                <div>
                  <h4 className="text-cyan-400 text-sm font-bold mb-2">Table 3: Instructors</h4>
                  <table className="w-full text-sm text-left text-slate-300">
                    <thead className="bg-slate-800 text-slate-200">
                      <tr>
                        <th className="px-4 py-2 border border-slate-700">InstructorID (PK)</th>
                        <th className="px-4 py-2 border border-slate-700">InstructorName</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td className="px-4 py-2 border border-slate-700">1</td><td className="px-4 py-2 border border-slate-700">Dr. Smith</td></tr>
                      <tr><td className="px-4 py-2 border border-slate-700">2</td><td className="px-4 py-2 border border-slate-700">Dr. Jones</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            
          </div>
        </div>
      </div>
    </div>
  );
}