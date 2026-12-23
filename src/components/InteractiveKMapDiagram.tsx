import React, { useState } from 'react';
import { soundFX } from '../utils/audioFX';
import { RotateCcw, HelpCircle, Layers, CheckCircle2, BookOpen } from 'lucide-react';

export const InteractiveKMapDiagram: React.FC = () => {
  // Mode: 3-Variable (A, B, C) or 4-Variable (A, B, C, D)
  const [mapMode, setMapMode] = useState<'3var' | '4var'>('3var');

  // 3-variable minterm states: 0, 1, or 'X' (Don't Care)
  const [minterms3, setMinterms3] = useState<{ [key: number]: number | 'X' }>({
    0: 0,
    1: 1, // m1 (001)
    2: 1, // m2 (010)
    3: 0,
    4: 0,
    5: 1, // m5 (101)
    6: 0,
    7: 1  // m7 (111)
  });

  // 4-variable minterm states: 16 cells (m0 to m15)
  // Default: Course BCD / 4-bit ALSU Carry & Don't Care condition
  const [minterms4, setMinterms4] = useState<{ [key: number]: number | 'X' }>({
    0: 0, 1: 1, 2: 0, 3: 1,
    4: 0, 5: 1, 6: 0, 7: 1,
    8: 0, 9: 1, 10: 'X', 11: 'X',
    12: 'X', 13: 'X', 14: 'X', 15: 'X'
  });

  const [activeGroup, setActiveGroup] = useState<string>('all');
  const [showInspector, setShowInspector] = useState<boolean>(true);

  // Cycle cell: 0 -> 1 -> X -> 0
  const cycleCell3 = (m: number) => {
    soundFX.playClick(750);
    setMinterms3((prev) => {
      const cur = prev[m];
      const next = cur === 0 ? 1 : cur === 1 ? 'X' : 0;
      return { ...prev, [m]: next };
    });
  };

  const cycleCell4 = (m: number) => {
    soundFX.playClick(750);
    setMinterms4((prev) => {
      const cur = prev[m];
      const next = cur === 0 ? 1 : cur === 1 ? 'X' : 0;
      return { ...prev, [m]: next };
    });
  };

  const reset3ToDefault = () => {
    soundFX.playClick(500);
    setMinterms3({
      0: 0, 1: 1, 2: 1, 3: 0,
      4: 0, 5: 1, 6: 0, 7: 1
    });
    setActiveGroup('all');
  };

  const reset4ToDefault = () => {
    soundFX.playClick(500);
    setMinterms4({
      0: 0, 1: 1, 2: 0, 3: 1,
      4: 0, 5: 1, 6: 0, 7: 1,
      8: 0, 9: 1, 10: 'X', 11: 'X',
      12: 'X', 13: 'X', 14: 'X', 15: 'X'
    });
    setActiveGroup('all');
  };

  // 3-variable grid cells layout (Rows: A=0,1; Cols: BC=00,01,11,10)
  const gridCells3 = [
    [
      { m: 0, bin: '000', col: '00', term: "A'B'C'" },
      { m: 1, bin: '001', col: '01', term: "A'B'C" },
      { m: 3, bin: '011', col: '11', term: "A'BC" },
      { m: 2, bin: '010', col: '10', term: "A'BC'" }
    ],
    [
      { m: 4, bin: '100', col: '00', term: "AB'C'" },
      { m: 5, bin: '101', col: '01', term: "AB'C" },
      { m: 7, bin: '111', col: '11', term: "ABC" },
      { m: 6, bin: '110', col: '10', term: "ABC'" }
    ]
  ];

  // 4-variable grid cells layout (Rows: AB=00,01,11,10; Cols: CD=00,01,11,10)
  const gridCells4 = [
    // Row 00 (A'B')
    [
      { m: 0, bin: '0000', term: "A'B'C'D'" },
      { m: 1, bin: '0001', term: "A'B'C'D" },
      { m: 3, bin: '0011', term: "A'B'CD" },
      { m: 2, bin: '0010', term: "A'B'CD'" }
    ],
    // Row 01 (A'B)
    [
      { m: 4, bin: '0100', term: "A'BC'D'" },
      { m: 5, bin: '0101', term: "A'BC'D" },
      { m: 7, bin: '0111', term: "A'BCD" },
      { m: 6, bin: '0110', term: "A'BCD'" }
    ],
    // Row 11 (AB)
    [
      { m: 12, bin: '1100', term: "ABC'D'" },
      { m: 13, bin: '1101', term: "ABC'D" },
      { m: 15, bin: '1111', term: "ABCD" },
      { m: 14, bin: '1110', term: "ABCD'" }
    ],
    // Row 10 (AB')
    [
      { m: 8, bin: '1000', term: "AB'C'D'" },
      { m: 9, bin: '1001', term: "AB'C'D" },
      { m: 11, bin: '1011', term: "AB'CD" },
      { m: 10, bin: '1010', term: "AB'CD'" }
    ]
  ];

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-5">
      {/* Top Banner & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-sm sm:text-base text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Karnaugh Map Minimization Engine</span>
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              {mapMode === '3var' ? '3-VARIABLE (2×4)' : '4-VARIABLE (4×4)'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Click cells to cycle <code className="text-slate-200">0 &rarr; 1 &rarr; X</code> (Don&apos;t Care) &bull; Gray Code adjacency groupings.
          </p>
        </div>

        {/* Mode Selector & Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* 3-Var vs 4-Var Switcher */}
          <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-mono">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick(800);
                setMapMode('3var');
                setActiveGroup('all');
              }}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                mapMode === '3var'
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              3-Variable (A,B,C)
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick(800);
                setMapMode('4var');
                setActiveGroup('all');
              }}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                mapMode === '4var'
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              4-Variable (A,B,C,D)
            </button>
          </div>

          <button
            type="button"
            onClick={mapMode === '3var' ? reset3ToDefault : reset4ToDefault}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white border border-slate-700 transition-colors"
            title="Reset K-Map to Specification Preset"
            aria-label="Reset K-Map to specification preset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Group Focus Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-slate-400 text-[11px]">Highlight Group:</span>
          {mapMode === '3var' ? (
            <>
              {[
                { id: 'all', label: 'All Loops' },
                { id: 'g1', label: "G1: B'C (m1,m5)", color: 'border-cyan-500/40 text-cyan-300' },
                { id: 'g2', label: "G2: AC (m5,m7)", color: 'border-emerald-500/40 text-emerald-300' },
                { id: 'g3', label: "G3: A'BC' (m2)", color: 'border-amber-500/40 text-amber-300' }
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    soundFX.playClick(900);
                    setActiveGroup(btn.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg border transition-all text-[11px] ${
                    activeGroup === btn.id
                      ? 'bg-cyan-500 text-white font-bold shadow-md shadow-cyan-500/30 border-cyan-400'
                      : `bg-slate-900/90 text-slate-400 hover:text-white hover:bg-slate-800 ${btn.color || 'border-slate-800'}`
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </>
          ) : (
            <>
              {[
                { id: 'all', label: 'All Loops' },
                { id: 'g4_1', label: "Col 2 Quad: D (m1,3,5,7,9,11,13,15)", color: 'border-cyan-500/40 text-cyan-300' },
                { id: 'g4_2', label: "Don't Care Octet: A (m8..m15)", color: 'border-purple-500/40 text-purple-300' }
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    soundFX.playClick(900);
                    setActiveGroup(btn.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg border transition-all text-[11px] ${
                    activeGroup === btn.id
                      ? 'bg-cyan-500 text-white font-bold shadow-md shadow-cyan-500/30 border-cyan-400'
                      : `bg-slate-900/90 text-slate-400 hover:text-white hover:bg-slate-800 ${btn.color || 'border-slate-800'}`
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowInspector(!showInspector)}
          className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1"
        >
          <BookOpen className="w-3 h-3" />
          <span>{showInspector ? 'Hide Proof Inspector' : 'Show Proof Inspector'}</span>
        </button>
      </div>

      {/* Main Grid & Vector Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* SVG Interactive K-Map Matrix */}
        <div className="lg:col-span-7 flex justify-center">
          {mapMode === '3var' ? (
            /* ─────────────────────────────────────────────────────────────
               3-VARIABLE K-MAP SVG (2x4)
            ───────────────────────────────────────────────────────────── */
            <svg viewBox="0 0 460 270" className="w-full max-w-md select-none overflow-visible">
              <defs>
                <filter id="cyanGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                <filter id="emeraldGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                <filter id="amberGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Corner diagonal header */}
              <line x1="30" y1="20" x2="80" y2="70" stroke="#475569" strokeWidth="1.5" />
              <text x="35" y="60" fill="#38bdf8" fontSize="11" fontWeight="bold" fontFamily="monospace">A</text>
              <text x="65" y="35" fill="#38bdf8" fontSize="11" fontWeight="bold" fontFamily="monospace">BC</text>

              {/* Column Headers (BC Gray Code: 00, 01, 11, 10) */}
              {['00 (B\'C\')', '01 (B\'C)', '11 (BC)', '10 (BC\')'].map((h, i) => (
                <text
                  key={i}
                  x={125 + i * 80}
                  y="45"
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {h}
                </text>
              ))}

              {/* Row Headers (A: 0, 1) */}
              {['0 (A\')', '1 (A)'].map((r, j) => (
                <text
                  key={j}
                  x="50"
                  y={115 + j * 75}
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {r}
                </text>
              ))}

              {/* Grid Cells */}
              {gridCells3.map((row, rIdx) =>
                row.map((cell, cIdx) => {
                  const x = 85 + cIdx * 80;
                  const y = 70 + rIdx * 75;
                  const val = minterms3[cell.m];
                  const isOne = val === 1;
                  const isX = val === 'X';

                  return (
                    <g
                      key={cell.m}
                      className="cursor-pointer group"
                      onClick={() => cycleCell3(cell.m)}
                    >
                      {/* Cell Box */}
                      <rect
                        x={x}
                        y={y}
                        width="80"
                        height="75"
                        fill={isOne ? '#0c2847' : isX ? '#2a1a45' : '#090e17'}
                        stroke={isOne ? '#0284c7' : isX ? '#9333ea' : '#1e293b'}
                        strokeWidth="1.5"
                        className="transition-colors duration-200 group-hover:stroke-cyan-400"
                      />

                      {/* Minterm Index Label */}
                      <text
                        x={x + 72}
                        y={y + 16}
                        fill="#64748b"
                        fontSize="9"
                        fontFamily="monospace"
                        textAnchor="end"
                      >
                        m{cell.m}
                      </text>

                      {/* Binary Address */}
                      <text
                        x={x + 10}
                        y={y + 16}
                        fill="#475569"
                        fontSize="8"
                        fontFamily="monospace"
                      >
                        {cell.bin}
                      </text>

                      {/* Cell Value (0, 1, or X) */}
                      <text
                        x={x + 40}
                        y={y + 52}
                        fill={isOne ? '#22d3ee' : isX ? '#c084fc' : '#475569'}
                        fontSize="24"
                        fontWeight="bold"
                        fontFamily="monospace"
                        textAnchor="middle"
                        className="transition-all"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })
              )}

              {/* Glowing Loop 1: Vertical pair m1 + m5 (Col 1: x=165, y=70 to y=220) */}
              {(activeGroup === 'all' || activeGroup === 'g1') &&
                (minterms3[1] === 1 || minterms3[1] === 'X') &&
                (minterms3[5] === 1 || minterms3[5] === 'X') && (
                  <rect
                    x="170"
                    y="75"
                    width="70"
                    height="140"
                    rx="14"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                    className="animate-circuit-dash"
                    filter="url(#cyanGlow)"
                  />
                )}

              {/* Glowing Loop 2: Horizontal pair m5 + m7 (Row 1: x=165 to x=325, y=145) */}
              {(activeGroup === 'all' || activeGroup === 'g2') &&
                (minterms3[5] === 1 || minterms3[5] === 'X') &&
                (minterms3[7] === 1 || minterms3[7] === 'X') && (
                  <rect
                    x="172"
                    y="152"
                    width="146"
                    height="62"
                    rx="14"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                    className="animate-circuit-dash"
                    filter="url(#emeraldGlow)"
                  />
                )}

              {/* Glowing Loop 3: Isolated m2 (Row 0, Col 3: x=325, y=70) */}
              {(activeGroup === 'all' || activeGroup === 'g3') &&
                (minterms3[2] === 1 || minterms3[2] === 'X') && (
                  <rect
                    x="330"
                    y="76"
                    width="68"
                    height="62"
                    rx="12"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                    strokeDasharray="4 3"
                    className="animate-circuit-dash"
                    filter="url(#amberGlow)"
                  />
                )}
            </svg>
          ) : (
            /* ─────────────────────────────────────────────────────────────
               4-VARIABLE K-MAP SVG (4x4)
            ───────────────────────────────────────────────────────────── */
            <svg viewBox="0 0 460 380" className="w-full max-w-md select-none overflow-visible">
              <defs>
                <filter id="glow4Cyan" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                <filter id="glow4Purple" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Corner diagonal header */}
              <line x1="25" y1="15" x2="75" y2="65" stroke="#475569" strokeWidth="1.5" />
              <text x="30" y="55" fill="#38bdf8" fontSize="10" fontWeight="bold" fontFamily="monospace">AB</text>
              <text x="60" y="32" fill="#38bdf8" fontSize="10" fontWeight="bold" fontFamily="monospace">CD</text>

              {/* Column Headers (CD Gray Code: 00, 01, 11, 10) */}
              {['00', '01', '11', '10'].map((h, i) => (
                <text
                  key={i}
                  x={115 + i * 80}
                  y="45"
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {h}
                </text>
              ))}

              {/* Row Headers (AB Gray Code: 00, 01, 11, 10) */}
              {['00', '01', '11', '10'].map((r, j) => (
                <text
                  key={j}
                  x="50"
                  y={105 + j * 72}
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {r}
                </text>
              ))}

              {/* Grid Cells 4x4 */}
              {gridCells4.map((row, rIdx) =>
                row.map((cell, cIdx) => {
                  const x = 75 + cIdx * 80;
                  const y = 65 + rIdx * 72;
                  const val = minterms4[cell.m];
                  const isOne = val === 1;
                  const isX = val === 'X';

                  return (
                    <g
                      key={cell.m}
                      className="cursor-pointer group"
                      onClick={() => cycleCell4(cell.m)}
                    >
                      <rect
                        x={x}
                        y={y}
                        width="80"
                        height="72"
                        fill={isOne ? '#0c2847' : isX ? '#2a1a45' : '#090e17'}
                        stroke={isOne ? '#0284c7' : isX ? '#9333ea' : '#1e293b'}
                        strokeWidth="1.5"
                        className="transition-colors duration-200 group-hover:stroke-cyan-400"
                      />

                      <text
                        x={x + 72}
                        y={y + 14}
                        fill="#64748b"
                        fontSize="8"
                        fontFamily="monospace"
                        textAnchor="end"
                      >
                        m{cell.m}
                      </text>

                      <text
                        x={x + 8}
                        y={y + 14}
                        fill="#475569"
                        fontSize="7"
                        fontFamily="monospace"
                      >
                        {cell.bin}
                      </text>

                      <text
                        x={x + 40}
                        y={y + 48}
                        fill={isOne ? '#22d3ee' : isX ? '#c084fc' : '#475569'}
                        fontSize="20"
                        fontWeight="bold"
                        fontFamily="monospace"
                        textAnchor="middle"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })
              )}

              {/* 4-Var Group 1: Vertical Column 2 Quad (CD=01 covers m1, m5, m13, m9) */}
              {(activeGroup === 'all' || activeGroup === 'g4_1') && (
                <rect
                  x="160"
                  y="70"
                  width="70"
                  height="278"
                  rx="14"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                  className="animate-circuit-dash"
                  filter="url(#glow4Cyan)"
                />
              )}

              {/* 4-Var Group 2: Don't Care Row 2 & 3 Octet (AB=11,10 covers m12..m15 and m8..m11) */}
              {(activeGroup === 'all' || activeGroup === 'g4_2') && (
                <rect
                  x="80"
                  y="214"
                  width="310"
                  height="138"
                  rx="16"
                  fill="none"
                  stroke="#a855f7"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                  className="animate-circuit-dash"
                  filter="url(#glow4Purple)"
                />
              )}
            </svg>
          )}
        </div>

        {/* Dynamic Expression & Algebraic Simplification Inspector */}
        <div className="lg:col-span-5 space-y-3 font-mono text-xs">
          {mapMode === '3var' ? (
            <>
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-cyan-400 font-bold block text-sm">Minimal SOP Expression:</span>
                  <span className="text-[10px] text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
                    COURSE 25ESCS04 SPEC
                  </span>
                </div>

                <div className="text-sm sm:text-base font-extrabold text-white p-2.5 rounded-lg bg-black/60 border border-cyan-500/40 tracking-wider">
                  F(A,B,C) ={' '}
                  <span className="text-cyan-400">B&apos;C</span> +{' '}
                  <span className="text-emerald-400">AC</span> +{' '}
                  <span className="text-amber-400">A&apos;BC&apos;</span>
                </div>
                <div className="text-slate-400 text-[11px] pt-1">
                  Factored Form: <strong className="text-slate-200">F = C(A + B&apos;) + A&apos;BC&apos;</strong>
                </div>
              </div>

              {showInspector && (
                <div className="space-y-2">
                  {/* Group 1 Algebraic Elimination */}
                  <div
                    onClick={() => setActiveGroup('g1')}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      activeGroup === 'g1' || activeGroup === 'all'
                        ? 'bg-cyan-500/10 border-cyan-500/40 shadow-sm'
                        : 'bg-slate-900/60 border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-cyan-300 mb-1">
                      <span>&bull; Group 1: Vertical Pair (m1 + m5)</span>
                      <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400">Term: B&apos;C</span>
                    </div>
                    <div className="text-[11px] text-slate-300 space-y-1">
                      <p>
                        Minterms: <code className="text-cyan-200">m1 (001: A&apos;B&apos;C) + m5 (101: AB&apos;C)</code>
                      </p>
                      <p className="text-slate-400">
                        Algebraic Factor: <strong className="text-cyan-300">(A&apos; + A)B&apos;C = (1)B&apos;C = B&apos;C</strong>
                      </p>
                      <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>Variable A toggles (0 &rarr; 1) &rArr; A eliminated!</span>
                      </p>
                    </div>
                  </div>

                  {/* Group 2 Algebraic Elimination */}
                  <div
                    onClick={() => setActiveGroup('g2')}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      activeGroup === 'g2' || activeGroup === 'all'
                        ? 'bg-emerald-500/10 border-emerald-500/40 shadow-sm'
                        : 'bg-slate-900/60 border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-emerald-300 mb-1">
                      <span>&bull; Group 2: Horizontal Pair (m5 + m7)</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">Term: AC</span>
                    </div>
                    <div className="text-[11px] text-slate-300 space-y-1">
                      <p>
                        Minterms: <code className="text-emerald-200">m5 (101: AB&apos;C) + m7 (111: ABC)</code>
                      </p>
                      <p className="text-slate-400">
                        Algebraic Factor: <strong className="text-emerald-300">AC(B&apos; + B) = AC(1) = AC</strong>
                      </p>
                      <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>Variable B toggles (0 &rarr; 1) &rArr; B eliminated!</span>
                      </p>
                    </div>
                  </div>

                  {/* Group 3 Isolated Minterm */}
                  <div
                    onClick={() => setActiveGroup('g3')}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      activeGroup === 'g3' || activeGroup === 'all'
                        ? 'bg-amber-500/10 border-amber-500/40 shadow-sm'
                        : 'bg-slate-900/60 border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-amber-300 mb-1">
                      <span>&bull; Group 3: Isolated Cell (m2)</span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400">Term: A&apos;BC&apos;</span>
                    </div>
                    <div className="text-[11px] text-slate-300 space-y-1">
                      <p>
                        Minterm: <code className="text-amber-200">m2 (010: A&apos;BC&apos;)</code>
                      </p>
                      <p className="text-slate-400">
                        Hamming Distance to all adjacent active 1-cells is &gt; 1; cannot be paired.
                      </p>
                      <p className="text-[10px] text-amber-300">
                        Retains full 3 literals in minimal SOP.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* 4-Var Dynamic Inspector */
            <>
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-cyan-400 font-bold block text-sm">4-Variable SOP with Don&apos;t Cares:</span>
                  <span className="text-[10px] text-purple-400 px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/30">
                    BCD / ALSU CARRY
                  </span>
                </div>

                <div className="text-sm sm:text-base font-extrabold text-white p-2.5 rounded-lg bg-black/60 border border-purple-500/40 tracking-wider">
                  F(A,B,C,D) = <span className="text-cyan-400">C&apos;D</span> + <span className="text-purple-400">A</span>
                </div>
                <div className="text-slate-400 text-[11px] pt-1">
                  Minterms: &Sigma; m(1, 3, 5, 7, 9) + Don&apos;t Cares d(10, 11, 12, 13, 14, 15)
                </div>
              </div>

              {showInspector && (
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/40 space-y-1">
                    <div className="flex items-center justify-between font-bold text-cyan-300">
                      <span>&bull; Column 2 Quad (m1, m5, m13, m9)</span>
                      <span className="text-cyan-400">Term: C&apos;D</span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      CD = 01 is constant (C=0, D=1). Rows AB cycle through 00, 01, 11, 10.
                    </p>
                    <p className="text-[10px] text-emerald-400">
                      Eliminates both A and B! 4 literals reduced to 2.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/40 space-y-1">
                    <div className="flex items-center justify-between font-bold text-purple-300">
                      <span>&bull; Don&apos;t Care Octet (m8..m15)</span>
                      <span className="text-purple-400">Term: A</span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Grouping 8 cells where A=1 (including invalid BCD codes 10..15).
                    </p>
                    <p className="text-[10px] text-emerald-400">
                      Eliminates B, C, and D! 4 literals reduced to single literal A.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Quick Info Badge */}
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200">Adjacency Rule:</strong> Gray code numbering ensures that adjacent cells differ by exactly 1 bit (Hamming distance = 1), enabling the Boolean identity <code className="text-cyan-400">X + X&apos; = 1</code>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveKMapDiagram;
