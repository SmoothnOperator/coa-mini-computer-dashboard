import React, { useState } from 'react';
import { soundFX } from '../utils/audioFX';
import {
  Layers,
  Cpu,
  ArrowRight,
  Activity,
  Lock,
  Radio,
  HardDrive
} from 'lucide-react';

export const InteractiveEncoderDemuxDiagram: React.FC = () => {
  // Navigation sub-tabs inside Task 4 workbench
  const [activeSubTab, setActiveSubTab] = useState<'interactive' | 'interrupts' | 'memory' | 'cascade' | 'silicon'>(
    'interactive'
  );

  // --------------------------------------------------------------------------
  // 1. 4-TO-2 PRIORITY ENCODER STATE
  // --------------------------------------------------------------------------
  // Inputs: D0, D1, D2, D3
  const [d, setD] = useState<[boolean, boolean, boolean, boolean]>([false, false, true, false]);

  // Priority Encoder resolution (D3 > D2 > D1 > D0)
  let encY1 = 0;
  let encY0 = 0;
  let encV = 0;
  let highestActivePin = -1;

  if (d[3]) {
    encY1 = 1;
    encY0 = 1;
    encV = 1;
    highestActivePin = 3;
  } else if (d[2]) {
    encY1 = 1;
    encY0 = 0;
    encV = 1;
    highestActivePin = 2;
  } else if (d[1]) {
    encY1 = 0;
    encY0 = 1;
    encV = 1;
    highestActivePin = 1;
  } else if (d[0]) {
    encY1 = 0;
    encY0 = 0;
    encV = 1;
    highestActivePin = 0;
  }

  // --------------------------------------------------------------------------
  // 2. 1-TO-4 DEMULTIPLEXER STATE
  // --------------------------------------------------------------------------
  const [demuxData, setDemuxData] = useState<number>(1);
  const [s1, setS1] = useState<number>(1);
  const [s0, setS0] = useState<number>(0);
  const [demuxEnable, setDemuxEnable] = useState<boolean>(true); // Active High or Low? True=Enabled

  const selIndex = (s1 << 1) | s0;
  const demuxY = [
    demuxEnable && selIndex === 0 ? demuxData : 0,
    demuxEnable && selIndex === 1 ? demuxData : 0,
    demuxEnable && selIndex === 2 ? demuxData : 0,
    demuxEnable && selIndex === 3 ? demuxData : 0
  ];

  // --------------------------------------------------------------------------
  // 3. 8085 INTERRUPT ARBITER STATE
  // --------------------------------------------------------------------------
  const [intTrap, setIntTrap] = useState<boolean>(false);
  const [intRst75, setIntRst75] = useState<boolean>(true);
  const [intRst65, setIntRst65] = useState<boolean>(false);
  const [intRst55, setIntRst55] = useState<boolean>(false);
  const [intIntr, setIntIntr] = useState<boolean>(false);

  // 8085 Priority: TRAP (highest) > RST 7.5 > RST 6.5 > RST 5.5 > INTR
  let servedInterrupt = 'None (CPU Executing Main Loop)';
  let vectorAddress = 'N/A';
  let isMaskedPending = false;

  if (intTrap) {
    servedInterrupt = 'TRAP (Non-Maskable Hardware Interrupt)';
    vectorAddress = '0024H';
    if (intRst75 || intRst65 || intRst55 || intIntr) isMaskedPending = true;
  } else if (intRst75) {
    servedInterrupt = 'RST 7.5 (Edge-Sensitive Latched Flip-Flop)';
    vectorAddress = '003CH';
    if (intRst65 || intRst55 || intIntr) isMaskedPending = true;
  } else if (intRst65) {
    servedInterrupt = 'RST 6.5 (Level-Sensitive Maskable)';
    vectorAddress = '0034H';
    if (intRst55 || intIntr) isMaskedPending = true;
  } else if (intRst55) {
    servedInterrupt = 'RST 5.5 (Level-Sensitive Maskable)';
    vectorAddress = '002CH';
    if (intIntr) isMaskedPending = true;
  } else if (intIntr) {
    servedInterrupt = 'INTR (Handshake Interrupt Request via INTA)';
    vectorAddress = 'CALL Ext';
  }

  // --------------------------------------------------------------------------
  // 4. MEMORY CHIP-SELECT ADDRESS DECODER STATE
  // --------------------------------------------------------------------------
  const [hexAddress, setHexAddress] = useState<string>('0x4000');
  const parsedAddress = parseInt(hexAddress, 16) || 0;
  const a15 = (parsedAddress >> 15) & 1;
  const a14 = (parsedAddress >> 14) & 1;
  const chipSelectIndex = (a15 << 1) | a14;

  const memoryBlocks = [
    { id: 0, label: 'ROM (Firmware/BIOS)', range: '0000H - 3FFFH', size: '16 KB', csActive: chipSelectIndex === 0 },
    { id: 1, label: 'SRAM (Data/Stack)', range: '4000H - 7FFFH', size: '16 KB', csActive: chipSelectIndex === 1 },
    { id: 2, label: 'VRAM / Display I/O', range: '8000H - BFFFH', size: '16 KB', csActive: chipSelectIndex === 2 },
    { id: 3, label: 'Keyboard / UART Ports', range: 'C000H - FFFFH', size: '16 KB', csActive: chipSelectIndex === 3 }
  ];

  // Helper for wire voltage color
  const wireColor = (val: number | boolean, active = '#22d3ee') =>
    val ? active : '#334155';
  const wireClass = (val: number | boolean) => (val ? 'animate-wire' : '');

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Workbench Navigation Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-base sm:text-lg text-slate-100">
              MSI Combinational Circuits: Priority Encoder &amp; Demultiplexer Workbench
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              MODULE 4
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Hardware priority arbitration, Demux address steering, 8085 Interrupt Arbiter, and Memory Chip-Select (/CS) decoding.
          </p>
        </div>

        {/* Sub-tab Navigation */}
        <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-mono flex-wrap">
          {[
            { id: 'interactive', label: '1. Schematics & Truth Tables' },
            { id: 'cascade', label: '2. Loopback Bus Cascade' },
            { id: 'interrupts', label: '3. 8085 Interrupt Arbiter' },
            { id: 'memory', label: '4. Memory CS Decoder' },
            { id: 'silicon', label: '5. 74LS148 / 74LS138 ICs' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundFX.playClick(650);
                setActiveSubTab(tab.id as any);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                activeSubTab === tab.id
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          SUB-TAB 1: INTERACTIVE ANSI SCHEMATICS & TRUTH TABLES
      ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'interactive' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* ----------------- PRIORITY ENCODER CARD ----------------- */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="font-bold text-sm text-cyan-400 font-mono">
                    (A) 4-to-2 Priority Encoder Schematic
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                  D3 &gt; D2 &gt; D1 &gt; D0
                </span>
              </div>

              {/* Input Switches */}
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-2">
                  Input Pins (Click to inject request):
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 1, 2, 3].map((idx) => {
                    const isMasked = highestActivePin > idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          soundFX.playClick(d[idx] ? 600 : 850);
                          const next = [...d] as [boolean, boolean, boolean, boolean];
                          next[idx] = !next[idx];
                          setD(next);
                        }}
                        className={`p-3 rounded-xl border font-mono text-xs font-bold transition-all flex flex-col items-center gap-1.5 relative ${
                          d[idx]
                            ? isMasked
                              ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                              : 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                            : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700 hover:text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          <span>D{idx}</span>
                          {isMasked && d[idx] && <Lock className="w-3 h-3 text-amber-400" />}
                        </div>
                        <span className="text-base font-extrabold">{d[idx] ? '1' : '0'}</span>
                        {d[idx] && isMasked && (
                          <span className="text-[9px] text-amber-400 font-normal">MASKED</span>
                        )}
                        {d[idx] && !isMasked && (
                          <span className="text-[9px] text-cyan-400 font-normal">ACTIVE</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Priority Masking Explanation */}
              {highestActivePin >= 0 ? (
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-xs space-y-1">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Highest Priority Request:</span>
                    <strong className="text-cyan-400">Pin D{highestActivePin}</strong>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Lower input pins (D &lt; {highestActivePin}) are ignored by internal priority suppression gates.
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-xs text-slate-500">
                  All inputs are 0. Output Valid bit V = 0 (No active request).
                </div>
              )}

              {/* ANSI Schematic SVG */}
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#060a12] p-3 flex justify-center">
                <svg viewBox="0 0 460 170" className="w-full max-w-md select-none overflow-visible">
                  {/* Inputs rails */}
                  {['D0', 'D1', 'D2', 'D3'].map((name, i) => {
                    const isHigh = d[i];
                    return (
                      <g key={name}>
                        <line
                          x1={30 + i * 25}
                          y1="25"
                          x2={30 + i * 25}
                          y2="155"
                          stroke={wireColor(isHigh)}
                          strokeWidth="2"
                          strokeDasharray={isHigh ? '4 3' : undefined}
                          className={wireClass(isHigh)}
                        />
                        <text
                          x={30 + i * 25}
                          y="18"
                          fill={isHigh ? '#22d3ee' : '#64748b'}
                          fontSize="9"
                          fontFamily="monospace"
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          {name}
                        </text>
                      </g>
                    );
                  })}

                  {/* OR GATE 1 for Y1 = D2 + D3 */}
                  <path d="M 80 50 L 190 50" stroke={wireColor(d[2])} strokeWidth="1.5" strokeDasharray={d[2] ? '4 3' : undefined} className={wireClass(d[2])} />
                  <path d="M 105 65 L 190 65" stroke={wireColor(d[3])} strokeWidth="1.5" strokeDasharray={d[3] ? '4 3' : undefined} className={wireClass(d[3])} />
                  <g transform="translate(190, 42)">
                    <path
                      d="M 0 0 Q 12 15 0 30 Q 18 30 32 15 Q 18 0 0 0 Z"
                      fill="#0f172a"
                      stroke="#0284c7"
                      strokeWidth="1.5"
                    />
                    <text x="10" y="18" fill="#38bdf8" fontSize="7" fontFamily="monospace">OR</text>
                  </g>
                  <line x1="222" y1="57" x2="380" y2="57" stroke={wireColor(encY1)} strokeWidth="2.5" strokeDasharray={encY1 ? '4 3' : undefined} className={wireClass(encY1)} />
                  <text x="390" y="60" fill={encY1 ? '#22d3ee' : '#64748b'} fontSize="11" fontWeight="bold" fontFamily="monospace">
                    Y1 = {encY1}
                  </text>

                  {/* GATE for Y0 = D3 + D1.D2' */}
                  <path d="M 105 105 L 190 105" stroke={wireColor(d[3])} strokeWidth="1.5" strokeDasharray={d[3] ? '4 3' : undefined} className={wireClass(d[3])} />
                  <path d="M 55 120 L 190 120" stroke={wireColor(d[1] && !d[2])} strokeWidth="1.5" strokeDasharray={(d[1] && !d[2]) ? '4 3' : undefined} className={wireClass(d[1] && !d[2])} />
                  <g transform="translate(190, 97)">
                    <path
                      d="M 0 0 Q 12 15 0 30 Q 18 30 32 15 Q 18 0 0 0 Z"
                      fill="#0f172a"
                      stroke="#0284c7"
                      strokeWidth="1.5"
                    />
                    <text x="10" y="18" fill="#38bdf8" fontSize="7" fontFamily="monospace">OR</text>
                  </g>
                  <line x1="222" y1="112" x2="380" y2="112" stroke={wireColor(encY0)} strokeWidth="2.5" strokeDasharray={encY0 ? '4 3' : undefined} className={wireClass(encY0)} />
                  <text x="390" y="115" fill={encY0 ? '#22d3ee' : '#64748b'} fontSize="11" fontWeight="bold" fontFamily="monospace">
                    Y0 = {encY0}
                  </text>

                  {/* Output V */}
                  <text x="390" y="145" fill={encV ? '#34d399' : '#64748b'} fontSize="11" fontWeight="bold" fontFamily="monospace">
                    V = {encV}
                  </text>
                </svg>
              </div>

              {/* Encoder Outputs Summary */}
              <div className="grid grid-cols-3 gap-2 font-mono text-xs text-center">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">Y1 (MSB)</span>
                  <strong className="text-lg text-cyan-400">{encY1}</strong>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">Y0 (LSB)</span>
                  <strong className="text-lg text-cyan-400">{encY0}</strong>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">VALID (V)</span>
                  <strong className={`text-lg ${encV ? 'text-emerald-400' : 'text-slate-600'}`}>{encV}</strong>
                </div>
              </div>
            </div>

            {/* ----------------- DEMULTIPLEXER CARD ----------------- */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-bold text-sm text-emerald-400 font-mono">
                    (B) 1-to-4 Demultiplexer / 2-to-4 Decoder
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  ADDRESS STEERING
                </span>
              </div>

              {/* Controls: Data In, Select S1, S0, and Enable */}
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                {/* Data In */}
                <div>
                  <label className="text-slate-400 block mb-1">Data In (D):</label>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick(demuxData ? 600 : 850);
                      setDemuxData(demuxData === 1 ? 0 : 1);
                    }}
                    className={`px-3 py-1.5 rounded-lg border font-bold transition-all ${
                      demuxData === 1
                        ? 'bg-cyan-500 text-white border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                        : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    D = {demuxData}
                  </button>
                </div>

                {/* S1 */}
                <div>
                  <label className="text-slate-400 block mb-1">Select S1:</label>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick(s1 ? 600 : 850);
                      setS1(s1 === 1 ? 0 : 1);
                    }}
                    className={`px-3 py-1.5 rounded-lg border font-bold transition-all ${
                      s1 === 1
                        ? 'bg-indigo-500 text-white border-indigo-400'
                        : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    S1 = {s1}
                  </button>
                </div>

                {/* S0 */}
                <div>
                  <label className="text-slate-400 block mb-1">Select S0:</label>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick(s0 ? 600 : 850);
                      setS0(s0 === 1 ? 0 : 1);
                    }}
                    className={`px-3 py-1.5 rounded-lg border font-bold transition-all ${
                      s0 === 1
                        ? 'bg-emerald-500 text-white border-emerald-400'
                        : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    S0 = {s0}
                  </button>
                </div>

                {/* Enable E */}
                <div>
                  <label className="text-slate-400 block mb-1">Enable (E):</label>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick(demuxEnable ? 600 : 850);
                      setDemuxEnable(!demuxEnable);
                    }}
                    className={`px-3 py-1.5 rounded-lg border font-bold transition-all ${
                      demuxEnable
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    }`}
                  >
                    {demuxEnable ? 'ENABLED (1)' : 'DISABLED (0)'}
                  </button>
                </div>
              </div>

              {/* Routed Channel Status */}
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-xs flex items-center justify-between">
                <span className="text-slate-300">
                  Target Steered Channel: <strong className="text-emerald-400">Y{selIndex} (Address {s1}{s0})</strong>
                </span>
                <span className="text-[11px] text-slate-400">
                  {demuxEnable ? `Gating D (${demuxData}) &rarr; Y${selIndex}` : 'Outputs Locked to 0 (Disabled)'}
                </span>
              </div>

              {/* DEMUX ANSI Schematic SVG */}
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#060a12] p-3 flex justify-center">
                <svg viewBox="0 0 460 170" className="w-full max-w-md select-none overflow-visible">
                  {/* Select Lines Bus */}
                  <line x1="30" y1="20" x2="30" y2="155" stroke={wireColor(s1, '#818cf8')} strokeWidth="2" strokeDasharray={s1 ? '4 3' : undefined} className={wireClass(s1)} />
                  <text x="30" y="15" fill={s1 ? '#818cf8' : '#64748b'} fontSize="9" fontFamily="monospace" textAnchor="middle">S1</text>

                  <line x1="55" y1="20" x2="55" y2="155" stroke={wireColor(s0, '#34d399')} strokeWidth="2" strokeDasharray={s0 ? '4 3' : undefined} className={wireClass(s0)} />
                  <text x="55" y="15" fill={s0 ? '#34d399' : '#64748b'} fontSize="9" fontFamily="monospace" textAnchor="middle">S0</text>

                  <line x1="80" y1="20" x2="80" y2="155" stroke={wireColor(demuxData)} strokeWidth="2" strokeDasharray={demuxData ? '4 3' : undefined} className={wireClass(demuxData)} />
                  <text x="80" y="15" fill={demuxData ? '#22d3ee' : '#64748b'} fontSize="9" fontFamily="monospace" textAnchor="middle">D</text>

                  {/* 4 AND Gates for Y0, Y1, Y2, Y3 */}
                  {[0, 1, 2, 3].map((ch) => {
                    const yPos = 30 + ch * 35;
                    const isActive = demuxEnable && selIndex === ch && demuxData === 1;
                    return (
                      <g key={ch}>
                        <path d={`M 80 ${yPos + 10} L 200 ${yPos + 10}`} stroke={wireColor(demuxData)} strokeWidth="1.5" strokeDasharray={demuxData ? '4 3' : undefined} className={wireClass(demuxData)} />
                        <g transform={`translate(200, ${yPos})`}>
                          <path
                            d="M 0 0 L 16 0 A 10 10 0 0 1 16 20 L 0 20 Z"
                            fill="#0f172a"
                            stroke={isActive ? '#10b981' : '#334155'}
                            strokeWidth="1.5"
                          />
                          <text x="8" y="13" fill="#64748b" fontSize="7" fontFamily="monospace">AND</text>
                        </g>
                        <line x1="226" y1={yPos + 10} x2="380" y2={yPos + 10} stroke={wireColor(isActive, '#10b981')} strokeWidth="2" strokeDasharray={isActive ? '4 3' : undefined} className={wireClass(isActive)} />
                        <text
                          x="390"
                          y={yPos + 14}
                          fill={demuxY[ch] ? '#34d399' : '#64748b'}
                          fontSize="10"
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          Y{ch} = {demuxY[ch]}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* DEMUX Output Channels */}
              <div className="grid grid-cols-4 gap-2 font-mono text-xs text-center">
                {[0, 1, 2, 3].map((idx) => {
                  const isSelected = selIndex === idx && demuxEnable;
                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border transition-all ${
                        isSelected
                          ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.3)] animate-electric-pulse'
                          : 'bg-slate-950 border-slate-800 text-slate-500'
                      }`}
                    >
                      <span className="block text-[10px]">Channel Y{idx}</span>
                      <strong className="text-lg">{demuxY[idx]}</strong>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Interactive Truth Tables Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono text-xs">
            {/* Priority Encoder Truth Table */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-bold text-cyan-400">4-to-2 Priority Encoder Truth Table (with Don&apos;t Cares X)</span>
                <span className="text-[10px] text-slate-500">CLICK ROW TO INJECT</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-800">
                      <th className="py-1 px-2">D3</th>
                      <th className="py-1 px-2">D2</th>
                      <th className="py-1 px-2">D1</th>
                      <th className="py-1 px-2">D0</th>
                      <th className="py-1 px-2 text-center text-cyan-400">Y1</th>
                      <th className="py-1 px-2 text-center text-cyan-400">Y0</th>
                      <th className="py-1 px-2 text-center text-emerald-400">V</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {[
                      { d3: 0, d2: 0, d1: 0, d0: 0, y1: 'X', y0: 'X', v: 0, active: highestActivePin === -1 },
                      { d3: 0, d2: 0, d1: 0, d0: 1, y1: 0, y0: 0, v: 1, active: highestActivePin === 0 },
                      { d3: 0, d2: 0, d1: 1, d0: 'X', y1: 0, y0: 1, v: 1, active: highestActivePin === 1 },
                      { d3: 0, d2: 1, d1: 'X', d0: 'X', y1: 1, y0: 0, v: 1, active: highestActivePin === 2 },
                      { d3: 1, d2: 'X', d1: 'X', d0: 'X', y1: 1, y0: 1, v: 1, active: highestActivePin === 3 }
                    ].map((row, idx) => (
                      <tr
                        key={idx}
                        onClick={() => {
                          soundFX.playClick(800);
                          if (idx === 0) setD([false, false, false, false]);
                          if (idx === 1) setD([true, false, false, false]);
                          if (idx === 2) setD([false, true, false, false]);
                          if (idx === 3) setD([false, false, true, false]);
                          if (idx === 4) setD([false, false, false, true]);
                        }}
                        className={`cursor-pointer transition-colors ${
                          row.active ? 'bg-cyan-500/20 text-white font-bold' : 'hover:bg-slate-900/60 text-slate-400'
                        }`}
                      >
                        <td className="py-1.5 px-2">{row.d3}</td>
                        <td className="py-1.5 px-2">{row.d2}</td>
                        <td className="py-1.5 px-2">{row.d1}</td>
                        <td className="py-1.5 px-2">{row.d0}</td>
                        <td className="py-1.5 px-2 text-center text-cyan-300 font-bold">{row.y1}</td>
                        <td className="py-1.5 px-2 text-center text-cyan-300 font-bold">{row.y0}</td>
                        <td className="py-1.5 px-2 text-center text-emerald-400">{row.v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 1-to-4 DEMUX Truth Table */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-bold text-emerald-400">1-to-4 DEMUX Routing Table</span>
                <span className="text-[10px] text-slate-500">CLICK ROW TO SELECT</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-800">
                      <th className="py-1 px-2">Enable</th>
                      <th className="py-1 px-2">S1</th>
                      <th className="py-1 px-2">S0</th>
                      <th className="py-1 px-2 text-center">Y0</th>
                      <th className="py-1 px-2 text-center">Y1</th>
                      <th className="py-1 px-2 text-center">Y2</th>
                      <th className="py-1 px-2 text-center">Y3</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {[
                      { e: 1, s1: 0, s0: 0, y0: 'D', y1: '0', y2: '0', y3: '0', idx: 0 },
                      { e: 1, s1: 0, s0: 1, y0: '0', y1: 'D', y2: '0', y3: '0', idx: 1 },
                      { e: 1, s1: 1, s0: 0, y0: '0', y1: '0', y2: 'D', y3: '0', idx: 2 },
                      { e: 1, s1: 1, s0: 1, y0: '0', y1: '0', y2: '0', y3: 'D', idx: 3 },
                      { e: 0, s1: 'X', s0: 'X', y0: '0', y1: '0', y2: '0', y3: '0', idx: -1 }
                    ].map((row, idx) => {
                      const isActive = row.idx === selIndex && demuxEnable;
                      return (
                        <tr
                          key={idx}
                          onClick={() => {
                            soundFX.playClick(800);
                            if (row.idx >= 0) {
                              setDemuxEnable(true);
                              setS1(row.s1 as number);
                              setS0(row.s0 as number);
                            } else {
                              setDemuxEnable(false);
                            }
                          }}
                          className={`cursor-pointer transition-colors ${
                            isActive ? 'bg-emerald-500/20 text-white font-bold' : 'hover:bg-slate-900/60 text-slate-400'
                          }`}
                        >
                          <td className="py-1.5 px-2">{row.e}</td>
                          <td className="py-1.5 px-2">{row.s1}</td>
                          <td className="py-1.5 px-2">{row.s0}</td>
                          <td className="py-1.5 px-2 text-center text-emerald-300">{row.y0}</td>
                          <td className="py-1.5 px-2 text-center text-emerald-300">{row.y1}</td>
                          <td className="py-1.5 px-2 text-center text-emerald-300">{row.y2}</td>
                          <td className="py-1.5 px-2 text-center text-emerald-300">{row.y3}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SUB-TAB 2: END-TO-END LOOPBACK BUS CASCADE
      ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'cascade' && (
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h4 className="font-bold text-sm text-cyan-400 font-mono flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>End-to-End Peripheral Bus Arbitration Cascade (Encoder &rarr; Bus &rarr; DEMUX)</span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                The Priority Encoder output (Y1, Y0) drives the Demux Select lines (S1, S0). A peripheral requests access on Di and is automatically selected on Yi.
              </p>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Total Latency: ~26.0 ns (t_pd,enc 14ns + t_pd,demux 12ns)
              </span>
            </div>
          </div>

          {/* Interactive Request Buttons */}
          <div>
            <label className="text-xs font-mono text-slate-400 block mb-2">
              Inject Peripheral Service Request (D0 to D3):
            </label>
            <div className="grid grid-cols-4 gap-3 font-mono text-xs">
              {[
                { pin: 0, label: 'Peripheral 0 (Keyboard)', desc: 'Lowest Priority' },
                { pin: 1, label: 'Peripheral 1 (Ethernet)', desc: 'Medium-Low' },
                { pin: 2, label: 'Peripheral 2 (Disk Controller)', desc: 'High Priority' },
                { pin: 3, label: 'Peripheral 3 (Power Fail / NMI)', desc: 'Highest Priority' }
              ].map((item) => (
                <button
                  key={item.pin}
                  type="button"
                  onClick={() => {
                    soundFX.playClick(item.pin * 150 + 600);
                    const next = [...d] as [boolean, boolean, boolean, boolean];
                    next[item.pin] = !next[item.pin];
                    setD(next);
                  }}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    d[item.pin]
                      ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-lg shadow-cyan-500/20'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span>D{item.pin} Request</span>
                    <span className={d[item.pin] ? 'text-cyan-400' : 'text-slate-600'}>
                      {d[item.pin] ? 'ACTIVE (1)' : 'IDLE (0)'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300">{item.label}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{item.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Graphical Pipeline Flow */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs space-y-3">
            <span className="text-slate-400 text-[11px]">Real-time Hardware Transmission Pipeline:</span>
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              {/* Stage 1: Input Vector */}
              <div className="flex-1 p-3 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-1">
                <span className="text-slate-500 text-[10px]">1. Peripheral Requests</span>
                <div className="font-extrabold text-white text-sm">
                  D = [{d[3] ? '1' : '0'}, {d[2] ? '1' : '0'}, {d[1] ? '1' : '0'}, {d[0] ? '1' : '0'}]
                </div>
                <div className="text-[10px] text-cyan-400">
                  {highestActivePin >= 0 ? `Pin D${highestActivePin} Granted` : 'Bus Idle'}
                </div>
              </div>

              <ArrowRight className="w-5 h-5 text-cyan-400 animate-pulse hidden md:block" />

              {/* Stage 2: Encoder Arbitration */}
              <div className="flex-1 p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/40 text-center space-y-1">
                <span className="text-cyan-400 text-[10px]">2. 4:2 Priority Encoder</span>
                <div className="font-extrabold text-cyan-300 text-sm">
                  Address = ({encY1}, {encY0})
                </div>
                <div className="text-[10px] text-slate-400">Valid Flag V = {encV}</div>
              </div>

              <ArrowRight className="w-5 h-5 text-indigo-400 animate-pulse hidden md:block" />

              {/* Stage 3: Interconnect 2-Bit Bus */}
              <div className="flex-1 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/40 text-center space-y-1">
                <span className="text-indigo-400 text-[10px]">3. 2-Bit Shared Bus</span>
                <div className="font-extrabold text-indigo-300 text-sm">
                  S1={encY1}, S0={encY0}
                </div>
                <div className="text-[10px] text-slate-400">Propagating Strobe</div>
              </div>

              <ArrowRight className="w-5 h-5 text-emerald-400 animate-pulse hidden md:block" />

              {/* Stage 4: DEMUX Steering */}
              <div className="flex-1 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-center space-y-1">
                <span className="text-emerald-400 text-[10px]">4. 1:4 Demultiplexer</span>
                <div className="font-extrabold text-emerald-300 text-sm">
                  {highestActivePin >= 0 ? `Target Y${highestActivePin} STROBED` : 'All Y=0'}
                </div>
                <div className="text-[10px] text-emerald-400">
                  {highestActivePin >= 0 ? 'Service Acknowledge Sent' : 'No Active Device'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SUB-TAB 3: 8085 INTERRUPT CONTROLLER (PIC ARBITER)
      ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'interrupts' && (
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-5 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h4 className="font-bold text-sm text-cyan-400 flex items-center gap-2">
                <Radio className="w-4 h-4 text-cyan-400" />
                <span>8085 Microprocessor Interrupt Vector Arbiter (Hardware Priority Resolution)</span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Simulates internal 8085 hardware priority logic. If multiple interrupt pins trigger simultaneously, the encoder gates only the highest priority vector address to the Program Counter.
              </p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-[11px] font-bold">
              8085 ARCHITECTURE
            </span>
          </div>

          {/* Interrupt Pins Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {[
              {
                id: 'TRAP',
                label: 'TRAP (RST 4.5)',
                priority: 'Priority 1 (Highest)',
                vector: '0024H',
                val: intTrap,
                setter: setIntTrap,
                type: 'Edge & Level (NMI)',
                color: 'text-rose-400 border-rose-500/40 bg-rose-500/10'
              },
              {
                id: 'RST75',
                label: 'RST 7.5',
                priority: 'Priority 2',
                vector: '003CH',
                val: intRst75,
                setter: setIntRst75,
                type: 'Rising Edge Latched',
                color: 'text-cyan-400 border-cyan-500/40 bg-cyan-500/10'
              },
              {
                id: 'RST65',
                label: 'RST 6.5',
                priority: 'Priority 3',
                vector: '0034H',
                val: intRst65,
                setter: setIntRst65,
                type: 'High Level Sensitive',
                color: 'text-indigo-400 border-indigo-500/40 bg-indigo-500/10'
              },
              {
                id: 'RST55',
                label: 'RST 5.5',
                priority: 'Priority 4',
                vector: '002CH',
                val: intRst55,
                setter: setIntRst55,
                type: 'High Level Sensitive',
                color: 'text-amber-400 border-amber-500/40 bg-amber-500/10'
              },
              {
                id: 'INTR',
                label: 'INTR',
                priority: 'Priority 5 (Lowest)',
                vector: 'External Byte',
                val: intIntr,
                setter: setIntIntr,
                type: 'Handshake Strobe',
                color: 'text-purple-400 border-purple-500/40 bg-purple-500/10'
              }
            ].map((pin) => (
              <button
                key={pin.id}
                type="button"
                onClick={() => {
                  soundFX.playClick(pin.val ? 500 : 900);
                  pin.setter(!pin.val);
                }}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  pin.val ? pin.color + ' shadow-md' : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-extrabold text-sm">{pin.id}</span>
                  <span className={`text-[10px] font-bold ${pin.val ? 'text-white' : 'text-slate-600'}`}>
                    {pin.val ? 'REQUEST (1)' : 'IDLE (0)'}
                  </span>
                </div>
                <div className="text-[10px] text-slate-300 font-bold">{pin.priority}</div>
                <div className="text-[10px] text-slate-400 mt-1">Vector: {pin.vector}</div>
                <div className="text-[9px] text-slate-500 mt-0.5">{pin.type}</div>
              </button>
            ))}
          </div>

          {/* Arbiter Execution HUD */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-xs">8085 CPU Interrupt Decision Matrix:</span>
              {isMaskedPending && (
                <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                  LOWER INTERRUPTS MASKED IN QUEUE
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-black/60 border border-slate-800 space-y-1">
                <span className="text-slate-500 text-[10px]">Active Interrupt Serviced:</span>
                <div className="text-base font-extrabold text-cyan-400">{servedInterrupt}</div>
              </div>
              <div className="p-3 rounded-lg bg-black/60 border border-slate-800 space-y-1">
                <span className="text-slate-500 text-[10px]">Program Counter ISR Call Vector:</span>
                <div className="text-base font-extrabold text-emerald-400">PC &larr; {vectorAddress}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SUB-TAB 4: MEMORY CHIP-SELECT ADDRESS DECODER
      ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'memory' && (
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-5 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h4 className="font-bold text-sm text-cyan-400 flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-cyan-400" />
                <span>Memory Chip-Select (&oline;CS) Address Decoder (64KB Address Space Mapping)</span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                The 2-to-4 Decoder uses CPU address lines A15 &amp; A14 to decode which physical 16KB memory chip is enabled.
              </p>
            </div>
            <span className="text-[11px] font-bold text-emerald-400 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
              ACTIVE-LOW &oline;CS
            </span>
          </div>

          {/* Address Input & Presets */}
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="text-slate-400 block mb-1">CPU Address Bus (16-bit Hex):</label>
              <input
                type="text"
                value={hexAddress}
                onChange={(e) => setHexAddress(e.target.value)}
                className="bg-black text-cyan-400 border border-cyan-500/40 px-3 py-1.5 rounded-lg text-sm font-extrabold w-32 tracking-wider"
              />
            </div>

            <div className="flex items-center gap-2 pt-4">
              <span className="text-slate-500 text-[11px]">Presets:</span>
              {[
                { label: '0x1000 (ROM)', val: '0x1000' },
                { label: '0x5000 (RAM)', val: '0x5000' },
                { label: '0x9000 (VRAM)', val: '0x9000' },
                { label: '0xE000 (I/O)', val: '0xE000' }
              ].map((btn) => (
                <button
                  key={btn.val}
                  type="button"
                  onClick={() => {
                    soundFX.playClick(750);
                    setHexAddress(btn.val);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 text-slate-300 border border-slate-700 hover:border-cyan-400 hover:text-white"
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="pt-4 text-slate-300">
              High-order Address Bits: <strong className="text-cyan-400">A15={a15}, A14={a14}</strong>
            </div>
          </div>

          {/* 4 Memory Blocks Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {memoryBlocks.map((blk) => (
              <div
                key={blk.id}
                className={`p-4 rounded-xl border transition-all ${
                  blk.csActive
                    ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-lg shadow-emerald-500/20'
                    : 'bg-slate-950 border-slate-800 text-slate-500'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-xs">{blk.label}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-extrabold ${
                      blk.csActive
                        ? 'bg-emerald-500 text-black shadow-sm'
                        : 'bg-slate-900 text-slate-600'
                    }`}
                  >
                    &oline;CS{blk.id} = {blk.csActive ? '0 (ACTIVE)' : '1'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300">{blk.range}</div>
                <div className="text-[10px] text-slate-500 mt-1">Block Capacity: {blk.size}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SUB-TAB 5: COMMERCIAL SILICON IC PACKAGES (74LS148 & 74LS138)
      ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'silicon' && (
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-5 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h4 className="font-bold text-sm text-cyan-400 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>Industry Standard MSI Silicon IC Packages (SN74LS148 &amp; SN74LS138)</span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Pinout configuration, active-low strobe logic, and cascade expansion features.
              </p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-[11px] font-bold">
              DIP-16 PACKAGES
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* SN74LS148 Card */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-bold text-cyan-400">SN74LS148 (8-to-3 Octal Priority Encoder)</span>
                <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded">DIP-16</span>
              </div>
              <ul className="text-[11px] text-slate-300 space-y-1.5 list-disc list-inside">
                <li>8 Active-Low Priority Inputs: &oline;I0 .. &oline;I7 (&oline;I7 has highest priority)</li>
                <li>3 Active-Low Binary Outputs: &oline;A2, &oline;A1, &oline;A0</li>
                <li>Enable Input (&oline;EI): Cascades multiple 74LS148 ICs into 16-to-4 or 64-to-6 encoders</li>
                <li>Enable Output (&oline;EO): Active-low when all inputs are inactive (&oline;EI=0, no requests)</li>
                <li>Group Select (&oline;GS): Goes low when any valid priority request is present</li>
              </ul>
              <div className="p-2.5 rounded-lg bg-black/60 border border-slate-800 text-[10px] text-slate-400">
                Typical Propagation Delay: <strong className="text-cyan-400">14 ns</strong> &bull; Power: <strong className="text-cyan-400">60 mW</strong>
              </div>
            </div>

            {/* SN74LS138 Card */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-bold text-emerald-400">SN74LS138 (3-to-8 Line Decoder / DEMUX)</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded">DIP-16</span>
              </div>
              <ul className="text-[11px] text-slate-300 space-y-1.5 list-disc list-inside">
                <li>3 Select Address Lines: A, B, C (Binary 000 to 111)</li>
                <li>Triple Enable Gating: G1 (Active High), &oline;G2A, &oline;G2B (Active Low)</li>
                <li>8 Mutually Exclusive Active-Low Outputs: &oline;Y0 .. &oline;Y7</li>
                <li>When used as a DEMUX: G1 or &oline;G2 acts as the serial Data In stream</li>
                <li>Enables glueless 24-bit address decoding across microcomputer motherboards</li>
              </ul>
              <div className="p-2.5 rounded-lg bg-black/60 border border-slate-800 text-[10px] text-slate-400">
                Typical Propagation Delay: <strong className="text-emerald-400">11 ns</strong> &bull; Power: <strong className="text-emerald-400">32 mW</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveEncoderDemuxDiagram;
