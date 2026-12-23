import React, { useState, useEffect } from 'react';
import { soundFX } from '../utils/audioFX';
import {
  Cpu,
  Activity,
  Play,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Database
} from 'lucide-react';

interface SystemBusWorkbenchProps {
  onOpenScope?: () => void;
  className?: string;
}

export const SystemBusWorkbench: React.FC<SystemBusWorkbenchProps> = ({
  onOpenScope,
  className = ''
}) => {
  // ─────────────────────────────────────────────────────────────
  // 1. CYCLE & T-STATE STEPPER STATE
  // ─────────────────────────────────────────────────────────────
  const [cycleType, setCycleType] = useState<'fetch' | 'read' | 'write'>('fetch');
  const [targetAddr, setTargetAddr] = useState<number>(16); // 0x0010
  const targetData = 66; // 0x42
  const [tState, setTState] = useState<number>(1); // 1, 2, 3, 4
  const [isAutoStepping, setIsAutoStepping] = useState<boolean>(false);

  // Internal CPU Registers
  const [registers, setRegisters] = useState({
    pc: 16,
    mar: 16,
    mdr: 66,
    ir: '0x3E (MVI A)',
    acc: 5
  });

  // 16-Byte Interactive RAM Memory Matrix (0x00 to 0x0F / 0x10)
  const [ramGrid, setRamGrid] = useState<number[]>([
    0x3e, 0x05, 0x06, 0x08, 0x80, 0x32, 0x0e, 0x0d,
    0x76, 0x00, 0x00, 0x00, 0x00, 0x00, 0x42, 0x00
  ]);

  // ─────────────────────────────────────────────────────────────
  // 2. TRI-STATE CONTENTION SANDBOX STATE
  // ─────────────────────────────────────────────────────────────
  const [cpuDriver, setCpuDriver] = useState<'ACTIVE' | 'HIGH_Z'>('HIGH_Z');
  const [ramDriver, setRamDriver] = useState<'ACTIVE' | 'HIGH_Z'>('ACTIVE');
  const [ioDriver, setIoDriver] = useState<'ACTIVE' | 'HIGH_Z'>('HIGH_Z');

  // Calculate active drivers count for bus contention
  const activeDriversCount =
    (cpuDriver === 'ACTIVE' ? 1 : 0) +
    (ramDriver === 'ACTIVE' ? 1 : 0) +
    (ioDriver === 'ACTIVE' ? 1 : 0);

  const hasContention = activeDriversCount > 1;

  // Auto-step timer for T-states
  useEffect(() => {
    if (!isAutoStepping) return;
    const timer = setInterval(() => {
      handleNextTState();
    }, 1800);
    return () => clearInterval(timer);
  }, [isAutoStepping, tState, cycleType]);

  // Step T-State Forward
  const handleNextTState = () => {
    soundFX.playClick(600 + tState * 60);
    const nextState = tState >= 4 ? 1 : tState + 1;
    setTState(nextState);

    // Apply register & bus transitions per T-state
    if (nextState === 1) {
      // Address Phase: PC -> MAR
      setRegisters((prev) => ({
        ...prev,
        mar: targetAddr
      }));
    } else if (nextState === 2) {
      // Strobe Phase: Control asserted
    } else if (nextState === 3) {
      // Data Phase: Read/Write execution
      if (cycleType === 'fetch' || cycleType === 'read') {
        const memByte = ramGrid[targetAddr % 16] ?? targetData;
        setRegisters((prev) => ({
          ...prev,
          mdr: memByte,
          ir: cycleType === 'fetch' ? `0x${memByte.toString(16).toUpperCase()} (OPCODE)` : prev.ir
        }));
      } else {
        // Write: ACC -> RAM
        setRamGrid((prev) => {
          const updated = [...prev];
          updated[targetAddr % 16] = registers.acc;
          return updated;
        });
      }
    } else if (nextState === 4) {
      // Complete: increment PC if fetch
      if (cycleType === 'fetch') {
        setRegisters((prev) => ({
          ...prev,
          pc: (prev.pc + 1) & 0xff
        }));
      }
    }
  };

  // Reset T-State Machine
  const handleResetStepper = () => {
    soundFX.playClick(400);
    setIsAutoStepping(false);
    setTState(1);
    setRegisters({
      pc: targetAddr,
      mar: targetAddr,
      mdr: targetData,
      ir: '0x3E (MVI A)',
      acc: 5
    });
  };

  // Toggle Driver in Contention Sandbox
  const toggleDriver = (dev: 'cpu' | 'ram' | 'io') => {
    soundFX.playClick(750);
    if (dev === 'cpu') setCpuDriver((d) => (d === 'ACTIVE' ? 'HIGH_Z' : 'ACTIVE'));
    if (dev === 'ram') setRamDriver((d) => (d === 'ACTIVE' ? 'HIGH_Z' : 'ACTIVE'));
    if (dev === 'io') setIoDriver((d) => (d === 'ACTIVE' ? 'HIGH_Z' : 'ACTIVE'));
  };

  // Safe Tri-State Resolve
  const resolveContention = () => {
    soundFX.playBoot();
    setCpuDriver('HIGH_Z');
    setRamDriver('ACTIVE');
    setIoDriver('HIGH_Z');
  };

  // Data byte bits for 8 LEDs
  const activeDataByte =
    cycleType === 'write'
      ? registers.acc
      : ramGrid[targetAddr % 16] ?? targetData;
  const dataBits = Array.from({ length: 8 }, (_, i) => (activeDataByte >> (7 - i)) & 1);

  // Address byte bits for 16 LEDs (A15 to A0)
  const addrBits = Array.from({ length: 16 }, (_, i) => (targetAddr >> (15 - i)) & 1);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* ─────────────────────────────────────────────────────────────
          SECTION 1: T-STATE TIMING DIAGRAM & INTERACTIVE MACHINE CYCLE STEPPER
      ───────────────────────────────────────────────────────────── */}
      <div className="p-5 sm:p-7 rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-cyan-500/30 shadow-2xl space-y-6">
        {/* Header HUD */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.25)]">
              <Activity className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-white tracking-tight flex items-center gap-2">
                <span>1. T-State Machine Cycle Waveform &amp; Stepper</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  Oscillogram
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Observe clock-synchronized machine cycle transitions across Address, Data, ALE, and Control strobes.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            {/* Quick Scope Probe Button */}
            {onOpenScope && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onOpenScope();
                }}
                className="px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 font-bold transition-all flex items-center gap-1.5 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Probe in Scope (L)</span>
              </button>
            )}

            {/* Cycle Selector */}
            <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl">
              <span className="text-[10px] text-slate-500 px-1 font-bold">CYCLE:</span>
              {[
                { id: 'fetch', label: 'Opcode Fetch' },
                { id: 'read', label: 'Memory Read' },
                { id: 'write', label: 'Memory Write' }
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    soundFX.playClick(650);
                    setCycleType(c.id as any);
                    setTState(1);
                  }}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition-all ${
                    cycleType === c.id
                      ? 'bg-cyan-500/25 text-cyan-300 border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.25)]'
                      : 'text-slate-400 border-transparent hover:text-slate-200'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SVG T-State Waveform Oscillogram */}
        <div className="relative overflow-hidden rounded-xl bg-slate-950/90 border border-slate-800 p-3 sm:p-4">
          <svg viewBox="0 0 760 210" className="w-full h-auto select-none overflow-visible font-mono text-[10px]">
            <defs>
              <linearGradient id="activeTCol" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Grid & T-State Columns: T1 (80-230), T2 (230-380), T3 (380-530), T4 (530-680) */}
            {[
              { t: 1, label: 'T1: Address Phase', x: 80 },
              { t: 2, label: 'T2: Strobe / Read', x: 230 },
              { t: 3, label: 'T3: Data / Latch', x: 380 },
              { t: 4, label: 'T4: Float / Inc', x: 530 }
            ].map((col) => (
              <g key={col.t}>
                {/* Column Background if Active */}
                {tState === col.t && (
                  <rect
                    x={col.x}
                    y={10}
                    width={150}
                    height={190}
                    fill="url(#activeTCol)"
                    stroke="#0284c7"
                    strokeWidth="1"
                    strokeDasharray="4 2"
                  />
                )}
                {/* Header T-State Tag */}
                <rect
                  x={col.x + 5}
                  y={12}
                  width={140}
                  height={18}
                  rx={4}
                  fill={tState === col.t ? '#0369a1' : '#0f172a'}
                  stroke={tState === col.t ? '#38bdf8' : '#1e293b'}
                />
                <text
                  x={col.x + 75}
                  y={25}
                  fill={tState === col.t ? '#ffffff' : '#94a3b8'}
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {col.label}
                </text>
                {/* Vertical Divider */}
                <line x1={col.x} y1={10} x2={col.x} y2={200} stroke="#1e293b" strokeWidth="1" strokeDasharray="2 4" />
              </g>
            ))}

            {/* Channel 1: SYS_CLK */}
            <text x={10} y={55} fill="#38bdf8" fontWeight="bold">CLK</text>
            <path
              d="M 80 60 L 115 60 L 115 42 L 155 42 L 155 60 L 195 60 L 195 42 L 230 42 L 230 60 L 265 60 L 265 42 L 305 42 L 305 60 L 345 60 L 345 42 L 380 42 L 380 60 L 415 60 L 415 42 L 455 42 L 455 60 L 495 60 L 495 42 L 530 42 L 530 60 L 565 60 L 565 42 L 605 42 L 605 60 L 645 60 L 645 42 L 680 42 L 680 60"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.8"
            />

            {/* Channel 2: ALE (Address Latch Enable) */}
            <text x={10} y={90} fill="#a78bfa" fontWeight="bold">ALE</text>
            <path
              d="M 80 95 L 95 95 L 95 78 L 190 78 L 190 95 L 680 95"
              fill="none"
              stroke="#a78bfa"
              strokeWidth="2"
            />
            <text x={140} y={89} fill="#c4b5fd" fontSize="9" textAnchor="middle">ALE PULSE</text>

            {/* Channel 3: A15-A8 (Higher Address Bus) */}
            <text x={10} y={125} fill="#60a5fa" fontWeight="bold">A15-A8</text>
            <path d="M 80 130 L 95 130 L 105 115 L 530 115 L 540 130 L 680 130" fill="none" stroke="#60a5fa" strokeWidth="1.8" />
            <path d="M 105 135 L 530 135 L 540 130" fill="none" stroke="#60a5fa" strokeWidth="1.8" />
            <text x={310} y={128} fill="#bfdbfe" textAnchor="middle">
              HIGH ADDRESS (0x00)
            </text>

            {/* Channel 4: AD7-AD0 (Multiplexed Address / Data) */}
            <text x={10} y={160} fill="#34d399" fontWeight="bold">AD7-AD0</text>
            {/* T1: Address Envelope */}
            <path d="M 80 165 L 90 152 L 220 152 L 230 165" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
            <path d="M 90 178 L 220 178 L 230 165" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
            <text x={155} y={168} fill="#7dd3fc" textAnchor="middle">ADDR (A7-A0)</text>

            {/* Float transition */}
            <line x1={230} y1={165} x2={270} y2={165} stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 3" />
            <text x={250} y={160} fill="#64748b" fontSize="8" textAnchor="middle">Hi-Z</text>

            {/* T2/T3: Data Byte Envelope */}
            <path d="M 270 165 L 285 152 L 520 152 L 530 165" fill="none" stroke="#34d399" strokeWidth="2" />
            <path d="M 270 165 L 285 178 L 520 178 L 530 165" fill="none" stroke="#34d399" strokeWidth="2" />
            <text x={400} y={168} fill="#a7f3d0" fontWeight="bold" textAnchor="middle">
              {cycleType === 'write' ? 'WRITE DATA (ACC)' : 'VALID DATA / OPCODE'}
            </text>

            {/* Channel 5: /MEMR or /MEMW */}
            <text x={10} y={195} fill="#f43f5e" fontWeight="bold">
              {cycleType === 'write' ? '/MEMW' : '/MEMR'}
            </text>
            <path
              d="M 80 188 L 280 188 L 280 202 L 515 202 L 515 188 L 680 188"
              fill="none"
              stroke="#f43f5e"
              strokeWidth="2"
            />
            <text x={400} y={198} fill="#fecdd3" fontSize="9" textAnchor="middle">
              ACTIVE LOW (0V)
            </text>

            {/* Active Vertical Laser Scrubber Line */}
            {(() => {
              const xPositions = [0, 155, 305, 455, 605];
              const curX = xPositions[tState] ?? 155;
              return (
                <g>
                  <line x1={curX} y1={10} x2={curX} y2={205} stroke="#38bdf8" strokeWidth="2" />
                  <circle cx={curX} cy={10} r={4} fill="#38bdf8" className="animate-ping" />
                  <circle cx={curX} cy={10} r={2.5} fill="#ffffff" />
                </g>
              );
            })()}
          </svg>
        </div>

        {/* Stepper Controls & Live Register Latches Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleNextTState}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
            >
              <span>Step T-State &rarr; (T{tState})</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAutoStepping(!isAutoStepping)}
              className={`px-3 py-2 rounded-lg font-bold text-xs transition-all flex items-center gap-1.5 ${
                isAutoStepping
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>{isAutoStepping ? 'Pause Auto-Step' : 'Auto-Step T-States'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetStepper}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 transition-colors"
              title="Reset T-State Machine"
              aria-label="Reset T-State Machine"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Active Internal Registers Display */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
              PC: <strong className="text-cyan-400">0x{registers.pc.toString(16).toUpperCase().padStart(4, '0')}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
              MAR: <strong className="text-sky-400">0x{registers.mar.toString(16).toUpperCase().padStart(4, '0')}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
              MDR: <strong className="text-emerald-400">0x{registers.mdr.toString(16).toUpperCase().padStart(2, '0')}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
              IR: <strong className="text-purple-300">{registers.ir}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 2: PHYSICAL BUS WIRE LED PROBES & LIVE RAM MATRIX
      ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 2A. Physical Wire LED Probes (16 Address + 8 Data) */}
        <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span>Physical Hardware Wire LED Bit Probes</span>
            </h4>
            <span className="text-[10px] font-mono text-cyan-400 px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20">
              TTL Logic Levels (5V / 0V)
            </span>
          </div>

          {/* 8-Bit Data Bus LEDs (D7 - D0) */}
          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-emerald-400 font-bold">DATA BUS (D7 - D0) [Bi-directional]:</span>
              <span className="text-slate-300">
                HEX: <strong className="text-white">0x{activeDataByte.toString(16).toUpperCase().padStart(2, '0')}</strong> &bull; DEC: <strong className="text-white">{activeDataByte}</strong>
              </span>
            </div>
            <div className="flex items-center justify-between gap-1 pt-1">
              {dataBits.map((bit, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1">
                  <span className="text-[9px] font-mono text-slate-500">D{7 - idx}</span>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all duration-300 ${
                      bit === 1
                        ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_#10b981] scale-110 animate-pulse'
                        : 'bg-slate-800 text-slate-500 border border-slate-700'
                    }`}
                  >
                    {bit}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 16-Bit Address Bus LEDs (A15 - A0) */}
          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-sky-400 font-bold">ADDRESS BUS (A15 - A0) [Unidirectional]:</span>
              <span className="text-slate-300">
                ADDR: <strong className="text-white">0x{targetAddr.toString(16).toUpperCase().padStart(4, '0')}</strong>
              </span>
            </div>
            <div className="grid grid-cols-8 gap-1 pt-1">
              {addrBits.map((bit, idx) => (
                <div key={idx} className="flex flex-col items-center gap-0.5">
                  <span className="text-[8px] font-mono text-slate-500">A{15 - idx}</span>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] font-bold transition-all duration-300 ${
                      bit === 1
                        ? 'bg-sky-400 text-slate-950 shadow-[0_0_12px_#38bdf8] scale-105 animate-pulse'
                        : 'bg-slate-800 text-slate-500 border border-slate-700'
                    }`}
                  >
                    {bit}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 2B. Interactive 16-Byte RAM Memory Matrix Grid */}
        <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" />
              <span>Live 16-Byte Memory Grid (Addresses 0x00 - 0x0F)</span>
            </h4>
            <span className="text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
              Synchronized Storage Matrix
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {ramGrid.map((byte, idx) => {
              const isTargeted = targetAddr % 16 === idx;
              return (
                <div
                  key={idx}
                  onClick={() => {
                    soundFX.playClick(650);
                    setTargetAddr(idx);
                  }}
                  className={`p-2 rounded-xl border text-center transition-all cursor-pointer font-mono active:scale-95 ${
                    isTargeted
                      ? 'bg-cyan-500/20 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.4)] scale-[1.05] animate-electric-pulse'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:scale-[1.02]'
                  }`}
                >
                  <div className="text-[9px] text-slate-500 font-bold">
                    0x{idx.toString(16).toUpperCase().padStart(2, '0')}
                  </div>
                  <div className={`text-xs font-bold ${isTargeted ? 'text-cyan-300' : 'text-slate-200'}`}>
                    0x{byte.toString(16).toUpperCase().padStart(2, '0')}
                  </div>
                  <div className="text-[8px] text-slate-400 truncate">
                    {idx === 0 ? 'MVI A' : idx === 2 ? 'MVI B' : idx === 4 ? 'ADD B' : idx === 7 ? 'OUTR' : idx === 8 ? 'HLT' : 'DATA'}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800">
            <span>Target Cell: <strong>RAM[0x{(targetAddr % 16).toString(16).toUpperCase().padStart(2, '0')}]</strong></span>
            <span className="text-emerald-400">Value: 0x{ramGrid[targetAddr % 16]?.toString(16).toUpperCase().padStart(2, '0')}</span>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 3: TRI-STATE CONTENTION & ELECTRICAL SHORT EXPERIMENT
      ───────────────────────────────────────────────────────────── */}
      <div className="p-5 sm:p-7 rounded-2xl bg-slate-950/90 border border-amber-500/30 shadow-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <AlertTriangle className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm sm:text-base text-white">
                3. Tri-State Logic &amp; Bus Contention Experiment Sandbox
              </h4>
              <p className="text-xs text-slate-400">
                Demonstrates why Tri-State logic (High-Z) is physically mandatory to prevent common bus destruction.
              </p>
            </div>
          </div>

          {hasContention ? (
            <button
              type="button"
              onClick={resolveContention}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold transition-all flex items-center gap-1.5"
            >
              <span>Auto-Resolve to Safe Hi-Z</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>ISOLATION ACTIVE: 0 CONTENTION</span>
            </span>
          )}
        </div>

        {/* Electrical Short Alert Banner */}
        {hasContention && (
          <div className="p-4 rounded-xl bg-gradient-to-r from-rose-950/80 to-amber-950/80 border-2 border-rose-500 text-rose-200 text-xs font-mono flex items-start gap-3 shadow-[0_0_30px_rgba(244,63,94,0.35)] animate-pulse">
            <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold text-sm text-white">
                CRITICAL WARNING: ELECTRICAL BUS CONTENTION DETECTED!
              </div>
              <p>
                Multiple hardware devices ({[cpuDriver === 'ACTIVE' && 'CPU', ramDriver === 'ACTIVE' && 'RAM', ioDriver === 'ACTIVE' && 'I/O'].filter(Boolean).join(' + ')}) are simultaneously driving the shared common Data Bus.
              </p>
              <p className="text-[11px] text-rose-300">
                Opposing logic levels (5.0V vs 0.0V) cause excessive current draw, signal degradation, and thermal silicon breakdown. Control Unit must assert High-Z on all inactive transceivers!
              </p>
            </div>
          </div>
        )}

        {/* 3 Driver Control Stations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
          {/* Station 1: CPU Driver */}
          <div className={`p-4 rounded-xl border transition-all ${cpuDriver === 'ACTIVE' ? 'bg-cyan-950/30 border-cyan-500/50 shadow-md' : 'bg-slate-900/60 border-slate-800'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-cyan-400">1. CPU TRANSCEIVER</span>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${cpuDriver === 'ACTIVE' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-slate-800 text-slate-500'}`}>
                {cpuDriver}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mb-3">Drives byte onto bus during Memory Write or OUT instruction.</p>
            <button
              type="button"
              onClick={() => toggleDriver('cpu')}
              className={`w-full py-1.5 rounded-lg font-bold border transition-all ${
                cpuDriver === 'ACTIVE'
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              Toggle: {cpuDriver === 'ACTIVE' ? 'Disengage to Hi-Z' : 'Drive Active (0x0D)'}
            </button>
          </div>

          {/* Station 2: RAM Driver */}
          <div className={`p-4 rounded-xl border transition-all ${ramDriver === 'ACTIVE' ? 'bg-emerald-950/30 border-emerald-500/50 shadow-md' : 'bg-slate-900/60 border-slate-800'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-emerald-400">2. MEMORY TRANSCEIVER</span>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${ramDriver === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800 text-slate-500'}`}>
                {ramDriver}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mb-3">Outputs addressed cell byte during /MEMR strobe active-low.</p>
            <button
              type="button"
              onClick={() => toggleDriver('ram')}
              className={`w-full py-1.5 rounded-lg font-bold border transition-all ${
                ramDriver === 'ACTIVE'
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              Toggle: {ramDriver === 'ACTIVE' ? 'Disengage to Hi-Z' : 'Drive Active (0x42)'}
            </button>
          </div>

          {/* Station 3: I/O Device Driver */}
          <div className={`p-4 rounded-xl border transition-all ${ioDriver === 'ACTIVE' ? 'bg-amber-950/30 border-amber-500/50 shadow-md' : 'bg-slate-900/60 border-slate-800'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-amber-400">3. I/O PORT TRANSCEIVER</span>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${ioDriver === 'ACTIVE' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-slate-800 text-slate-500'}`}>
                {ioDriver}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mb-3">Gates peripheral input buffer onto bus during /IOR strobe.</p>
            <button
              type="button"
              onClick={() => toggleDriver('io')}
              className={`w-full py-1.5 rounded-lg font-bold border transition-all ${
                ioDriver === 'ACTIVE'
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              Toggle: {ioDriver === 'ACTIVE' ? 'Disengage to Hi-Z' : 'Drive Active (0xFF)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemBusWorkbench;
