// File: dataquest-frontend/src/pages/NormalizationStudio.jsx
import { useState, useEffect, useMemo } from 'react';
import {
  Database, AlertTriangle, CheckCircle, ArrowRight, ShieldCheck,
  Layers, RefreshCw, Plus, Trash2, Edit3, Terminal, CloudDownload, Braces
} from 'lucide-react';

const STAGES = [
  { id: 'UNF', title: 'UNF', subtitle: 'Unnormalized Form', rule: 'Repeating groups and non-atomic values present.' },
  { id: '1NF', title: '1NF', subtitle: 'First Normal Form', rule: 'Atomic values; repeating groups flattened into rows.' },
  { id: '2NF', title: '2NF', subtitle: 'Second Normal Form', rule: '1NF + No partial dependencies on composite primary key.' },
  { id: '3NF', title: '3NF', subtitle: 'Third Normal Form', rule: '2NF + No transitive dependencies between non-key attributes.' },
  { id: 'BCNF', title: 'BCNF', subtitle: 'Boyce-Codd NF', rule: 'Every determinant is a candidate key.' },
  { id: '4NF', title: '4NF', subtitle: 'Fourth Normal Form', rule: 'BCNF + No non-trivial multi-valued dependencies.' },
  { id: '5NF', title: '5NF', subtitle: 'Fifth Normal Form', rule: '4NF + Lossless decomposition of join dependencies.' },
];

const FALLBACK_ROWS = [
  { entityId: 'E-101', entityName: 'Alpha', groupCode: 'G-1', groupTitle: 'Primary Group', items: 'Item-A, Item-B', tags: 'Fast, Verified', seasons: 'Q1, Q2' },
  { entityId: 'E-102', entityName: 'Beta', groupCode: 'G-2', groupTitle: 'Secondary Group', items: 'Item-C', tags: 'Standard', seasons: 'Q2' },
  { entityId: 'E-103', entityName: 'Gamma', groupCode: 'G-1', groupTitle: 'Primary Group', items: 'Item-A, Item-D', tags: 'Fast', seasons: 'Q1' },
];

function extractColumns(rows) {
  if (!rows || rows.length === 0) return [];
  const keys = new Set();
  rows.slice(0, 10).forEach((row) => {
    if (row && typeof row === 'object') {
      Object.keys(row).forEach((k) => {
        if (k !== '_id' && k !== 'location') keys.add(k);
      });
    }
  });
  return Array.from(keys);
}

export default function NormalizationStudio() {
  const [activeStage, setActiveStage] = useState('UNF');
  const [rawRows, setRawRows] = useState(FALLBACK_ROWS);
  const [dataSourceLabel, setDataSourceLabel] = useState('Fallback Sample Schema');
  const [loadingDb, setLoadingDb] = useState(false);

  // Custom JSON input
  const [showJsonInput, setShowJsonInput] = useState(false);
  const [jsonText, setJsonText] = useState('');
  const [jsonError, setJsonError] = useState(null);

  // Dynamic schema configuration
  const [pkCol, setPkCol] = useState('entityId');
  const [subKeyCol, setSubKeyCol] = useState('items');
  const [transitiveDetCol, setTransitiveDetCol] = useState('groupCode');
  const [transitiveDepCol, setTransitiveDepCol] = useState('groupTitle');
  const [mvdCol1, setMvdCol1] = useState('tags');
  const [mvdCol2, setMvdCol2] = useState('seasons');

  // Generic mutation inputs
  const [insertValues, setInsertValues] = useState({});
  const [updateCol, setUpdateCol] = useState('groupTitle');
  const [updateRowIdx, setUpdateRowIdx] = useState(0);
  const [updateVal, setUpdateVal] = useState('');
  const [deleteRowIdx, setDeleteRowIdx] = useState(0);

  // Persistent operation feedback
  const [mutationLog, setMutationLog] = useState(null);
  const [staleFlatValue, setStaleFlatValue] = useState(null);
  const [highlightRowIdx, setHighlightRowIdx] = useState(null);

  // Stable columns memoized by actual key signature (does NOT change on row edits)
  const columnSignature = useMemo(() => {
    if (!rawRows || rawRows.length === 0) return '';
    const keys = new Set();
    rawRows.slice(0, 5).forEach((r) => Object.keys(r || {}).forEach((k) => {
      if (k !== '_id' && k !== 'location' && !k.startsWith('__')) keys.add(k);
    }));
    return Array.from(keys).join('|');
  }, [rawRows]);

  const columns = useMemo(() => {
    if (!columnSignature) return [];
    return columnSignature.split('|');
  }, [columnSignature]);

  // Auto-configure schema ONLY when dataset is loaded or reset
  const autoConfigureSchema = (rows) => {
    const cols = extractColumns(rows);
    if (cols.length === 0) return;

    const multiCols = cols.filter((c) => {
      const sample = rows.find((r) => r[c] !== undefined)?.[c];
      return Array.isArray(sample) || (typeof sample === 'string' && sample.includes(','));
    });

    const nextPk = cols.find((c) => /id|code|key/i.test(c)) || cols[0];
    const nextSub = multiCols.find((c) => c !== nextPk) || cols.find((c) => c !== nextPk) || nextPk;

    const remaining = cols.filter((c) => c !== nextPk && c !== nextSub);

    const nextDet =
      remaining.find((c) => /group|code|dept|cat|type/i.test(c)) ||
      remaining[0] ||
      cols[0];

    const nextDep =
      remaining.find((c) => c !== nextDet) ||
      remaining[1] ||
      cols[1] ||
      cols[0];

    const mvdCandidates = multiCols.filter((c) => c !== nextSub && c !== nextDep);
    const nextMvd1 = mvdCandidates[0] || remaining.find((c) => c !== nextDet && c !== nextDep) || cols[cols.length - 2] || cols[0];
    const nextMvd2 = mvdCandidates[1] || remaining.find((c) => c !== nextDet && c !== nextDep && c !== nextMvd1) || cols[cols.length - 1] || cols[0];

    setPkCol(nextPk);
    setSubKeyCol(nextSub);
    setTransitiveDetCol(nextDet);
    setTransitiveDepCol(nextDep);
    setMvdCol1(nextMvd1);
    setMvdCol2(nextMvd2);
  };

  // Reset inputs when stage or columns change (not on row mutation)
  useEffect(() => {
    const init = {};
    columns.forEach((c) => {
      init[c] = '';
    });
    setInsertValues(init);
    setUpdateCol(transitiveDepCol || columns[1] || columns[0] || '');
    setUpdateRowIdx(0);
    setUpdateVal('');
    setDeleteRowIdx(0);
    setStaleFlatValue(null);
    setHighlightRowIdx(null);
  }, [activeStage, columnSignature, transitiveDepCol]);

  // Load MongoDB
  const loadFromMongo = async () => {
    setLoadingDb(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/records/mongo?skip=0&limit=6');
      const json = await res.json();
      const rows = Array.isArray(json.data) ? json.data : Array.isArray(json) ? json : [];
      if (rows.length > 0) {
        setRawRows(rows);
        setDataSourceLabel('Live MongoDB Collection');
        autoConfigureSchema(rows);
        setMutationLog(null);
        setStaleFlatValue(null);
      }
    } catch (err) {
      console.error('MongoDB load failed:', err);
    }
    setLoadingDb(false);
  };

  // Load SQL Server
  const loadFromSql = async () => {
    setLoadingDb(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/records/sql?skip=0&limit=6');
      const json = await res.json();
      const rows = Array.isArray(json) ? json : [];
      if (rows.length > 0) {
        setRawRows(rows);
        setDataSourceLabel('Live SQL Server Table');
        autoConfigureSchema(rows);
        setMutationLog(null);
        setStaleFlatValue(null);
      }
    } catch (err) {
      console.error('SQL load failed:', err);
    }
    setLoadingDb(false);
  };

  // Apply Custom JSON
  const applyCustomJson = () => {
    setJsonError(null);
    try {
      const parsed = JSON.parse(jsonText);
      if (!Array.isArray(parsed) || parsed.length === 0 || typeof parsed[0] !== 'object') {
        setJsonError('Provide a non-empty JSON array of objects: [{"col1": "val1", ...}]');
        return;
      }
      setRawRows(parsed);
      setDataSourceLabel('Custom JSON Dataset');
      autoConfigureSchema(parsed);
      setShowJsonInput(false);
      setJsonText('');
      setMutationLog(null);
      setStaleFlatValue(null);
    } catch (err) {
      setJsonError('Invalid JSON syntax: ' + err.message);
    }
  };

  const splitAtomic = (val) => {
    if (Array.isArray(val)) return val.map((x) => String(x).trim()).filter(Boolean);
    if (val === null || val === undefined) return [''];
    const s = String(val);
    if (s.includes(',')) return s.split(',').map((x) => x.trim()).filter(Boolean);
    return [s];
  };

  // 1NF rows
  const rows1NF = useMemo(() => {
    const out = [];
    rawRows.forEach((row, rIdx) => {
      const multiCols = columns.filter((c) => {
        const v = row[c];
        return Array.isArray(v) || (typeof v === 'string' && v.includes(','));
      });
      const primaryMulti = multiCols[0];
      if (!primaryMulti) {
        const clean = { __rowId: `R${rIdx + 1}` };
        columns.forEach((c) => {
          clean[c] = Array.isArray(row[c]) ? row[c].join(', ') : row[c];
        });
        out.push(clean);
        return;
      }
      const atoms = splitAtomic(row[primaryMulti]);
      atoms.forEach((atom, aIdx) => {
        const clean = { __rowId: `R${rIdx + 1}-${aIdx + 1}` };
        columns.forEach((c) => {
          if (c === primaryMulti) clean[c] = atom;
          else if (multiCols.includes(c)) {
            const subAtoms = splitAtomic(row[c]);
            clean[c] = subAtoms[aIdx % subAtoms.length] ?? row[c];
          } else clean[c] = row[c];
        });
        out.push(clean);
      });
    });
    return out;
  }, [rawRows, columns]);

  // 2NF decomposition
  const decomposition2NF = useMemo(() => {
    const compositePK = subKeyCol && subKeyCol !== pkCol;
    const remainingCols = columns.filter((c) => c !== pkCol && (!compositePK || c !== subKeyCol));

    const parentCols = [pkCol];
    const childCols = [];

    remainingCols.forEach((c) => {
      if (c === transitiveDetCol || c === transitiveDepCol) childCols.push(c);
      else parentCols.push(c);
    });

    if (childCols.length === 0 && parentCols.length > 1) {
      childCols.push(parentCols.pop());
    }

    const parentTable = Array.from(
      new Map(rows1NF.map((r) => [String(r[pkCol]), Object.fromEntries(parentCols.map((c) => [c, r[c]]))])).values()
    );

    const childTable = rows1NF.map((r) => {
      const entry = {};
      if (compositePK) entry[pkCol] = r[pkCol];
      if (compositePK) entry[subKeyCol] = r[subKeyCol];
      childCols.forEach((c) => {
        entry[c] = r[c];
      });
      return entry;
    });

    return { compositePK, parentCols, childCols, parentTable, childTable };
  }, [rows1NF, columns, pkCol, subKeyCol, transitiveDetCol, transitiveDepCol]);

  // 3NF decomposition
  const decomposition3NF = useMemo(() => {
    const { parentTable, childTable } = decomposition2NF;
    const det = transitiveDetCol;
    const dep = transitiveDepCol;
    const hasTransitive = det && dep && det !== dep && columns.includes(det) && columns.includes(dep);

    if (!hasTransitive) {
      return { lookupTable: [], parentTable, childTable, det, dep, hasTransitive: false };
    }

    const lookupMap = new Map();
    rows1NF.forEach((r) => {
      const key = String(r[det]);
      if (!lookupMap.has(key)) lookupMap.set(key, { [det]: r[det], [dep]: r[dep] });
    });
    const lookupTable = Array.from(lookupMap.values());

    const childWithoutTransitive = childTable.map((row) => {
      const copy = { ...row };
      delete copy[dep];
      return copy;
    });

    return { lookupTable, parentTable, childTable: childWithoutTransitive, det, dep, hasTransitive: true };
  }, [decomposition2NF, rows1NF, columns, transitiveDetCol, transitiveDepCol]);

  // 4NF decomposition
  const decomposition4NF = useMemo(() => {
    const m1 = mvdCol1;
    const m2 = mvdCol2;
    const baseKey = pkCol;
    const subKey = subKeyCol && subKeyCol !== pkCol ? subKeyCol : null;

    const mvd1Rows = [];
    const mvd2Rows = [];

    rawRows.forEach((r) => {
      const keyVal = r[baseKey];
      const subVal = subKey ? r[subKey] : '';
      splitAtomic(r[m1]).forEach((v) => {
        mvd1Rows.push({ [baseKey]: keyVal, ...(subKey ? { [subKey]: subVal } : {}), [m1]: v });
      });
      splitAtomic(r[m2]).forEach((v) => {
        mvd2Rows.push({ [baseKey]: keyVal, ...(subKey ? { [subKey]: subVal } : {}), [m2]: v });
      });
    });

    return { mvd1Rows, mvd2Rows, m1, m2 };
  }, [rawRows, columns, pkCol, subKeyCol, mvdCol1, mvdCol2]);

  // 5NF decomposition
  const decomposition5NF = useMemo(() => {
    const a = pkCol;
    const b = transitiveDetCol && transitiveDetCol !== pkCol ? transitiveDetCol : subKeyCol;
    const c = columns.find((col) => col !== a && col !== b) || columns[columns.length - 1];

    const ab = [], bc = [], ac = [];
    const seenAB = new Set(), seenBC = new Set(), seenAC = new Set();

    rows1NF.forEach((r) => {
      const va = r[a], vb = r[b], vc = r[c];

      const kAB = `${va}|${vb}`;
      if (!seenAB.has(kAB)) {
        seenAB.add(kAB);
        ab.push({ [a]: va, [b]: vb });
      }
      const kBC = `${vb}|${vc}`;
      if (!seenBC.has(kBC)) {
        seenBC.add(kBC);
        bc.push({ [b]: vb, [c]: vc });
      }
      const kAC = `${va}|${vc}`;
      if (!seenAC.has(kAC)) {
        seenAC.add(kAC);
        ac.push({ [a]: va, [c]: vc });
      }
    });

    return { a, b, c, ab, bc, ac };
  }, [rows1NF, columns, pkCol, subKeyCol, transitiveDetCol]);

  // --- CRUD Handlers (Do NOT reset mutationLog) ---
  const handleInsertRow = () => {
    const newRecord = {};
    columns.forEach((c) => {
      const val = insertValues[c];
      if (val !== undefined && String(val).trim() !== '') {
        newRecord[c] = val;
      } else {
        newRecord[c] = rawRows[0]?.[c] ?? 'value';
      }
    });

    const newIdx = rawRows.length;
    setRawRows([...rawRows, newRecord]);
    setHighlightRowIdx(newIdx);
    setStaleFlatValue(null);

    const isNormalized = ['3NF', 'BCNF', '4NF', '5NF'].includes(activeStage);
    setMutationLog({
      broken: !isNormalized,
      title: isNormalized
        ? `INSERT ACCEPTED in ${activeStage}`
        : `INSERT REDUNDANCY WARNING in ${activeStage}`,
      sql: isNormalized
        ? `INSERT INTO MainTable (${columns.join(', ')})\nVALUES (${columns.map((c) => `'${newRecord[c]}'`).join(', ')});`
        : `-- Flat insert repeats dependent metadata in every row:\nINSERT INTO FlatTable (${columns.join(', ')})\nVALUES (${columns.map((c) => `'${newRecord[c]}'`).join(', ')});`,
      message: isNormalized
        ? `Inserted row #${newIdx + 1}. ${activeStage} stores shared attributes in lookup tables referenced by keys.`
        : `Inserted row #${newIdx + 1} into flat table. Dependent attributes (${transitiveDetCol} → ${transitiveDepCol}) are duplicated across rows — update anomaly risk.`,
    });
  };

  const handleUpdateAttribute = () => {
    if (!updateCol || updateRowIdx < 0 || updateRowIdx >= rawRows.length) return;
    const targetRow = rawRows[updateRowIdx];
    const oldVal = String(targetRow[updateCol] ?? '');
    const newVal = updateVal.trim() !== '' ? updateVal.trim() : `${oldVal} (Updated)`;

    const isNormalized = ['3NF', 'BCNF', '4NF', '5NF'].includes(activeStage);
    const isDependentLookupAttr = [transitiveDetCol, transitiveDepCol].includes(updateCol);

    if (!isNormalized && isDependentLookupAttr) {
      // Simulate partial update on flat table (leaves stale duplicates)
      const updated = rawRows.map((r, idx) =>
        idx === updateRowIdx ? { ...r, [updateCol]: newVal } : r
      );
      setRawRows(updated);
      setHighlightRowIdx(updateRowIdx);
      setStaleFlatValue({ col: updateCol, oldVal, newVal, updatedRowIdx: updateRowIdx });

      setMutationLog({
        broken: true,
        title: `UPDATE ANOMALY in ${activeStage} — Stale Duplicate Data`,
        sql: `-- Partial update on duplicated non-key attribute:\nUPDATE FlatTable\nSET ${updateCol} = '${newVal}'\nWHERE ${pkCol} = '${targetRow[pkCol]}';`,
        message: `Changed "${updateCol}" from "${oldVal}" to "${newVal}" in Row #${updateRowIdx + 1}. Other rows still contain "${oldVal}" and are marked (STALE) in red — classic update anomaly because "${updateCol}" is duplicated in ${activeStage}.`,
      });
    } else {
      // In 3NF+, lookup attributes update consistently in one place
      const updated = isDependentLookupAttr
        ? rawRows.map((r) => (r[updateCol] === oldVal ? { ...r, [updateCol]: newVal } : r))
        : rawRows.map((r, idx) => (idx === updateRowIdx ? { ...r, [updateCol]: newVal } : r));

      setRawRows(updated);
      setHighlightRowIdx(updateRowIdx);
      setStaleFlatValue(null);

      setMutationLog({
        broken: false,
        title: `UPDATE ACCEPTED in ${activeStage} — Consistent State`,
        sql: isDependentLookupAttr
          ? `-- Single-row lookup update (propagates cleanly via key):\nUPDATE Lookup_${updateCol}\nSET ${updateCol} = '${newVal}'\nWHERE ${updateCol} = '${oldVal}';`
          : `UPDATE MainTable\nSET ${updateCol} = '${newVal}'\nWHERE ${pkCol} = '${targetRow[pkCol]}';`,
        message: isDependentLookupAttr
          ? `"${updateCol}" is stored in a separate lookup relation (${activeStage}). Updating "${oldVal}" → "${newVal}" updates once with zero stale rows.`
          : `Updated "${updateCol}" to "${newVal}" on Row #${updateRowIdx + 1}.`,
      });
    }
  };

  const handleDeleteRow = () => {
    if (deleteRowIdx < 0 || deleteRowIdx >= rawRows.length) return;
    const target = rawRows[deleteRowIdx];
    const isNormalized = ['2NF', '3NF', 'BCNF', '4NF', '5NF'].includes(activeStage);

    const updated = rawRows.filter((_, idx) => idx !== deleteRowIdx);
    setRawRows(updated.length > 0 ? updated : rawRows.slice(1));
    setHighlightRowIdx(null);
    setStaleFlatValue(null);

    setMutationLog({
      broken: !isNormalized,
      title: isNormalized
        ? `DELETE ACCEPTED in ${activeStage}`
        : `DELETE ANOMALY in ${activeStage} — Possible Metadata Loss`,
      sql: `DELETE FROM Table\nWHERE ${pkCol} = '${target[pkCol]}';`,
      message: isNormalized
        ? `Deleted Row #${deleteRowIdx + 1} (${pkCol}="${target[pkCol]}"). In ${activeStage}, parent/lookup tables preserve shared city/category metadata.`
        : `Deleted Row #${deleteRowIdx + 1} (${pkCol}="${target[pkCol]}"). In ${activeStage}, dependent attributes lived in the same row, so deleting it can erase the only copy of related metadata.`,
    });
  };

  // Display rows with stale flags
  const getDisplayRows = () => {
    if (activeStage === 'UNF') return rawRows;
    if (activeStage === '1NF' || activeStage === '2NF') {
      return rows1NF.map((r, idx) => {
        if (staleFlatValue && staleFlatValue.col === updateCol) {
          if (idx !== staleFlatValue.updatedRowIdx && r[updateCol] === staleFlatValue.oldVal) {
            return { ...r, __isStale: true };
          }
        }
        return r;
      });
    }
    return rawRows;
  };

  const getGenericDDL = () => {
    const k = pkCol;
    const s = subKeyCol;
    const det = transitiveDetCol;
    const dep = transitiveDepCol;

    switch (activeStage) {
      case 'UNF':
        return `-- UNNORMALIZED (Repeating groups / non-atomic values)\nCREATE TABLE Data_UNF (\n${columns.map((c) => `  ${c} VARCHAR(255)`).join(',\n')}\n);`;
      case '1NF':
        return `-- 1NF: Atomic values\nCREATE TABLE Data_1NF (\n${columns.map((c) => `  ${c} VARCHAR(255)`).join(',\n')},\n  PRIMARY KEY (${k}, ${s})\n);`;
      case '2NF':
        return `-- 2NF: Remove partial dependency on (${k}, ${s})\nCREATE TABLE Parent_${k} (\n  ${k} VARCHAR(100) PRIMARY KEY,\n  -- attributes depending only on ${k}\n);\nCREATE TABLE Detail_${k}_${s} (\n  ${k} VARCHAR(100),\n  ${s} VARCHAR(100),\n  -- remaining attributes,\n  PRIMARY KEY (${k}, ${s})\n);`;
      case '3NF':
        return `-- 3NF: Remove transitive dependency (${det} -> ${dep})\nCREATE TABLE Lookup_${det} (\n  ${det} VARCHAR(100) PRIMARY KEY,\n  ${dep} VARCHAR(255)\n);\nCREATE TABLE Detail_Table (\n  ${k} VARCHAR(100),\n  ${det} VARCHAR(100) REFERENCES Lookup_${det}(${det})\n);`;
      case 'BCNF':
        return `-- BCNF: Every determinant is a candidate key\nCREATE TABLE ${det}_Table (\n  ${det} VARCHAR(100) PRIMARY KEY,\n  ${dep} VARCHAR(255)\n);\nCREATE TABLE Entity_Table (\n  ${k} VARCHAR(100) PRIMARY KEY,\n  ${det} VARCHAR(100) REFERENCES ${det}_Table(${det})\n);`;
      case '4NF':
        return `-- 4NF: Separate independent MVDs (${mvdCol1}, ${mvdCol2})\nCREATE TABLE MVD_${mvdCol1} (\n  ${k} VARCHAR(100),\n  ${mvdCol1} VARCHAR(100),\n  PRIMARY KEY (${k}, ${mvdCol1})\n);\nCREATE TABLE MVD_${mvdCol2} (\n  ${k} VARCHAR(100),\n  ${mvdCol2} VARCHAR(100),\n  PRIMARY KEY (${k}, ${mvdCol2})\n);`;
      case '5NF':
        return `-- 5NF (PJNF): Binary projections of join dependency\nCREATE TABLE Proj_${decomposition5NF.a}_${decomposition5NF.b} (\n  ${decomposition5NF.a} VARCHAR(100),\n  ${decomposition5NF.b} VARCHAR(100),\n  PRIMARY KEY (${decomposition5NF.a}, ${decomposition5NF.b})\n);\nCREATE TABLE Proj_${decomposition5NF.b}_${decomposition5NF.c} (\n  ${decomposition5NF.b} VARCHAR(100),\n  ${decomposition5NF.c} VARCHAR(100),\n  PRIMARY KEY (${decomposition5NF.b}, ${decomposition5NF.c})\n);\nCREATE TABLE Proj_${decomposition5NF.a}_${decomposition5NF.c} (\n  ${decomposition5NF.a} VARCHAR(100),\n  ${decomposition5NF.c} VARCHAR(100),\n  PRIMARY KEY (${decomposition5NF.a}, ${decomposition5NF.c})\n);`;
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Layers className="text-cyan-400" /> Normalization Studio
          </h2>
          <p className="text-slate-400">
            Dynamic relational decomposition engine (UNF to 5NF) adaptable to any dataset
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadFromMongo}
            disabled={loadingDb}
            className="bg-cyan-600/20 border border-cyan-500/50 hover:bg-cyan-600/30 text-cyan-300 px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5"
          >
            <CloudDownload size={15} /> {loadingDb ? 'Loading...' : 'Load MongoDB'}
          </button>
          <button
            onClick={loadFromSql}
            disabled={loadingDb}
            className="bg-blue-600/20 border border-blue-500/50 hover:bg-blue-600/30 text-blue-300 px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5"
          >
            <Database size={15} /> Load SQL Server
          </button>
          <button
            onClick={() => setShowJsonInput(!showJsonInput)}
            className="bg-purple-600/20 border border-purple-500/50 hover:bg-purple-600/30 text-purple-300 px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5"
          >
            <Braces size={15} /> Custom JSON
          </button>
          <button
            onClick={() => {
              setRawRows(FALLBACK_ROWS);
              setDataSourceLabel('Fallback Sample Schema');
              autoConfigureSchema(FALLBACK_ROWS);
              setMutationLog(null);
              setStaleFlatValue(null);
              setHighlightRowIdx(null);
            }}
            className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5"
          >
            <RefreshCw size={15} /> Reset
          </button>
        </div>
      </div>

      {/* Custom JSON Input */}
      {showJsonInput && (
        <div className="bg-slate-900 border border-purple-500/40 rounded-xl p-5 space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-bold text-purple-300">
              Load Any Custom Dataset (JSON array of objects)
            </h4>
            <span className="text-xs text-slate-500">Columns & dependencies auto-detected</span>
          </div>
          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            placeholder='[{"studentId": "S1", "deptCode": "CS", "deptName": "CS", "courses": "DB, OS", "skills": "SQL, Python"}]'
            className="w-full bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-xs p-3 rounded-lg min-h-[100px]"
          />
          {jsonError && <p className="text-xs text-red-400">{jsonError}</p>}
          <button
            onClick={applyCustomJson}
            className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-xs font-bold"
          >
            Apply Custom Dataset
          </button>
        </div>
      )}

      {/* Stage Pipeline */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {STAGES.map((s, idx) => {
            const isActive = activeStage === s.id;
            return (
              <div key={s.id} className="flex items-center shrink-0">
                <button
                  onClick={() => {
                    setActiveStage(s.id);
                    setMutationLog(null);
                    setStaleFlatValue(null);
                    setHighlightRowIdx(null);
                  }}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-all flex items-center gap-2 border ${
                    isActive
                      ? 'bg-cyan-600 text-white border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800/60'
                  }`}
                >
                  <span>{s.title}</span>
                  <span className="text-xs opacity-75 hidden sm:inline">({s.subtitle})</span>
                </button>
                {idx < STAGES.length - 1 && <ArrowRight size={16} className="text-slate-600 mx-1" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Schema & Dependency Configuration */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400">
            Schema & Dependency Configuration
          </h3>
          <span className="text-xs text-slate-400">
            Source: <strong className="text-slate-200">{dataSourceLabel}</strong> ({rawRows.length} rows, {columns.length} columns)
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Primary Key (Entity)</label>
            <select value={pkCol} onChange={(e) => setPkCol(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-slate-200 font-mono">
              {columns.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Composite / Multi-Val Col</label>
            <select value={subKeyCol} onChange={(e) => setSubKeyCol(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-slate-200 font-mono">
              {columns.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Transitive Determinant (X)</label>
            <select value={transitiveDetCol} onChange={(e) => setTransitiveDetCol(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-slate-200 font-mono">
              {columns.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Transitive Dependent (Y)</label>
            <select value={transitiveDepCol} onChange={(e) => setTransitiveDepCol(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-slate-200 font-mono">
              {columns.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">MVD Attribute 1 (4NF)</label>
            <select value={mvdCol1} onChange={(e) => setMvdCol1(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-slate-200 font-mono">
              {columns.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">MVD Attribute 2 (4NF)</label>
            <select value={mvdCol2} onChange={(e) => setMvdCol2(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-slate-200 font-mono">
              {columns.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Generic CRUD & Anomaly Tester */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400">
          Generic CRUD & Anomaly Tester ({activeStage})
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Insert */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-2">
            <p className="text-xs font-bold text-slate-300">1. Insert Row</p>
            <div className="grid grid-cols-2 gap-1.5 max-h-28 overflow-y-auto pr-1">
              {columns.map((c) => (
                <input
                  key={c}
                  value={insertValues[c] || ''}
                  onChange={(e) => setInsertValues({ ...insertValues, [c]: e.target.value })}
                  placeholder={c}
                  className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 font-mono"
                />
              ))}
            </div>
            <button
              onClick={handleInsertRow}
              className="w-full bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold py-1.5 rounded flex items-center justify-center gap-1"
            >
              <Plus size={14} /> Insert Row
            </button>
          </div>

          {/* Update */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-2">
            <p className="text-xs font-bold text-slate-300">2. Update Attribute (Tests Anomalies)</p>
            <div className="grid grid-cols-2 gap-1.5">
              <select
                value={updateCol}
                onChange={(e) => setUpdateCol(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 font-mono"
              >
                {columns.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select
                value={updateRowIdx}
                onChange={(e) => setUpdateRowIdx(Number(e.target.value))}
                className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 font-mono"
              >
                {rawRows.map((r, i) => (
                  <option key={i} value={i}>Row #{i + 1} ({String(r[pkCol] ?? '')})</option>
                ))}
              </select>
            </div>
            <input
              value={updateVal}
              onChange={(e) => setUpdateVal(e.target.value)}
              placeholder={`New value for ${updateCol || 'attribute'} (optional)`}
              className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 font-mono"
            />
            <button
              onClick={handleUpdateAttribute}
              className="w-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold py-1.5 rounded flex items-center justify-center gap-1"
            >
              <Edit3 size={14} /> Update {updateCol || 'Attribute'}
            </button>
          </div>

          {/* Delete */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-2 flex flex-col">
            <p className="text-xs font-bold text-slate-300">3. Delete Row (Tests Metadata Loss)</p>
            <select
              value={deleteRowIdx}
              onChange={(e) => setDeleteRowIdx(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 font-mono"
            >
              {rawRows.map((r, i) => (
                <option key={i} value={i}>
                  Row #{i + 1} ({String(r[pkCol] ?? '')})
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500">
              Compare deleting a row in UNF/1NF vs 3NF+ where parent lookups remain intact.
            </p>
            <button
              onClick={handleDeleteRow}
              className="w-full bg-red-600/80 hover:bg-red-600 text-white text-xs font-bold py-1.5 rounded flex items-center justify-center gap-1 mt-auto"
            >
              <Trash2 size={14} /> Delete Selected Row
            </button>
          </div>
        </div>

        {/* Persistent CRUD Feedback */}
        {mutationLog && (
          <div
            className={`p-4 rounded-lg border space-y-2 ${
              mutationLog.broken
                ? 'bg-red-950/40 border-red-800 text-red-200'
                : 'bg-emerald-950/40 border-emerald-800 text-emerald-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold">
                {mutationLog.broken ? <AlertTriangle size={17} /> : <ShieldCheck size={17} />}
                <span>{mutationLog.title}</span>
              </div>
              <button
                onClick={() => setMutationLog(null)}
                className="text-xs underline opacity-75 hover:opacity-100"
              >
                Dismiss
              </button>
            </div>
            <p className="text-xs">{mutationLog.message}</p>
            <pre className="bg-slate-950/90 border border-slate-800 rounded p-2.5 text-xs font-mono text-cyan-300 overflow-x-auto whitespace-pre-wrap">
              {mutationLog.sql}
            </pre>
          </div>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Analysis */}
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase text-slate-400">Current Normal Form</span>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-cyan-900/40 text-cyan-300 border border-cyan-800">
                {activeStage}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-100">
              {STAGES.find((s) => s.id === activeStage)?.subtitle}
            </h3>
            <p className="text-xs text-slate-400">
              {STAGES.find((s) => s.id === activeStage)?.rule}
            </p>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs space-y-1.5 text-slate-300 font-mono">
              <div><span className="text-slate-500">PK:</span> {pkCol}</div>
              <div><span className="text-slate-500">Multi-Val:</span> {subKeyCol}</div>
              <div><span className="text-slate-500">Transitive:</span> {transitiveDetCol} → {transitiveDepCol}</div>
              <div><span className="text-slate-500">MVDs:</span> {mvdCol1}, {mvdCol2}</div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
            <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Terminal size={14} className="text-cyan-400" /> Generated DDL ({activeStage})
            </h4>
            <pre className="bg-slate-950 border border-slate-800 rounded p-3 text-[11px] font-mono text-cyan-300 overflow-x-auto whitespace-pre-wrap">
              {getGenericDDL()}
            </pre>
          </div>
        </div>

        {/* Right Computed Tables */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Database size={17} className="text-cyan-400" /> Computed Tables ({activeStage})
            </h3>

            {/* UNF / 1NF */}
            {(activeStage === 'UNF' || activeStage === '1NF') && (
              <div className="overflow-x-auto rounded-lg border border-slate-800">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-800/70 text-slate-300">
                    <tr>
                      {columns.map((c) => (
                        <th key={c} className="px-3 py-2 font-mono">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {getDisplayRows().map((row, idx) => (
                      <tr
                        key={idx}
                        className={highlightRowIdx === idx ? 'bg-cyan-950/40' : ''}
                      >
                        {columns.map((c) => {
                          const isStale = row.__isStale && c === updateCol;
                          const isMulti = activeStage === 'UNF' && (Array.isArray(row[c]) || String(row[c] || '').includes(','));
                          return (
                            <td
                              key={c}
                              className={`px-3 py-2 font-mono ${
                                isStale
                                  ? 'bg-red-900/40 text-red-300 font-bold'
                                  : isMulti
                                  ? 'bg-amber-900/20 text-amber-300'
                                  : ''
                              }`}
                            >
                              {Array.isArray(row[c]) ? row[c].join(', ') : String(row[c] ?? '')}
                              {isStale ? ' (STALE)' : ''}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 2NF */}
            {activeStage === '2NF' && (
              <div className="space-y-4">
                <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                  <div className="bg-slate-800/80 px-3 py-2 text-xs font-bold text-cyan-300">
                    Parent Table (Keyed by {pkCol})
                  </div>
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="border-b border-slate-800 text-slate-400">
                      <tr>
                        {decomposition2NF.parentCols.map((c) => <th key={c} className="px-3 py-2 font-mono">{c}</th>)}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {decomposition2NF.parentTable.map((r, i) => (
                        <tr key={i}>
                          {decomposition2NF.parentCols.map((c) => (
                            <td key={c} className="px-3 py-2 font-mono">{String(r[c] ?? '')}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                  <div className="bg-slate-800/80 px-3 py-2 text-xs font-bold text-amber-300">
                    Child / Detail Table (Still carries transitive attributes)
                  </div>
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="border-b border-slate-800 text-slate-400">
                      <tr>
                        {(decomposition2NF.compositePK
                          ? [pkCol, subKeyCol, ...decomposition2NF.childCols]
                          : decomposition2NF.childCols
                        ).map((c) => (
                          <th key={c} className="px-3 py-2 font-mono">{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {decomposition2NF.childTable.map((r, i) => {
                        const colsToRender = decomposition2NF.compositePK
                          ? [pkCol, subKeyCol, ...decomposition2NF.childCols]
                          : decomposition2NF.childCols;
                        return (
                          <tr key={i}>
                            {colsToRender.map((c) => (
                              <td key={c} className="px-3 py-2 font-mono">{String(r[c] ?? '')}</td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3NF */}
            {activeStage === '3NF' && (
              <div className="space-y-4">
                <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                  <div className="bg-slate-800/80 px-3 py-2 text-xs font-bold text-emerald-300">
                    Lookup Table ({transitiveDetCol} → {transitiveDepCol})
                  </div>
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="border-b border-slate-800 text-slate-400">
                      <tr>
                        <th className="px-3 py-2 font-mono">{transitiveDetCol} (PK)</th>
                        <th className="px-3 py-2 font-mono">{transitiveDepCol}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {decomposition3NF.lookupTable.map((r, i) => (
                        <tr key={i}>
                          <td className="px-3 py-2 font-mono text-emerald-300">{String(r[transitiveDetCol])}</td>
                          <td className="px-3 py-2 font-mono">{String(r[transitiveDepCol])}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                  <div className="bg-slate-800/80 px-3 py-2 text-xs font-bold text-cyan-300">
                    Detail Table (Transitive attribute removed)
                  </div>
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="border-b border-slate-800 text-slate-400">
                      <tr>
                        {Array.from(new Set(decomposition3NF.childTable.flatMap((r) => Object.keys(r)))).map((c) => (
                          <th key={c} className="px-3 py-2 font-mono">{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {decomposition3NF.childTable.map((r, i) => {
                        const keys = Array.from(new Set(decomposition3NF.childTable.flatMap((x) => Object.keys(x))));
                        return (
                          <tr key={i}>
                            {keys.map((c) => (
                              <td key={c} className="px-3 py-2 font-mono">{String(r[c] ?? '')}</td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* BCNF */}
            {activeStage === 'BCNF' && (
              <div className="space-y-3 text-xs text-slate-300">
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-2">
                  <p className="font-bold text-cyan-300">
                    BCNF Tables: Determinant ({transitiveDetCol}) → ({transitiveDepCol}) isolated
                  </p>
                  <pre className="bg-slate-900 p-2 rounded font-mono text-[11px] text-emerald-300">
                    {transitiveDetCol}_Table({transitiveDetCol} PK, {transitiveDepCol})
                    {'\n'}
                    Entity_Table({pkCol} PK, {transitiveDetCol} FK, {subKeyCol})
                  </pre>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                    <p className="font-bold text-emerald-300 mb-2">{transitiveDetCol}_Table</p>
                    {decomposition3NF.lookupTable.slice(0, 6).map((r, i) => (
                      <div key={i} className="font-mono text-[11px] text-slate-300">
                        {String(r[transitiveDetCol])} → {String(r[transitiveDepCol])}
                      </div>
                    ))}
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                    <p className="font-bold text-cyan-300 mb-2">Entity_Table</p>
                    {decomposition2NF.parentTable.slice(0, 6).map((r, i) => (
                      <div key={i} className="font-mono text-[11px] text-slate-300">
                        {String(r[pkCol])}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 4NF */}
            {activeStage === '4NF' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                  <div className="bg-slate-800/80 px-3 py-2 text-xs font-bold text-cyan-300">
                    MVD Table 1: {mvdCol1}
                  </div>
                  <div className="divide-y divide-slate-800">
                    {decomposition4NF.mvd1Rows.slice(0, 12).map((r, i) => (
                      <div key={i} className="px-3 py-1.5 font-mono text-xs text-slate-300 flex justify-between">
                        <span>{String(r[pkCol])}</span>
                        <span className="text-cyan-300">{String(r[mvdCol1])}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                  <div className="bg-slate-800/80 px-3 py-2 text-xs font-bold text-purple-300">
                    MVD Table 2: {mvdCol2}
                  </div>
                  <div className="divide-y divide-slate-800">
                    {decomposition4NF.mvd2Rows.slice(0, 12).map((r, i) => (
                      <div key={i} className="px-3 py-1.5 font-mono text-xs text-slate-300 flex justify-between">
                        <span>{String(r[pkCol])}</span>
                        <span className="text-purple-300">{String(r[mvdCol2])}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5NF */}
            {activeStage === '5NF' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                  <div className="bg-slate-800/80 px-3 py-2 font-bold text-cyan-300">
                    {decomposition5NF.a} _ {decomposition5NF.b}
                  </div>
                  <div className="divide-y divide-slate-800">
                    {decomposition5NF.ab.slice(0, 8).map((r, i) => (
                      <div key={i} className="px-3 py-1.5 font-mono text-slate-300">
                        {String(r[decomposition5NF.a])} • {String(r[decomposition5NF.b])}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                  <div className="bg-slate-800/80 px-3 py-2 font-bold text-emerald-300">
                    {decomposition5NF.b} _ {decomposition5NF.c}
                  </div>
                  <div className="divide-y divide-slate-800">
                    {decomposition5NF.bc.slice(0, 8).map((r, i) => (
                      <div key={i} className="px-3 py-1.5 font-mono text-slate-300">
                        {String(r[decomposition5NF.b])} • {String(r[decomposition5NF.c])}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                  <div className="bg-slate-800/80 px-3 py-2 font-bold text-purple-300">
                    {decomposition5NF.a} _ {decomposition5NF.c}
                  </div>
                  <div className="divide-y divide-slate-800">
                    {decomposition5NF.ac.slice(0, 8).map((r, i) => (
                      <div key={i} className="px-3 py-1.5 font-mono text-slate-300">
                        {String(r[decomposition5NF.a])} • {String(r[decomposition5NF.c])}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}