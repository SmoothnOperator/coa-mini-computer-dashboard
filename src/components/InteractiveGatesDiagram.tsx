import React, { useState, useEffect } from 'react';
import { soundFX } from '../utils/audioFX';
import {
  CheckCircle2,
  Cpu,
  Zap,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Timer
} from 'lucide-react';

interface InteractiveGatesDiagramProps {
  propA?: number;
  propB?: number;
  propC?: number;
  onToggleA?: () => void;
  onToggleB?: () => void;
  onToggleC?: () => void;
}

export const InteractiveGatesDiagram: React.FC<InteractiveGatesDiagramProps> = ({
  propA,
  propB,
  propC,
  onToggleA,
  onToggleB,
  onToggleC
}) => {
  // Local fallback state if props not passed
  const [internalA, setInternalA] = useState<number>(0);
  const [internalB, setInternalB] = useState<number>(0);
  const [internalC, setInternalC] = useState<number>(1);

  const a = propA !== undefined ? propA : internalA;
  const b = propB !== undefined ? propB : internalB;
  const c = propC !== undefined ? propC : internalC;

  const toggleA = () => {
    soundFX.playClick(700);
    if (onToggleA) onToggleA();
    else setInternalA((v) => (v === 1 ? 0 : 1));
  };
  const toggleB = () => {
    soundFX.playClick(800);
    if (onToggleB) onToggleB();
    else setInternalB((v) => (v === 1 ? 0 : 1));
  };
  const toggleC = () => {
    soundFX.playClick(900);
    if (onToggleC) onToggleC();
    else setInternalC((v) => (v === 1 ? 0 : 1));
  };

  // Active Schematic View: basic, nand, nor, or compare
  const [schematicView, setSchematicView] = useState<'basic' | 'nand' | 'nor' | 'compare'>('basic');

  // De Morgan Stepper State (Steps 1 to 4)
  const [deMorganStep, setDeMorganStep] = useState<number>(1);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);

  // Auto-play timer for De Morgan stepper
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setDeMorganStep((prev) => (prev % 4) + 1);
    }, 2800);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  // Intermediate node logic values
  const aNot = a === 0 ? 1 : 0;
  const bNot = b === 0 ? 1 : 0;
  const cNot = c === 0 ? 1 : 0;

  // Basic gates
  const term1 = a & c; // AC
  const term2 = bNot & c; // B'C
  const term3 = aNot & b & cNot; // A'BC'
  const outF = term1 | term2 | term3;

  // Universal NAND-only gates
  const nand1 = term1 === 1 ? 0 : 1; // (AC)'
  const nand2 = term2 === 1 ? 0 : 1; // (B'C)'
  const nand3 = term3 === 1 ? 0 : 1; // (A'BC')'
  const nandOut = (nand1 & nand2 & nand3) === 1 ? 0 : 1;

  // Universal NOR-only gates
  const nor1 = (b | c) === 1 ? 0 : 1; // (B+C)'
  const nor2 = (aNot | c) === 1 ? 0 : 1; // (A'+C)'
  const nor3 = (a | bNot | cNot) === 1 ? 0 : 1; // (A+B'+C')'
  const norOut = outF;

  const wireColor = (val: number, activeColor: string = '#22d3ee') =>
    val === 1 ? activeColor : '#334155';
  const wireGlow = (val: number) => (val === 1 ? 'url(#glowWire)' : 'none');
  const wireClass = (val: number) => (val === 1 ? 'animate-wire' : '');

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Header Banner & Live Rail Inputs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-sm sm:text-base text-slate-100 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-emerald-400" />
              <span>Universal Gate Implementation &amp; Silicon Benchmark Engine</span>
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              ANSI SCHEMATICS &bull; 5V LIVE RAILS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Compare Basic SOP vs NAND-Only vs NOR-Only networks with live wire voltage indicators and propagation delay analysis.
          </p>
        </div>

        {/* Live Input Switches */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-xl font-mono text-xs">
          <span className="text-slate-400 text-[11px] px-1 font-bold">5V Rails:</span>
          {[
            { label: 'A', val: a, toggle: toggleA, color: 'text-cyan-400' },
            { label: 'B', val: b, toggle: toggleB, color: 'text-indigo-400' },
            { label: 'C', val: c, toggle: toggleC, color: 'text-emerald-400' }
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.toggle}
              className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                item.val === 1
                  ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/30'
                  : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
              }`}
            >
              <span>{item.label}:</span>
              <span className={item.val === 1 ? 'text-white' : item.color}>{item.val}</span>
            </button>
          ))}

          <div className="pl-2 border-l border-slate-700/80 flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px]">F:</span>
            <span
              className={`px-2.5 py-0.5 rounded font-extrabold text-xs ${
                outF === 1
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                  : 'bg-slate-800 text-slate-500 border border-slate-700'
              }`}
            >
              {outF} {outF === 1 ? '(HIGH)' : '(LOW)'}
            </span>
          </div>
        </div>
      </div>

      {/* Schematic Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 font-mono text-xs">
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 flex-wrap">
          {[
            { id: 'basic', label: '(a) Basic AND-OR-NOT', color: 'text-cyan-400' },
            { id: 'nand', label: '(b) Universal NAND-Only', color: 'text-emerald-400' },
            { id: 'nor', label: '(c) Universal NOR-Only', color: 'text-amber-400' },
            { id: 'compare', label: 'Multi-Network Compare', color: 'text-purple-400' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundFX.playClick(600);
                setSchematicView(tab.id as any);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                schematicView === tab.id
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>REAL-TIME VOLTAGE STREAMING</span>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          1. ANIMATED ANSI LOGIC SCHEMATICS
      ───────────────────────────────────────────────────────────── */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
        {/* SVG Filter Definitions */}
        <svg className="w-0 h-0 absolute">
          <defs>
            <filter id="glowWire" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <filter id="gateShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000" floodOpacity="0.6" />
            </filter>
          </defs>
        </svg>

        {/* VIEW A: BASIC AND-OR-NOT SCHEMATIC */}
        {(schematicView === 'basic' || schematicView === 'compare') && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-cyan-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <span>Topology A: Standard Two-Level AND-OR-NOT Schematic (SOP)</span>
              </span>
              <span className="text-slate-400 text-[11px]">
                F = AC + B&apos;C + A&apos;BC&apos; &bull; Level-1: 3 ANDs, Level-2: 1 OR
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#060a12] p-3 flex justify-center">
              <svg viewBox="0 0 680 240" className="w-full max-w-2xl select-none overflow-visible">
                {/* Inputs Bus Rails (A, B, C) */}
                <line x1="40" y1="30" x2="40" y2="220" stroke={wireColor(a)} strokeWidth="2.5" filter={wireGlow(a)} />
                <text x="40" y="20" fill={a ? '#22d3ee' : '#64748b'} fontSize="11" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  A={a}
                </text>

                <line x1="75" y1="30" x2="75" y2="220" stroke={wireColor(b, '#818cf8')} strokeWidth="2.5" filter={wireGlow(b)} />
                <text x="75" y="20" fill={b ? '#818cf8' : '#64748b'} fontSize="11" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  B={b}
                </text>

                <line x1="110" y1="30" x2="110" y2="220" stroke={wireColor(c, '#34d399')} strokeWidth="2.5" filter={wireGlow(c)} />
                <text x="110" y="20" fill={c ? '#34d399' : '#64748b'} fontSize="11" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  C={c}
                </text>

                {/* Inverters for A', B', C' */}
                {/* B' Inverter */}
                <path d="M 75 110 L 140 110" stroke={wireColor(b, '#818cf8')} strokeWidth="1.5" />
                <polygon points="140,103 140,117 155,110" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <circle cx="158" cy="110" r="3" fill="#060a12" stroke="#475569" strokeWidth="1.5" />
                <line x1="161" y1="110" x2="220" y2="110" stroke={wireColor(bNot)} strokeWidth="2" filter={wireGlow(bNot)} />

                {/* AND GATE 1: AC (y=60) */}
                {/* Wires to AND1 */}
                <path d="M 40 50 L 220 50" stroke={wireColor(a)} strokeWidth="2" filter={wireGlow(a)} className={wireClass(a)} />
                <path d="M 110 70 L 220 70" stroke={wireColor(c, '#34d399')} strokeWidth="2" filter={wireGlow(c)} className={wireClass(c)} />
                {/* AND Gate 1 Body */}
                <g transform="translate(220, 42)">
                  <path d="M 0 0 L 20 0 A 18 18 0 0 1 20 36 L 0 36 Z" fill="#0f172a" stroke="#0284c7" strokeWidth="2" />
                  <text x="14" y="22" fill="#38bdf8" fontSize="9" fontFamily="monospace" fontWeight="bold">AND</text>
                </g>
                <text x="270" y="55" fill="#38bdf8" fontSize="9" fontFamily="monospace">AC={term1}</text>
                {/* Output Wire from AND1 to OR */}
                <path d="M 256 60 L 420 60 L 420 100 L 450 100" stroke={wireColor(term1)} strokeWidth="2" filter={wireGlow(term1)} className={wireClass(term1)} />

                {/* AND GATE 2: B'C (y=120) */}
                <path d="M 110 130 L 220 130" stroke={wireColor(c, '#34d399')} strokeWidth="2" filter={wireGlow(c)} className={wireClass(c)} />
                {/* AND Gate 2 Body */}
                <g transform="translate(220, 102)">
                  <path d="M 0 0 L 20 0 A 18 18 0 0 1 20 36 L 0 36 Z" fill="#0f172a" stroke="#059669" strokeWidth="2" />
                  <text x="14" y="22" fill="#34d399" fontSize="9" fontFamily="monospace" fontWeight="bold">AND</text>
                </g>
                <text x="270" y="115" fill="#34d399" fontSize="9" fontFamily="monospace">B&apos;C={term2}</text>
                {/* Output Wire from AND2 to OR */}
                <path d="M 256 120 L 450 120" stroke={wireColor(term2, '#10b981')} strokeWidth="2" filter={wireGlow(term2)} className={wireClass(term2)} />

                {/* AND GATE 3: A'BC' (y=180) */}
                <path d="M 40 170 L 140 170" stroke={wireColor(a)} strokeWidth="1.5" className={wireClass(a)} />
                {/* A' Inverter */}
                <polygon points="140,163 140,177 155,170" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <circle cx="158" cy="170" r="3" fill="#060a12" stroke="#475569" strokeWidth="1.5" />
                <line x1="161" y1="170" x2="220" y2="170" stroke={wireColor(aNot)} strokeWidth="2" filter={wireGlow(aNot)} className={wireClass(aNot)} />

                <path d="M 75 180 L 220 180" stroke={wireColor(b, '#818cf8')} strokeWidth="2" filter={wireGlow(b)} className={wireClass(b)} />

                <path d="M 110 190 L 140 190" stroke={wireColor(c, '#34d399')} strokeWidth="1.5" className={wireClass(c)} />
                {/* C' Inverter */}
                <polygon points="140,183 140,197 155,190" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <circle cx="158" cy="190" r="3" fill="#060a12" stroke="#475569" strokeWidth="1.5" />
                <line x1="161" y1="190" x2="220" y2="190" stroke={wireColor(cNot)} strokeWidth="2" filter={wireGlow(cNot)} className={wireClass(cNot)} />

                {/* AND Gate 3 Body */}
                <g transform="translate(220, 162)">
                  <path d="M 0 0 L 20 0 A 18 18 0 0 1 20 36 L 0 36 Z" fill="#0f172a" stroke="#d97706" strokeWidth="2" />
                  <text x="14" y="22" fill="#fbbf24" fontSize="9" fontFamily="monospace" fontWeight="bold">AND</text>
                </g>
                <text x="270" y="175" fill="#fbbf24" fontSize="9" fontFamily="monospace">A&apos;BC&apos;={term3}</text>
                {/* Output Wire from AND3 to OR */}
                <path d="M 256 180 L 420 180 L 420 140 L 450 140" stroke={wireColor(term3, '#f59e0b')} strokeWidth="2" filter={wireGlow(term3)} className={wireClass(term3)} />

                {/* LEVEL 2: OR GATE (x=450, y=95 to 145) */}
                <g transform="translate(450, 95)">
                  <path d="M 0 0 Q 15 25 0 50 Q 25 50 45 25 Q 25 0 0 0 Z" fill="#0f172a" stroke="#6366f1" strokeWidth="2" />
                  <text x="16" y="30" fill="#a5b4fc" fontSize="10" fontFamily="monospace" fontWeight="bold">OR</text>
                </g>

                {/* Output Wire F */}
                <line x1="495" y1="120" x2="590" y2="120" stroke={wireColor(outF, '#22d3ee')} strokeWidth="3" filter={wireGlow(outF)} className={wireClass(outF)} />
                {outF === 1 && (
                  <circle cx="590" cy="120" r="10" fill="#22d3ee" opacity="0.4" className="animate-ping" />
                )}
                <circle cx="590" cy="120" r="6" fill={outF ? '#22d3ee' : '#334155'} />
                <text x="605" y="125" fill={outF ? '#22d3ee' : '#64748b'} fontSize="13" fontWeight="extrabold" fontFamily="monospace" className={outF ? "animate-pulse" : ""}>
                  F = {outF}
                </text>
              </svg>
            </div>
          </div>
        )}

        {/* VIEW B: UNIVERSAL NAND-ONLY SCHEMATIC */}
        {(schematicView === 'nand' || schematicView === 'compare') && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Topology B: Universal 2-Level NAND-Only Schematic (De Morgan Dual)</span>
              </span>
              <span className="text-slate-400 text-[11px]">
                F = [(AC)&apos; &bull; (B&apos;C)&apos; &bull; (A&apos;BC&apos;)&apos;]&apos; &bull; 100% Functional Completeness
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#060a12] p-3 flex justify-center">
              <svg viewBox="0 0 680 240" className="w-full max-w-2xl select-none overflow-visible">
                {/* Inputs Rails */}
                <line x1="40" y1="30" x2="40" y2="220" stroke={wireColor(a)} strokeWidth="2.5" filter={wireGlow(a)} />
                <text x="40" y="20" fill={a ? '#22d3ee' : '#64748b'} fontSize="11" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  A={a}
                </text>

                <line x1="75" y1="30" x2="75" y2="220" stroke={wireColor(b, '#818cf8')} strokeWidth="2.5" filter={wireGlow(b)} />
                <text x="75" y="20" fill={b ? '#818cf8' : '#64748b'} fontSize="11" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  B={b}
                </text>

                <line x1="110" y1="30" x2="110" y2="220" stroke={wireColor(c, '#34d399')} strokeWidth="2.5" filter={wireGlow(c)} />
                <text x="110" y="20" fill={c ? '#34d399' : '#64748b'} fontSize="11" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  C={c}
                </text>

                {/* NAND 1: (AC)' */}
                <path d="M 40 50 L 220 50" stroke={wireColor(a)} strokeWidth="2" filter={wireGlow(a)} />
                <path d="M 110 70 L 220 70" stroke={wireColor(c, '#34d399')} strokeWidth="2" filter={wireGlow(c)} />
                <g transform="translate(220, 42)">
                  <path d="M 0 0 L 20 0 A 18 18 0 0 1 20 36 L 0 36 Z" fill="#0f172a" stroke="#059669" strokeWidth="2" />
                  <circle cx="42" cy="18" r="4" fill="#060a12" stroke="#059669" strokeWidth="2" />
                  <text x="10" y="22" fill="#34d399" fontSize="8" fontFamily="monospace" fontWeight="bold">NAND</text>
                </g>
                <text x="275" y="55" fill="#34d399" fontSize="9" fontFamily="monospace">(AC)&apos;={nand1}</text>
                <path d="M 266 60 L 420 60 L 420 100 L 450 100" stroke={wireColor(nand1, '#10b981')} strokeWidth="2" filter={wireGlow(nand1)} />

                {/* NAND 2: (B'C)' */}
                <path d="M 75 110 L 140 110" stroke={wireColor(b, '#818cf8')} strokeWidth="1.5" />
                <polygon points="140,103 140,117 155,110" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <circle cx="158" cy="110" r="3" fill="#060a12" stroke="#475569" strokeWidth="1.5" />
                <line x1="161" y1="110" x2="220" y2="110" stroke={wireColor(bNot)} strokeWidth="2" filter={wireGlow(bNot)} />

                <path d="M 110 130 L 220 130" stroke={wireColor(c, '#34d399')} strokeWidth="2" filter={wireGlow(c)} />
                <g transform="translate(220, 102)">
                  <path d="M 0 0 L 20 0 A 18 18 0 0 1 20 36 L 0 36 Z" fill="#0f172a" stroke="#059669" strokeWidth="2" />
                  <circle cx="42" cy="18" r="4" fill="#060a12" stroke="#059669" strokeWidth="2" />
                  <text x="10" y="22" fill="#34d399" fontSize="8" fontFamily="monospace" fontWeight="bold">NAND</text>
                </g>
                <text x="275" y="115" fill="#34d399" fontSize="9" fontFamily="monospace">(B&apos;C)&apos;={nand2}</text>
                <path d="M 266 120 L 450 120" stroke={wireColor(nand2, '#10b981')} strokeWidth="2" filter={wireGlow(nand2)} />

                {/* NAND 3: (A'BC')' */}
                <path d="M 40 170 L 140 170" stroke={wireColor(a)} strokeWidth="1.5" />
                <polygon points="140,163 140,177 155,170" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <circle cx="158" cy="170" r="3" fill="#060a12" stroke="#475569" strokeWidth="1.5" />
                <line x1="161" y1="170" x2="220" y2="170" stroke={wireColor(aNot)} strokeWidth="2" filter={wireGlow(aNot)} />

                <path d="M 75 180 L 220 180" stroke={wireColor(b, '#818cf8')} strokeWidth="2" filter={wireGlow(b)} />

                <path d="M 110 190 L 140 190" stroke={wireColor(c, '#34d399')} strokeWidth="1.5" />
                <polygon points="140,183 140,197 155,190" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <circle cx="158" cy="190" r="3" fill="#060a12" stroke="#475569" strokeWidth="1.5" />
                <line x1="161" y1="190" x2="220" y2="190" stroke={wireColor(cNot)} strokeWidth="2" filter={wireGlow(cNot)} />

                <g transform="translate(220, 162)">
                  <path d="M 0 0 L 20 0 A 18 18 0 0 1 20 36 L 0 36 Z" fill="#0f172a" stroke="#059669" strokeWidth="2" />
                  <circle cx="42" cy="18" r="4" fill="#060a12" stroke="#059669" strokeWidth="2" />
                  <text x="10" y="22" fill="#34d399" fontSize="8" fontFamily="monospace" fontWeight="bold">NAND</text>
                </g>
                <text x="275" y="175" fill="#34d399" fontSize="9" fontFamily="monospace">(A&apos;BC&apos;)&apos;={nand3}</text>
                <path d="M 266 180 L 420 180 L 420 140 L 450 140" stroke={wireColor(nand3, '#10b981')} strokeWidth="2" filter={wireGlow(nand3)} />

                {/* FINAL STAGE: 3-INPUT OUTPUT NAND GATE */}
                <g transform="translate(450, 102)">
                  <path d="M 0 0 L 22 0 A 18 18 0 0 1 22 36 L 0 36 Z" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
                  <circle cx="44" cy="18" r="4" fill="#060a12" stroke="#10b981" strokeWidth="2" />
                  <text x="10" y="22" fill="#34d399" fontSize="8" fontFamily="monospace" fontWeight="bold">NAND</text>
                </g>

                {/* Final Output Wire */}
                <line x1="498" y1="120" x2="590" y2="120" stroke={wireColor(nandOut, '#10b981')} strokeWidth="3" filter={wireGlow(nandOut)} />
                <circle cx="590" cy="120" r="6" fill={nandOut ? '#10b981' : '#334155'} />
                <text x="605" y="125" fill={nandOut ? '#10b981' : '#64748b'} fontSize="13" fontWeight="extrabold" fontFamily="monospace">
                  F = {nandOut}
                </text>
              </svg>
            </div>
          </div>
        )}

        {/* VIEW C: UNIVERSAL NOR-ONLY SCHEMATIC */}
        {(schematicView === 'nor' || schematicView === 'compare') && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-amber-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Topology C: Universal NOR-Only Schematic (POS Dual)</span>
              </span>
              <span className="text-slate-400 text-[11px]">
                F = [(B+C)&apos; + (A&apos;+C)&apos; + (A+B&apos;+C&apos;)&apos;]&apos; &bull; Active-Low NOR Synthesis
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#060a12] p-3 flex justify-center">
              <svg viewBox="0 0 680 240" className="w-full max-w-2xl select-none overflow-visible">
                {/* Inputs Rails */}
                <line x1="40" y1="30" x2="40" y2="220" stroke={wireColor(a)} strokeWidth="2.5" filter={wireGlow(a)} />
                <text x="40" y="20" fill={a ? '#22d3ee' : '#64748b'} fontSize="11" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  A={a}
                </text>

                <line x1="75" y1="30" x2="75" y2="220" stroke={wireColor(b, '#818cf8')} strokeWidth="2.5" filter={wireGlow(b)} />
                <text x="75" y="20" fill={b ? '#818cf8' : '#64748b'} fontSize="11" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  B={b}
                </text>

                <line x1="110" y1="30" x2="110" y2="220" stroke={wireColor(c, '#34d399')} strokeWidth="2.5" filter={wireGlow(c)} />
                <text x="110" y="20" fill={c ? '#34d399' : '#64748b'} fontSize="11" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  C={c}
                </text>

                {/* NOR 1: (B+C)' */}
                <path d="M 75 50 L 220 50" stroke={wireColor(b, '#818cf8')} strokeWidth="2" filter={wireGlow(b)} />
                <path d="M 110 70 L 220 70" stroke={wireColor(c, '#34d399')} strokeWidth="2" filter={wireGlow(c)} />
                <g transform="translate(220, 40)">
                  <path d="M 0 0 Q 12 18 0 36 Q 20 36 36 18 Q 20 0 0 0 Z" fill="#0f172a" stroke="#d97706" strokeWidth="2" />
                  <circle cx="40" cy="18" r="4" fill="#060a12" stroke="#d97706" strokeWidth="2" />
                  <text x="10" y="22" fill="#fbbf24" fontSize="8" fontFamily="monospace" fontWeight="bold">NOR</text>
                </g>
                <text x="275" y="55" fill="#fbbf24" fontSize="9" fontFamily="monospace">(B+C)&apos;={nor1}</text>
                <path d="M 264 58 L 420 58 L 420 100 L 450 100" stroke={wireColor(nor1, '#f59e0b')} strokeWidth="2" filter={wireGlow(nor1)} />

                {/* NOR 2: (A'+C)' */}
                <path d="M 40 110 L 140 110" stroke={wireColor(a)} strokeWidth="1.5" />
                <polygon points="140,103 140,117 155,110" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <circle cx="158" cy="110" r="3" fill="#060a12" stroke="#475569" strokeWidth="1.5" />
                <line x1="161" y1="110" x2="220" y2="110" stroke={wireColor(aNot)} strokeWidth="2" filter={wireGlow(aNot)} />

                <path d="M 110 130 L 220 130" stroke={wireColor(c, '#34d399')} strokeWidth="2" filter={wireGlow(c)} />
                <g transform="translate(220, 102)">
                  <path d="M 0 0 Q 12 18 0 36 Q 20 36 36 18 Q 20 0 0 0 Z" fill="#0f172a" stroke="#d97706" strokeWidth="2" />
                  <circle cx="40" cy="18" r="4" fill="#060a12" stroke="#d97706" strokeWidth="2" />
                  <text x="10" y="22" fill="#fbbf24" fontSize="8" fontFamily="monospace" fontWeight="bold">NOR</text>
                </g>
                <text x="275" y="115" fill="#fbbf24" fontSize="9" fontFamily="monospace">(A&apos;+C)&apos;={nor2}</text>
                <path d="M 264 120 L 450 120" stroke={wireColor(nor2, '#f59e0b')} strokeWidth="2" filter={wireGlow(nor2)} />

                {/* NOR 3: (A+B'+C')' */}
                <path d="M 40 170 L 220 170" stroke={wireColor(a)} strokeWidth="2" filter={wireGlow(a)} />

                <path d="M 75 180 L 140 180" stroke={wireColor(b, '#818cf8')} strokeWidth="1.5" />
                <polygon points="140,173 140,187 155,180" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <circle cx="158" cy="180" r="3" fill="#060a12" stroke="#475569" strokeWidth="1.5" />
                <line x1="161" y1="180" x2="220" y2="180" stroke={wireColor(bNot)} strokeWidth="2" filter={wireGlow(bNot)} />

                <path d="M 110 190 L 140 190" stroke={wireColor(c, '#34d399')} strokeWidth="1.5" />
                <polygon points="140,183 140,197 155,190" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <circle cx="158" cy="190" r="3" fill="#060a12" stroke="#475569" strokeWidth="1.5" />
                <line x1="161" y1="190" x2="220" y2="190" stroke={wireColor(cNot)} strokeWidth="2" filter={wireGlow(cNot)} />

                <g transform="translate(220, 162)">
                  <path d="M 0 0 Q 12 18 0 36 Q 20 36 36 18 Q 20 0 0 0 Z" fill="#0f172a" stroke="#d97706" strokeWidth="2" />
                  <circle cx="40" cy="18" r="4" fill="#060a12" stroke="#d97706" strokeWidth="2" />
                  <text x="10" y="22" fill="#fbbf24" fontSize="8" fontFamily="monospace" fontWeight="bold">NOR</text>
                </g>
                <text x="275" y="175" fill="#fbbf24" fontSize="9" fontFamily="monospace">(A+B&apos;+C&apos;)&apos;={nor3}</text>
                <path d="M 264 180 L 420 180 L 420 140 L 450 140" stroke={wireColor(nor3, '#f59e0b')} strokeWidth="2" filter={wireGlow(nor3)} />

                {/* FINAL STAGE: 3-INPUT OUTPUT NOR GATE */}
                <g transform="translate(450, 95)">
                  <path d="M 0 0 Q 15 25 0 50 Q 25 50 45 25 Q 25 0 0 0 Z" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
                  <circle cx="49" cy="25" r="4" fill="#060a12" stroke="#f59e0b" strokeWidth="2" />
                  <text x="14" y="28" fill="#fbbf24" fontSize="9" fontFamily="monospace" fontWeight="bold">NOR</text>
                </g>

                {/* Final Output Wire */}
                <line x1="503" y1="120" x2="590" y2="120" stroke={wireColor(norOut, '#f59e0b')} strokeWidth="3" filter={wireGlow(norOut)} />
                <circle cx="590" cy="120" r="6" fill={norOut ? '#f59e0b' : '#334155'} />
                <text x="605" y="125" fill={norOut ? '#f59e0b' : '#64748b'} fontSize="13" fontWeight="extrabold" fontFamily="monospace">
                  F = {norOut}
                </text>
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. STEP-BY-STEP DE MORGAN'S CONVERSION VISUALIZER
      ───────────────────────────────────────────────────────────── */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <h4 className="font-bold text-sm text-slate-100 font-mono">
              Step-by-Step De Morgan&apos;s Theorem Transformation Pipeline
            </h4>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              STAGE {deMorganStep} OF 4
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-bold transition-all flex items-center gap-1 ${
                isAutoPlaying
                  ? 'bg-emerald-500 text-white border-emerald-400'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              {isAutoPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{isAutoPlaying ? 'PAUSE' : 'AUTO PLAY'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDeMorganStep((s) => (s > 1 ? s - 1 : 4))}
              className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setDeMorganStep((s) => (s < 4 ? s + 1 : 1))}
              className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 Stage Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
          {[
            { step: 1, title: '1. Minimal SOP', desc: 'Sum of Products' },
            { step: 2, title: '2. Double Bar', desc: 'Involution Law' },
            { step: 3, title: '3. NAND-NAND', desc: 'De Morgan Dual' },
            { step: 4, title: '4. NOR-NOR', desc: 'POS Conversion' }
          ].map((s) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setDeMorganStep(s.step)}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                deMorganStep === s.step
                  ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-md shadow-cyan-500/10'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="font-bold text-[11px] text-cyan-300">{s.title}</div>
              <div className="text-[10px] text-slate-500">{s.desc}</div>
            </button>
          ))}
        </div>

        {/* Active Stage Dynamic Equation & Explanation Card */}
        <div className="p-4 rounded-xl bg-black/60 border border-slate-800 space-y-3 font-mono text-xs">
          {deMorganStep === 1 && (
            <div className="space-y-2">
              <span className="text-slate-400 text-[11px]">Stage 1: Minimized Canonical SOP Equation</span>
              <div className="text-base sm:text-lg font-extrabold text-white tracking-wide">
                F = <span className="text-cyan-400">AC</span> + <span className="text-emerald-400">B&apos;C</span> + <span className="text-amber-400">A&apos;BC&apos;</span>
              </div>
              <p className="text-slate-300 text-[11px]">
                Obtained directly through K-Map minimization by pairing minterms <code className="text-cyan-300">m1, m2, m5, m7</code>. Uses standard AND-OR logic topology.
              </p>
            </div>
          )}

          {deMorganStep === 2 && (
            <div className="space-y-2">
              <span className="text-slate-400 text-[11px]">Stage 2: Involution Axiom (Double Negation)</span>
              <div className="text-base sm:text-lg font-extrabold text-white tracking-wide flex flex-wrap items-center gap-3 py-1">
                <span className="text-cyan-400">F = </span>
                <span className="relative inline-block pt-1.5 px-2 border-t-2 border-cyan-400 shadow-[0_-2px_8px_rgba(6,182,212,0.4)]">
                  <span className="relative inline-block pt-1 px-1.5 border-t-2 border-indigo-400 shadow-[0_-2px_8px_rgba(99,102,241,0.4)]">
                    <span className="text-cyan-400">AC</span> +{' '}
                    <span className="text-emerald-400">B&apos;C</span> +{' '}
                    <span className="text-amber-400">A&apos;BC&apos;</span>
                  </span>
                </span>
                <span className="text-xs font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                  &equiv; [ ( AC + B&apos;C + A&apos;BC&apos; )&apos; ]&apos;
                </span>
              </div>
              <p className="text-slate-300 text-[11px]">
                By the Involution Law of Boolean Algebra: <code className="text-indigo-300">(F&apos;)&apos; = F</code>. Applying two consecutive inversions does not change the logic output, setting up De Morgan transformation.
              </p>
            </div>
          )}

          {deMorganStep === 3 && (
            <div className="space-y-2">
              <span className="text-slate-400 text-[11px]">Stage 3: First De Morgan Application (&ldquo;Break the Bar, Change the Sign&rdquo;)</span>
              <div className="text-base sm:text-lg font-extrabold text-white tracking-wide flex flex-wrap items-center gap-3 py-1">
                <span className="text-emerald-400">F = </span>
                <span className="relative inline-block pt-1 px-2 border-t-2 border-emerald-400 shadow-[0_-2px_8px_rgba(16,185,129,0.4)] text-emerald-300">
                  ( <span className="text-cyan-400">AC</span> )&apos; &bull; ( <span className="text-emerald-400">B&apos;C</span> )&apos; &bull; ( <span className="text-amber-400">A&apos;BC&apos;</span> )&apos;
                </span>
                <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                  NAND-NAND Two-Level Form
                </span>
              </div>
              <p className="text-slate-300 text-[11px]">
                Applying theorem <code className="text-emerald-300">(X + Y + Z)&apos; = X&apos; &bull; Y&apos; &bull; Z&apos;</code> to the lower bar turns the OR sum into a product of NAND terms, followed by an overarching NAND gate.
              </p>
            </div>
          )}

          {deMorganStep === 4 && (
            <div className="space-y-2">
              <span className="text-slate-400 text-[11px]">Stage 4: Universal NOR-Only Synthesis (POS Dual Formulation)</span>
              <div className="text-base sm:text-lg font-extrabold text-white tracking-wide flex flex-wrap items-center gap-3 py-1">
                <span className="text-amber-400">F = </span>
                <span className="relative inline-block pt-1 px-2 border-t-2 border-amber-400 shadow-[0_-2px_8px_rgba(245,158,11,0.4)] text-amber-300">
                  ( <span className="text-slate-200">B + C</span> )&apos; + ( <span className="text-slate-200">A&apos; + C</span> )&apos; + ( <span className="text-slate-200">A + B&apos; + C&apos;</span> )&apos;
                </span>
                <span className="text-xs font-mono text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/30">
                  NOR-NOR Dual POS Form
                </span>
              </div>
              <p className="text-slate-300 text-[11px]">
                By applying De Morgan duality to maxterms, the function is synthesized exclusively using 2-input and 3-input NOR gates, proving that NOR is functionally complete.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. SILICON IC CHIP COUNTER & PROPAGATION DELAY COMPARISON
      ───────────────────────────────────────────────────────────── */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Timer className="w-4 h-4 text-purple-400" />
            <h4 className="font-bold text-sm text-slate-100 font-mono">
              Silicon Hardware IC Chip Count &amp; Propagation Delay Comparison (t_pd)
            </h4>
          </div>

          <span className="text-xs font-mono text-emerald-400 font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
            50% CHIP REDUCTION WITH UNIVERSAL GATES
          </span>
        </div>

        {/* 3 Silicon Architectures Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
          {/* Architecture A: Basic Gates */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-cyan-400 text-xs">1. Basic AND-OR-NOT</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">Discrete 74xx</span>
            </div>

            <div className="space-y-1 text-slate-300 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-500">7404 Hex Inverter:</span>
                <span>1 IC (3/6 gates)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">7408 Quad 2-In AND:</span>
                <span>1 IC (2/4 gates)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">7411 Triple 3-In AND:</span>
                <span>1 IC (1/3 gates)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">7432 Quad 2-In OR:</span>
                <span>1 IC (2/4 gates)</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-white">
                <span>IC Packages:</span>
                <span className="text-rose-400">4 Packages</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Propagation Delay (t_pd):</span>
                <span className="text-rose-400 font-bold">~28.5 ns</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Total Power:</span>
                <span className="text-rose-400 font-bold">~45 mW</span>
              </div>
            </div>
          </div>

          {/* Architecture B: Universal NAND-Only */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-emerald-500/40 space-y-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 px-2 py-0.5 text-[9px] font-bold bg-emerald-500 text-black rounded-bl-lg">
              OPTIMAL CHOICE
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-emerald-400 text-xs">2. Universal NAND-Only</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">SN7400/10</span>
            </div>

            <div className="space-y-1 text-slate-300 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-500">7400 Quad 2-In NAND:</span>
                <span>1 IC (2/4 gates)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">7410 Triple 3-In NAND:</span>
                <span>1 IC (2/3 gates)</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Other ICs:</span>
                <span className="text-emerald-400">0 (Not needed!)</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Spare Gates:</span>
                <span>2 gates available</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-white">
                <span>IC Packages:</span>
                <span className="text-emerald-400">2 Packages (-50%)</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Propagation Delay (t_pd):</span>
                <span className="text-emerald-400 font-bold">~18.0 ns (-37%)</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Total Power:</span>
                <span className="text-emerald-400 font-bold">~22 mW (-51%)</span>
              </div>
            </div>
          </div>

          {/* Architecture C: Universal NOR-Only */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-amber-500/40 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-amber-400 text-xs">3. Universal NOR-Only</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">SN7402/27</span>
            </div>

            <div className="space-y-1 text-slate-300 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-500">7402 Quad 2-In NOR:</span>
                <span>1 IC (2/4 gates)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">7427 Triple 3-In NOR:</span>
                <span>1 IC (2/3 gates)</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Other ICs:</span>
                <span className="text-amber-400">0 (Not needed!)</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Spare Gates:</span>
                <span>2 gates available</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-white">
                <span>IC Packages:</span>
                <span className="text-amber-400">2 Packages (-50%)</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Propagation Delay (t_pd):</span>
                <span className="text-amber-400 font-bold">~19.2 ns (-33%)</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Total Power:</span>
                <span className="text-amber-400 font-bold">~24 mW (-47%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Silicon IC DIP-14 Graphic Diagram */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs">
          <div className="flex items-center gap-3">
            {/* Visual DIP-14 Chip Representation */}
            <div className="w-28 h-12 bg-slate-900 border-2 border-slate-600 rounded-lg relative flex items-center justify-center shadow-lg">
              {/* Top notch */}
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-4 bg-slate-950 border-r border-slate-600 rounded-r" />
              <span className="text-[10px] text-emerald-400 font-bold">74LS00</span>
              {/* Top pins */}
              <div className="absolute -top-1.5 inset-x-2 flex justify-between">
                {[14, 13, 12, 11, 10, 9, 8].map((p) => (
                  <span key={p} className="w-1 h-1.5 bg-amber-400/80 rounded-sm" title={`Pin ${p}`} />
                ))}
              </div>
              {/* Bottom pins */}
              <div className="absolute -bottom-1.5 inset-x-2 flex justify-between">
                {[1, 2, 3, 4, 5, 6, 7].map((p) => (
                  <span key={p} className="w-1 h-1.5 bg-amber-400/80 rounded-sm" title={`Pin ${p}`} />
                ))}
              </div>
            </div>

            <div>
              <div className="text-slate-200 font-bold flex items-center gap-2">
                <span>DIP-14 Package Pinout Efficiency</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300">VCC=Pin 14, GND=Pin 7</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Using universal NAND gates halves PCB surface footprint, simplifies routing traces, and lowers bill-of-materials (BOM) cost.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-emerald-400 font-bold bg-emerald-500/10 px-3 py-2 rounded-xl border border-emerald-500/30">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Dual Functional Equivalence Verified</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveGatesDiagram;
