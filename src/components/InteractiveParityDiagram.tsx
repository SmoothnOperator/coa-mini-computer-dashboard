import React, { useState, useEffect } from 'react';
import { soundFX } from '../utils/audioFX';
import {
  Shield,
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  Zap,
  Play,
  Pause,
  Cpu,
  XCircle
} from 'lucide-react';

export const InteractiveParityDiagram: React.FC = () => {
  // Mode: Even Parity vs Odd Parity
  const [parityMode, setParityMode] = useState<'even' | 'odd'>('even');

  // Sub-tabs: Transmission Sandbox vs ANSI XOR Tree Schematic vs Silicon IC 74LS280
  const [viewTab, setViewTab] = useState<'sandbox' | 'schematic' | 'silicon'>('sandbox');

  // 8-bit data word (Default ASCII 'A' = 01000001)
  const [dataBits, setDataBits] = useState<number[]>([0, 1, 0, 0, 0, 0, 0, 1]);

  // Noise Injection:
  // -1 = Clean
  // 0..8 = Single-Bit error (index in frame [P, D7..D0])
  // -2 = Dual-Bit error (Bits 1 and 2 flipped simultaneously)
  const [errorMode, setErrorMode] = useState<number>(1); // Bit 1 flipped by default

  const [isTransmitting, setIsTransmitting] = useState<boolean>(true);
  const [packetProgress, setPacketProgress] = useState<number>(0);

  // 1. Calculate Parity Bit:
  // Even Parity: 1 if odd number of 1s, so that total 1s is even
  // Odd Parity: 1 if even number of 1s, so that total 1s is odd
  const onesCount = dataBits.reduce((acc, b) => acc + b, 0);
  const evenParityBit = onesCount % 2 === 0 ? 0 : 1;
  const parityBit = parityMode === 'even' ? evenParityBit : evenParityBit === 1 ? 0 : 1;

  // Transmit Frame = [P, D7, D6, D5, D4, D3, D2, D1, D0] (9 bits)
  const txFrame = [parityBit, ...dataBits];

  // 2. Channel Corruption Simulation
  const rxFrame = [...txFrame];
  let injectedErrorCount = 0;

  if (errorMode >= 0 && errorMode < 9) {
    rxFrame[errorMode] = rxFrame[errorMode] === 1 ? 0 : 1;
    injectedErrorCount = 1;
  } else if (errorMode === -2) {
    // Dual bit error: Flip bit 1 and bit 2
    rxFrame[1] = rxFrame[1] === 1 ? 0 : 1;
    rxFrame[2] = rxFrame[2] === 1 ? 0 : 1;
    injectedErrorCount = 2;
  }

  // 3. Receiver Parity Check (Syndrome C)
  const rxOnes = rxFrame.reduce((acc, b) => acc + b, 0);
  // For even parity, total received 1s must be even (rxOnes % 2 === 0)
  // For odd parity, total received 1s must be odd (rxOnes % 2 === 1)
  const parityCheckPass =
    parityMode === 'even' ? rxOnes % 2 === 0 : rxOnes % 2 === 1;
  const syndrome = parityCheckPass ? 0 : 1; // 0 = Valid / Accepted, 1 = Error Detected

  // Did silent failure occur? (2 errors injected but parity check passed!)
  const isSilentFailure = injectedErrorCount === 2 && parityCheckPass;

  // Animate transmission packet along the cable
  useEffect(() => {
    if (!isTransmitting) return;
    const interval = setInterval(() => {
      setPacketProgress((prev) => (prev + 2) % 100);
    }, 45);
    return () => clearInterval(interval);
  }, [isTransmitting]);

  const toggleBit = (idx: number) => {
    soundFX.playClick(600 + idx * 50);
    const next = [...dataBits];
    next[idx] = next[idx] === 1 ? 0 : 1;
    setDataBits(next);
  };

  const wireColor = (val: number, active = '#22d3ee') => (val === 1 ? active : '#334155');

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Top Banner & Mode Switches */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-base sm:text-lg text-slate-100">
              Task 6: Parity Generation &amp; Error Detection Scheme
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              MODULE 6
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Test Even &amp; Odd Parity generation, single-bit noise detection, dual-bit silent failure limitation, and ANSI XOR tree schematics.
          </p>
        </div>

        {/* View Switcher & Parity Mode Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Even vs Odd Selector */}
          <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-mono">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick(700);
                setParityMode('even');
              }}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                parityMode === 'even'
                  ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Even Parity
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick(700);
                setParityMode('odd');
              }}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                parityMode === 'odd'
                  ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Odd Parity
            </button>
          </div>

          {/* Sub-tab views */}
          <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-mono">
            {[
              { id: 'sandbox', label: '1. Transmission Sandbox' },
              { id: 'schematic', label: '2. ANSI XOR Tree' },
              { id: 'silicon', label: '3. 74LS280 IC' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundFX.playClick(650);
                  setViewTab(tab.id as any);
                }}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  viewTab === tab.id
                    ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick(500);
              setDataBits([0, 1, 0, 0, 0, 0, 0, 1]);
              setErrorMode(1);
            }}
            className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-white"
            title="Reset to ASCII 'A'"
            aria-label="Reset parity data bits to ASCII A"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          VIEW 1: TRANSMISSION SANDBOX & NOISE INJECTION
      ───────────────────────────────────────────────────────────── */}
      {viewTab === 'sandbox' && (
        <div className="space-y-6">
          {/* 3-Stage Pipeline: Transmitter -> Noisy Medium -> Receiver */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* STAGE 1: TRANSMITTER UNIT */}
            <div className="md:col-span-4 p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-cyan-500/30 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-bold text-xs text-cyan-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  <span>1. Transmitter Unit</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400">8-Bit Word</span>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
                  Click to Toggle Data Bits [D7..D0]:
                </label>
                <div className="grid grid-cols-8 gap-1 font-mono text-xs">
                  {dataBits.map((b, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => toggleBit(i)}
                      className={`p-1.5 rounded-lg border text-center font-bold transition-all ${
                        b === 1
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.3)]'
                          : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'
                      }`}
                    >
                      <span className="block text-[8px] text-slate-500">D{7 - i}</span>
                      <span className="text-sm">{b}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-black/60 border border-slate-800 font-mono text-xs flex items-center justify-between">
                <div>
                  <span className="text-slate-400 block text-[11px]">{parityMode.toUpperCase()} Parity Bit (P):</span>
                  <span className="text-[10px] text-slate-500">Total 1s: {onesCount}</span>
                </div>
                <span className="text-base font-extrabold text-cyan-400 px-3 py-1 rounded-lg bg-cyan-500/20 border border-cyan-500/40">
                  P = {parityBit}
                </span>
              </div>

              <div className="font-mono text-xs text-slate-400 flex items-center justify-between">
                <span>Tx Frame:</span>
                <strong className="text-white px-2 py-0.5 rounded bg-slate-950 border border-slate-800 tracking-wider">
                  [{parityBit} {dataBits.join('')}]
                </strong>
              </div>
            </div>

            {/* STAGE 2: NOISY PHYSICAL TRANSMISSION CABLE */}
            <div className="md:col-span-4 p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-amber-500/30 space-y-4 text-center relative overflow-hidden animate-glow-border">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-bold text-xs text-amber-400 uppercase tracking-wider font-mono block">
                  2. Serial Cable &amp; EMI Noise
                </span>
                <button
                  type="button"
                  onClick={() => setIsTransmitting(!isTransmitting)}
                  className="text-[10px] font-mono text-slate-400 hover:text-white flex items-center gap-1"
                >
                  {isTransmitting ? <Pause className="w-3 h-3 text-amber-400" /> : <Play className="w-3 h-3 text-emerald-400" />}
                  <span>{isTransmitting ? 'Pause Flow' : 'Resume'}</span>
                </button>
              </div>

              {/* Animated Packet Stream Track */}
              <div className="h-7 rounded-full bg-black/60 border border-slate-800 relative flex items-center px-1">
                <div
                  className="absolute w-5 h-5 rounded-full bg-cyan-400 blur-[3px] transition-all animate-pulse"
                  style={{ left: `${packetProgress}%` }}
                />
                <div
                  className="absolute w-3 h-3 rounded-full bg-white transition-all shadow-md animate-ping"
                  style={{ left: `calc(${packetProgress}% + 4px)` }}
                />
              </div>

              {/* Channel Noise Injection Selector */}
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Inject Channel Distortion / Bit-Flip:
                </label>
                <select
                  value={errorMode}
                  onChange={(e) => setErrorMode(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 font-mono text-xs text-slate-200"
                >
                  <option value="-1">0 Errors: Clean Transmission Link</option>
                  <option value="0">1 Error: Flip Parity Bit P (Bit 0)</option>
                  <option value="1">1 Error: Flip MSB D7 (Bit 1)</option>
                  <option value="2">1 Error: Flip D6 (Bit 2)</option>
                  <option value="3">1 Error: Flip D5 (Bit 3)</option>
                  <option value="4">1 Error: Flip D4 (Bit 4)</option>
                  <option value="5">1 Error: Flip D3 (Bit 5)</option>
                  <option value="6">1 Error: Flip D2 (Bit 6)</option>
                  <option value="7">1 Error: Flip D1 (Bit 7)</option>
                  <option value="8">1 Error: Flip LSB D0 (Bit 8)</option>
                  <option value="-2">2 Errors: Flip Bits D7 and D6 (Dual-Bit Attack)</option>
                </select>
              </div>

              <div className="font-mono text-[10px] text-slate-400">
                {errorMode === -1 && <span className="text-emerald-400">Clean channel &bull; Zero noise</span>}
                {errorMode >= 0 && <span className="text-amber-400">Single-bit noise burst at Frame Index {errorMode}</span>}
                {errorMode === -2 && <span className="text-rose-400 font-bold">Dual-bit error injected simultaneously!</span>}
              </div>
            </div>

            {/* STAGE 3: RECEIVER SYNDROME DETECTOR */}
            <div
              className={`md:col-span-4 p-4 sm:p-5 rounded-2xl border space-y-4 font-mono transition-all animate-glow-border ${
                isSilentFailure
                  ? 'bg-purple-950/20 border-purple-500/60 shadow-[0_0_20px_rgba(168,85,247,0.3)]'
                  : parityCheckPass
                  ? 'bg-emerald-950/20 border-emerald-500/40'
                  : 'bg-rose-950/20 border-rose-500/50 shadow-[0_0_20px_rgba(244,63,94,0.3)]'
              }`}
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-current animate-ping" />
                  <span>3. Receiver Unit</span>
                </span>
                <span className="text-[10px] text-slate-400">Syndrome Engine</span>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Received Frame:</span>
                  <strong className="text-white">[{rxFrame[0]} {rxFrame.slice(1).join('')}]</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Total 1s in Rx:</span>
                  <strong>{rxOnes} ({rxOnes % 2 === 0 ? 'Even' : 'Odd'})</strong>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-800">
                  <span className="text-slate-400">Syndrome (C):</span>
                  <strong className="text-sm text-cyan-400">{syndrome}</strong>
                </div>
              </div>

              {/* Status Banner */}
              <div
                className={`p-3 rounded-xl border text-center font-bold text-xs flex items-center justify-center gap-2 ${
                  isSilentFailure
                    ? 'bg-purple-500/20 border-purple-500 text-purple-300 animate-pulse'
                    : parityCheckPass
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                    : 'bg-rose-500/20 border-rose-500/50 text-rose-400 animate-pulse'
                }`}
              >
                {isSilentFailure ? (
                  <>
                    <AlertTriangle className="w-4 h-4 text-purple-400" />
                    <span>SILENT FAILURE (DUAL ERROR UNDETECTED)</span>
                  </>
                ) : parityCheckPass ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>FRAME ACCEPTED (VALID)</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-400" />
                    <span>PARITY ERROR (ALARM TRIGGERED)</span>
                  </>
                )}
              </div>

              {/* Educational Warning about Silent Failure */}
              {isSilentFailure && (
                <p className="text-[10px] text-purple-300 leading-tight">
                  <strong>Critical Concept:</strong> Simple parity can only detect odd numbers of bit errors (1, 3, 5...). When an even number of errors occurs (2 bits flipped), the parity remains unchanged, leading to an undetected silent corruption. This necessitates Hamming Codes or CRC!
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          VIEW 2: ANSI XOR GATE TREE SCHEMATIC (SVG)
      ───────────────────────────────────────────────────────────── */}
      {viewTab === 'schematic' && (
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-bold text-sm text-cyan-400 flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>3-Level ANSI XOR Gate Tree Parity Generator Schematic</span>
            </span>
            <span className="text-[10px] text-slate-500">
              LEVEL 1: 4 XORs &bull; LEVEL 2: 2 XORs &bull; LEVEL 3: 1 XOR
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#060a12] p-4 flex justify-center">
            <svg viewBox="0 0 680 260" className="w-full max-w-2xl select-none overflow-visible">
              {/* Inputs rails D0..D7 */}
              {dataBits.map((b, i) => {
                const yPos = 25 + i * 28;
                return (
                  <g key={i}>
                    <text x="25" y={yPos + 4} fill="#94a3b8" fontSize="9" fontWeight="bold">D{7 - i}</text>
                    <line x1="45" y1={yPos} x2="100" y2={yPos} stroke={wireColor(b)} strokeWidth="2" />
                    <text x="75" y={yPos - 3} fill={b ? '#22d3ee' : '#64748b'} fontSize="8">{b}</text>
                  </g>
                );
              })}

              {/* LEVEL 1: 4 XOR Gates (Inputs: D7^D6, D5^D4, D3^D2, D1^D0) */}
              {[0, 1, 2, 3].map((pair) => {
                const yGate = 35 + pair * 56;
                const in1 = dataBits[pair * 2];
                const in2 = dataBits[pair * 2 + 1];
                const xorOut = in1 ^ in2;
                return (
                  <g key={pair} transform={`translate(100, ${yGate})`}>
                    {/* XOR Symbol */}
                    <path
                      d="M -6 -15 Q 4 0 -6 15"
                      fill="none"
                      stroke="#0284c7"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M 0 -15 Q 10 0 0 15 Q 22 15 32 0 Q 22 -15 0 -15 Z"
                      fill="#0f172a"
                      stroke="#0284c7"
                      strokeWidth="1.5"
                    />
                    <text x="8" y="3" fill="#38bdf8" fontSize="7">XOR</text>
                    {/* Output wire */}
                    <line x1="32" y1="0" x2="140" y2="0" stroke={wireColor(xorOut)} strokeWidth="2" />
                    <text x="80" y="-4" fill={xorOut ? '#22d3ee' : '#64748b'} fontSize="8">{xorOut}</text>
                  </g>
                );
              })}

              {/* LEVEL 2: 2 XOR Gates (Combining outputs from Level 1) */}
              {[0, 1].map((pair) => {
                const yGate = 63 + pair * 112;
                const out1 = dataBits[pair * 4] ^ dataBits[pair * 4 + 1];
                const out2 = dataBits[pair * 4 + 2] ^ dataBits[pair * 4 + 3];
                const xorOut2 = out1 ^ out2;
                return (
                  <g key={pair} transform={`translate(240, ${yGate})`}>
                    <path
                      d="M -6 -15 Q 4 0 -6 15"
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M 0 -15 Q 10 0 0 15 Q 22 15 32 0 Q 22 -15 0 -15 Z"
                      fill="#0f172a"
                      stroke="#6366f1"
                      strokeWidth="1.5"
                    />
                    <text x="8" y="3" fill="#818cf8" fontSize="7">XOR</text>
                    <line x1="32" y1="0" x2="160" y2="0" stroke={wireColor(xorOut2, '#818cf8')} strokeWidth="2" />
                    <text x="90" y="-4" fill={xorOut2 ? '#818cf8' : '#64748b'} fontSize="8">{xorOut2}</text>
                  </g>
                );
              })}

              {/* LEVEL 3: Final XOR Gate */}
              <g transform="translate(432, 119)">
                <path
                  d="M -6 -15 Q 4 0 -6 15"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="1.5"
                />
                <path
                  d="M 0 -15 Q 10 0 0 15 Q 22 15 32 0 Q 22 -15 0 -15 Z"
                  fill="#0f172a"
                  stroke="#10b981"
                  strokeWidth="1.5"
                />
                <text x="8" y="3" fill="#34d399" fontSize="7">XOR</text>

                {/* Even output line */}
                <line x1="32" y1="0" x2="120" y2="0" stroke={wireColor(evenParityBit, '#34d399')} strokeWidth="2.5" />
                <circle cx="120" cy="0" r="5" fill={evenParityBit ? '#34d399' : '#334155'} />
                <text x="135" y="4" fill={evenParityBit ? '#34d399' : '#64748b'} fontSize="11" fontWeight="bold">
                  {parityMode === 'even' ? `P(Even) = ${parityBit}` : `P(Odd) = ${parityBit}`}
                </text>
              </g>
            </svg>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          VIEW 3: COMMERCIAL SILICON IC: SN74LS280 (9-BIT PARITY GEN)
      ───────────────────────────────────────────────────────────── */}
      {viewTab === 'silicon' && (
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-bold text-sm text-cyan-400 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span>Commercial TTL IC: SN74LS280 9-Bit Parity Generator / Checker</span>
            </span>
            <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded">DIP-14</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <span className="font-bold text-slate-200">IC Architecture &amp; Pinout</span>
              <ul className="text-[11px] text-slate-400 space-y-1.5 list-disc list-inside">
                <li>9 Data Inputs: Pins A through I</li>
                <li>Dual Simultaneous Outputs: &Sigma; EVEN (Pin 5) and &Sigma; ODD (Pin 6)</li>
                <li>Cascadable to 16, 24, or 32 bits with zero external logic gates</li>
                <li>Propagation Delay: <strong className="text-cyan-400">~21 ns</strong> from data inputs to &Sigma; outputs</li>
                <li>Power Dissipation: <strong className="text-cyan-400">80 mW</strong> typical</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <span className="font-bold text-slate-200">8085 CPU &amp; Memory Bus Applications</span>
              <ul className="text-[11px] text-slate-400 space-y-1.5 list-disc list-inside">
                <li>
                  <strong>8085 Parity Flag (P):</strong> Automatically updated after arithmetic/logic instructions (e.g., ADD, ANA). Set to 1 if Accumulator has even parity.
                </li>
                <li>
                  <strong>Server ECC / Parity RAM:</strong> Generates a 9th parity bit per byte written to RAM. On read, the 74LS280 verifies integrity to prevent soft-error memory corruption.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveParityDiagram;
