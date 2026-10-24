import React from 'react';
import { soundFX } from '../utils/audioFX';
import { Zap, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';

interface CanonicalTruthTableProps {
  activeA: number;
  activeB: number;
  activeC: number;
  onSelectRow: (a: number, b: number, c: number) => void;
}

export const CanonicalTruthTable: React.FC<CanonicalTruthTableProps> = ({
  activeA,
  activeB,
  activeC,
  onSelectRow
}) => {
  const currentMinterm = (activeA << 2) | (activeB << 1) | activeC;

  const rows = [
    { m: 0, a: 0, b: 0, c: 0, bin: '000', term: "A'B'C'", inSpec: false },
    { m: 1, a: 0, b: 0, c: 1, bin: '001', term: "A'B'C", inSpec: true },
    { m: 2, a: 0, b: 1, c: 0, bin: '010', term: "A'BC'", inSpec: true },
    { m: 3, a: 0, b: 1, c: 1, bin: '011', term: "A'BC", inSpec: false },
    { m: 4, a: 1, b: 0, c: 0, bin: '100', term: "AB'C'", inSpec: false },
    { m: 5, a: 1, b: 0, c: 1, bin: '101', term: "AB'C", inSpec: true },
    { m: 6, a: 1, b: 1, c: 0, bin: '110', term: "ABC'", inSpec: false },
    { m: 7, a: 1, b: 1, c: 1, bin: '111', term: "ABC", inSpec: true }
  ];

  const handleRowClick = (a: number, b: number, c: number) => {
    soundFX.playClick(900);
    onSelectRow(a, b, c);
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-sm sm:text-base text-slate-100 flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>Interactive Canonical 8-Row Truth Table</span>
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              CLICK TO EVALUATE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Synchronized with live input bus. Click any row to automatically inject that input vector (A, B, C).
          </p>
        </div>

        {/* Live Vector Badge */}
        <div className="flex items-center gap-2 bg-slate-900/90 border border-cyan-500/40 px-3 py-1.5 rounded-xl font-mono text-xs">
          <span className="text-slate-400">Current Vector:</span>
          <span className="text-cyan-400 font-bold">
            A={activeA} B={activeB} C={activeC}
          </span>
          <span className="text-emerald-400 font-extrabold px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40">
            m{currentMinterm}
          </span>
        </div>
      </div>

      {/* Truth Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/70">
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="bg-slate-900/90 text-slate-400 border-b border-slate-800 text-[11px]">
              <th className="py-2.5 px-3">Minterm</th>
              <th className="py-2.5 px-3 text-center">A</th>
              <th className="py-2.5 px-3 text-center">B</th>
              <th className="py-2.5 px-3 text-center">C</th>
              <th className="py-2.5 px-3">Canonical Product</th>
              <th className="py-2.5 px-3 text-center text-cyan-400">T1: AC</th>
              <th className="py-2.5 px-3 text-center text-emerald-400">T2: B&apos;C</th>
              <th className="py-2.5 px-3 text-center text-amber-400">T3: A&apos;BC&apos;</th>
              <th className="py-2.5 px-3 text-center text-white">Output F</th>
              <th className="py-2.5 px-3 text-right">Function Spec</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {rows.map((row) => {
              const isCurrent = row.m === currentMinterm;
              const aNot = row.a === 0 ? 1 : 0;
              const bNot = row.b === 0 ? 1 : 0;
              const cNot = row.c === 0 ? 1 : 0;
              const t1 = row.a & row.c;
              const t2 = bNot & row.c;
              const t3 = aNot & row.b & cNot;
              const outF = t1 | t2 | t3;

              return (
                <tr
                  key={row.m}
                  onClick={() => handleRowClick(row.a, row.b, row.c)}
                  className={`cursor-pointer transition-all duration-150 group ${
                    isCurrent
                      ? 'bg-cyan-500/15 border-l-4 border-l-cyan-400 font-bold text-white shadow-inner'
                      : 'hover:bg-slate-900/80 text-slate-300'
                  }`}
                >
                  <td className="py-2 px-3 flex items-center gap-2">
                    {isCurrent ? (
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-slate-700 group-hover:bg-cyan-500/50" />
                    )}
                    <span className={isCurrent ? 'text-cyan-300 font-extrabold' : 'text-slate-400'}>
                      m{row.m} ({row.bin})
                    </span>
                  </td>
                  <td className={`py-2 px-3 text-center font-bold ${row.a ? 'text-cyan-400' : 'text-slate-500'}`}>
                    {row.a}
                  </td>
                  <td className={`py-2 px-3 text-center font-bold ${row.b ? 'text-indigo-400' : 'text-slate-500'}`}>
                    {row.b}
                  </td>
                  <td className={`py-2 px-3 text-center font-bold ${row.c ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {row.c}
                  </td>
                  <td className="py-2 px-3 text-slate-300">
                    <code className="text-[11px] px-1.5 py-0.5 rounded bg-black/40 border border-slate-800">
                      {row.term}
                    </code>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span className={t1 ? 'text-cyan-400 font-bold' : 'text-slate-700'}>{t1}</span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span className={t2 ? 'text-emerald-400 font-bold' : 'text-slate-700'}>{t2}</span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span className={t3 ? 'text-amber-400 font-bold' : 'text-slate-700'}>{t3}</span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-extrabold ${
                        outF === 1
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                          : 'bg-slate-800/80 text-slate-500 border border-slate-700'
                      }`}
                    >
                      {outF}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right">
                    {row.inSpec ? (
                      <span className="inline-flex items-center gap-1 text-[10px] text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                        <CheckCircle2 className="w-3 h-3 text-cyan-400" />
                        <span>Minterm &isin; F</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] text-slate-600 bg-slate-900 px-2 py-0.5 rounded">
                        <XCircle className="w-3 h-3 text-slate-600" />
                        <span>Maxterm &isin; F&apos;</span>
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Quick Test Vectors & Duality Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-[11px]">Inject ON Minterms:</span>
          {[1, 2, 5, 7].map((mIdx) => {
            const r = rows[mIdx];
            return (
              <button
                key={mIdx}
                type="button"
                onClick={() => handleRowClick(r.a, r.b, r.c)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all flex items-center gap-1 ${
                  currentMinterm === mIdx
                    ? 'bg-cyan-500 text-white border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.4)]'
                    : 'bg-slate-900 text-cyan-400 border-slate-800 hover:border-cyan-500/50 hover:bg-slate-800'
                }`}
              >
                <span>m{mIdx}</span>
                <ArrowRight className="w-2.5 h-2.5" />
              </button>
            );
          })}
        </div>

        <div className="text-[11px] text-slate-400 flex items-center gap-3">
          <span>
            Canonical SOP: <strong className="text-cyan-400">&Sigma; m(1, 2, 5, 7)</strong>
          </span>
          <span>&bull;</span>
          <span>
            Canonical POS: <strong className="text-indigo-400">&prod; M(0, 3, 4, 6)</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
