import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Zap,
  Play,
  Pause,
  RotateCcw,
  Sliders,
  Activity
} from 'lucide-react';

export type ArchUnit =
  | 'cpu'
  | 'cu'
  | 'registers'
  | 'alu'
  | 'memory'
  | 'io'
  | 'ctrlBus'
  | 'addrBus'
  | 'dataBus';

export type BusCycleType = 'fetch' | 'read' | 'write' | 'io_out' | 'idle';

interface InteractiveArchitectureDiagramProps {
  onSelectUnit?: (unit: ArchUnit) => void;
  className?: string;
}

export const InteractiveArchitectureDiagram: React.FC<InteractiveArchitectureDiagramProps> = ({
  onSelectUnit,
  className = ''
}) => {
  const [selectedUnit, setSelectedUnit] = useState<ArchUnit>('cu');
  const [hoveredUnit, setHoveredUnit] = useState<ArchUnit | null>(null);
  const [activeCycle, setActiveCycle] = useState<BusCycleType>('fetch');
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [cycleStep, setCycleStep] = useState<number>(1); // 1, 2, 3, 4

  // Live bus values
  const [busValues, setBusValues] = useState({
    addr: '0x0010',
    data: '0x3E (MVI A)',
    memr: '0 (ACTIVE)',
    memw: '1 (INACTIVE)',
    ior: '1 (INACTIVE)',
    iow: '1 (INACTIVE)',
    aluResult: '0x0D (13)',
    pcVal: '0x0010',
    accVal: '0x05'
  });

  // Cycle state progression
  useEffect(() => {
    if (!isRunning) return;
    const stepInterval = setInterval(() => {
      setCycleStep((prev) => (prev % 4) + 1);
    }, 2800);
    return () => clearInterval(stepInterval);
  }, [isRunning, activeCycle]);

  // Update bus values based on active cycle
  useEffect(() => {
    if (activeCycle === 'fetch') {
      setBusValues({
        addr: '0x0010',
        data: '0x3E (Opcode MVI A)',
        memr: '0 (ACTIVE)',
        memw: '1 (INACTIVE)',
        ior: '1 (INACTIVE)',
        iow: '1 (INACTIVE)',
        aluResult: 'STANDBY',
        pcVal: '0x0010',
        accVal: '0x00'
      });
    } else if (activeCycle === 'read') {
      setBusValues({
        addr: '0x0011',
        data: '0x05 (Operand Data)',
        memr: '0 (ACTIVE)',
        memw: '1 (INACTIVE)',
        ior: '1 (INACTIVE)',
        iow: '1 (INACTIVE)',
        aluResult: 'STANDBY',
        pcVal: '0x0011',
        accVal: '0x05'
      });
    } else if (activeCycle === 'write') {
      setBusValues({
        addr: '0x0080 (RAM)',
        data: '0x0D (Stored Result)',
        memr: '1 (INACTIVE)',
        memw: '0 (ACTIVE)',
        ior: '1 (INACTIVE)',
        iow: '1 (INACTIVE)',
        aluResult: '0x0D',
        pcVal: '0x0015',
        accVal: '0x0D'
      });
    } else if (activeCycle === 'io_out') {
      setBusValues({
        addr: '0x0001 (Port 1)',
        data: '0x0D (7-Seg ASCII)',
        memr: '1 (INACTIVE)',
        memw: '1 (INACTIVE)',
        ior: '1 (INACTIVE)',
        iow: '0 (ACTIVE)',
        aluResult: '0x0D',
        pcVal: '0x0016',
        accVal: '0x0D'
      });
    } else {
      setBusValues({
        addr: '0x0000',
        data: 'High-Z (Floating)',
        memr: '1 (INACTIVE)',
        memw: '1 (INACTIVE)',
        ior: '1 (INACTIVE)',
        iow: '1 (INACTIVE)',
        aluResult: 'IDLE',
        pcVal: '0x0000',
        accVal: '0x00'
      });
    }
  }, [activeCycle]);

  const handleSelect = (unit: ArchUnit) => {
    setSelectedUnit(unit);
    if (onSelectUnit) onSelectUnit(unit);
  };

  const isReverseData = activeCycle === 'fetch' || activeCycle === 'read';

  // Details dictionary for clicked components
  const unitInfo: Record<
    ArchUnit,
    {
      title: string;
      category: string;
      role: string;
      keySignals: string[];
      microOps: string[];
      hardwareSpec: string;
      color: string;
    }
  > = {
    cpu: {
      title: 'Central Processing Unit (CPU)',
      category: 'Primary Processing Core',
      role: 'Coordinates all operations, executes arithmetic and logic instructions, decodes opcodes, and synchronizes memory/IO data transfers.',
      keySignals: ['SYS_CLK', 'RESET_IN', 'READY', 'HOLD', 'HLDA'],
      microOps: ['Instruction Fetch &rarr; Decode &rarr; Execute &rarr; Write-back'],
      hardwareSpec: 'Synchronous edge-triggered architecture, 4-Bit ALSU, 8-bit internal register transfer bus.',
      color: 'border-cyan-500 text-cyan-400'
    },
    cu: {
      title: 'Control Unit (CU)',
      category: 'CPU Sequencing Subsystem',
      role: 'Generates discrete time-multiplexed control strobes (T0-T5) to govern register gating, ALU function select, and memory/IO read/write lines.',
      keySignals: ['/MEMR (Memory Read)', '/MEMW (Memory Write)', '/IOR (I/O Read)', '/IOW (I/O Write)', 'T0-T5 Timing Ring'],
      microOps: ['T0: MAR &larr; PC', 'T1: MDR &larr; M[MAR], PC &larr; PC+1', 'T2: IR &larr; MDR', 'T3: Decode Opcode'],
      hardwareSpec: 'Hardwired control matrix using 3-to-8 decoder, ring counter, and combinational gating logic.',
      color: 'border-purple-500 text-purple-400'
    },
    registers: {
      title: 'Internal Registers',
      category: 'Fast Silicon Storage',
      role: 'Temporary register storage holding memory addresses, incoming instruction opcodes, computational operands, and program counter checkpoints.',
      keySignals: ['PC (Program Counter 16-bit)', 'MAR (Address Reg)', 'MDR (Data Reg)', 'IR (Instruction Reg)', 'ACC (Accumulator 8-bit)'],
      microOps: ['PC &larr; PC + 1', 'MAR &larr; Address_Bus', 'MDR &larr; Data_Bus', 'ACC &larr; ALU_Result'],
      hardwareSpec: '74LS173 / 74LS377 octal D-type edge-triggered flip-flops with 3-state output drivers.',
      color: 'border-blue-500 text-blue-400'
    },
    alu: {
      title: 'ALU & Status Flags (Z, S, CY, V)',
      category: 'Arithmetic & Logic Unit',
      role: 'Computes arithmetic addition/subtraction and bitwise logic (AND, OR, XOR, NOT, CMP), setting conditional flags in the PSW register.',
      keySignals: ['S2, S1, S0 (Op Select)', 'CIN (Carry In)', 'Flag Z (Zero)', 'Flag S (Sign)', 'Flag CY (Carry)', 'Flag V (Overflow)'],
      microOps: ['ACC &larr; ACC + MDR', 'ACC &larr; ACC - MDR', 'ACC &larr; ACC &and; MDR', 'Flag_Z &larr; ~(ACC|0)'],
      hardwareSpec: '74LS181 4-bit ALSU cascade with fast look-ahead carry generation.',
      color: 'border-sky-500 text-sky-400'
    },
    memory: {
      title: 'Memory Subsystem',
      category: 'Primary Storage',
      role: 'Stores executable binary instructions and operational data structured into linear address space accessible via Address and Data buses.',
      keySignals: ['CS (Chip Select active-low)', '/OE (Output Enable)', '/WE (Write Enable)', 'A0-A15 (Address lines)', 'D0-D7 (Data lines)'],
      microOps: ['Read: Data_Bus &larr; RAM[Address_Bus]', 'Write: RAM[Address_Bus] &larr; Data_Bus'],
      hardwareSpec: 'Static RAM (62256) + ROM (27C256) memory mapped address decoder (74LS138).',
      color: 'border-emerald-500 text-emerald-400'
    },
    io: {
      title: 'I/O Subsystem',
      category: 'Peripheral Interface',
      role: 'Interfaces the CPU with external physical peripherals (keyboards, 7-segment displays, LED matrix, serial UART communication) via I/O ports.',
      keySignals: ['/IOR (I/O Port Read)', '/IOW (I/O Port Write)', 'Port 00H (Keyboard)', 'Port 01H (7-Segment)', 'Port 02H (UART)'],
      microOps: ['IN Port &rarr; ACC &larr; Port_Data', 'OUT Port &rarr; Port_Latch &larr; ACC'],
      hardwareSpec: '8255 Programmable Peripheral Interface / 74LS374 output port latches.',
      color: 'border-amber-500 text-amber-400'
    },
    ctrlBus: {
      title: 'Control Bus (Bi-directional / Multi-drop)',
      category: 'System Tri-Bus Hierarchy',
      role: 'Transmits synchronization timing pulses and command strobes (/MEMR, /MEMW, /IOR, /IOW) to dictate read/write direction and prevent bus conflicts.',
      keySignals: ['/MEMR (0=Read RAM)', '/MEMW (0=Write RAM)', '/IOR (0=Read Port)', '/IOW (0=Write Port)', 'CLK (Oscillator)'],
      microOps: ['Control strobes asserted low on T2 clock phase, released on T3 rising edge.'],
      hardwareSpec: 'Active-low open-collector or totem-pole lines with pull-up resistors.',
      color: 'border-purple-500 text-purple-400'
    },
    addrBus: {
      title: 'Address Bus (Uni-directional)',
      category: 'System Tri-Bus Hierarchy',
      role: 'Dedicated unidirectional highway driven exclusively by the CPU (MAR or PC) to specify which memory cell or peripheral port is selected.',
      keySignals: ['A0 - A15 (16 Address Lines)', 'Address latch strobe (ALE)', 'Target space = 64KB (2^16)'],
      microOps: ['Address driven at T1: MAR &rarr; Address_Bus &rarr; Address Decoders'],
      hardwareSpec: 'Uni-directional driver buffers (74LS244 octal buffers).',
      color: 'border-cyan-500 text-cyan-400'
    },
    dataBus: {
      title: 'Data Bus (Bi-directional)',
      category: 'System Tri-Bus Hierarchy',
      role: 'High-speed 8-bit bidirectional data carrier that moves opcodes from Memory into CPU, and computational operands to/from RAM and I/O devices.',
      keySignals: ['D0 - D7 (8 Data Lines)', 'DIR (Transceiver Direction)', 'High-Z (Floating State when inactive)'],
      microOps: ['Opcode Fetch: Memory &rarr; Data Bus &rarr; MDR', 'Write: ACC &rarr; Data Bus &rarr; Memory cell'],
      hardwareSpec: '74LS245 bidirectional octal bus transceivers with high-impedance 3-state control.',
      color: 'border-emerald-500 text-emerald-400'
    }
  };

  const selectedInfo = unitInfo[selectedUnit];

  return (
    <div className={`space-y-5 ${className}`}>
      {/* ─────────────────────────────────────────────────────────────
          SIMULATOR INTERACTION TOOLBAR
      ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/90 border border-slate-800 backdrop-blur-md shadow-lg">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mr-2 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            Bus Simulation:
          </span>

          {[
            { id: 'fetch', label: '1. Opcode Fetch', color: 'hover:border-cyan-500' },
            { id: 'read', label: '2. Memory Read', color: 'hover:border-emerald-500' },
            { id: 'write', label: '3. Memory Write', color: 'hover:border-amber-500' },
            { id: 'io_out', label: '4. I/O Transfer', color: 'hover:border-indigo-500' },
            { id: 'idle', label: 'Idle / Standby', color: 'hover:border-slate-500' }
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => {
                setActiveCycle(mode.id as BusCycleType);
                if (mode.id === 'idle') setIsRunning(false);
                else setIsRunning(true);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
                activeCycle === mode.id
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                  : 'bg-slate-800/80 text-slate-300 border border-slate-700 hover:text-white ' + mode.color
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsRunning(!isRunning)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
              isRunning
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20'
                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20'
            }`}
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isRunning ? 'Pause Flow' : 'Resume Flow'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveCycle('fetch');
              setIsRunning(true);
              setSelectedUnit('cu');
            }}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white border border-slate-700 transition-colors"
            title="Reset Architecture State"
            aria-label="Reset architecture state"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          VECTOR INTERACTIVE ARCHITECTURE CANVAS (SVG)
      ───────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-slate-800 p-3 sm:p-6 shadow-2xl">
        {/* Subtle grid background */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #38bdf8 1px, transparent 0)`,
            backgroundSize: '24px 24px'
          }}
        />

        {/* Live Diagram Header Banner */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-800/80">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-slate-100 flex items-center gap-2">
              <span>Functional Units &amp; Bus Interconnection Architecture</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                Interactive Model
              </span>
              {hoveredUnit && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 animate-pulse">
                  Target: {unitInfo[hoveredUnit]?.title || hoveredUnit}
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400">
              Click on any functional unit, bus line, or subsystem to inspect active internal registers and electrical states.
            </p>
          </div>

          {/* Quick HUD Telemetry badges */}
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-cyan-400">
              ADDR: <strong className="text-white">{busValues.addr}</strong>
            </span>
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-emerald-400">
              DATA: <strong className="text-white">{busValues.data}</strong>
            </span>
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-purple-400">
              /MEMR: <strong className="text-white">{busValues.memr}</strong>
            </span>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            MAIN SVG CANVAS
        ───────────────────────────────────────────────────────────── */}
        <svg
          viewBox="0 0 960 520"
          className="w-full h-auto select-none overflow-visible"
          style={{ maxHeight: '540px' }}
        >
          <defs>
            {/* Bus Glow Filters */}
            <filter id="purpleGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <filter id="blueGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <filter id="greenGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>

            {/* Gradients */}
            <linearGradient id="cpuBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0d1b2a" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#081426" stopOpacity="0.9" />
            </linearGradient>

            <linearGradient id="boxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>

            <linearGradient id="aluGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0369a1" stopOpacity="0.4" />
            </linearGradient>

            <linearGradient id="memGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#064e3b" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#022c22" stopOpacity="0.35" />
            </linearGradient>

            <linearGradient id="ioGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#78350f" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#451a03" stopOpacity="0.35" />
            </linearGradient>

            {/* Custom Arrow Markers */}
            <marker id="arrow-purple" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#a855f7" />
            </marker>
            <marker id="arrow-blue" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#0284c7" />
            </marker>
            <marker id="arrow-green" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#10b981" />
            </marker>
          </defs>

          {/* ═════════════════════════════════════════════════════════════
              1. BUS WIRING SYSTEM (Backdrop Layer)
          ═════════════════════════════════════════════════════════════ */}

          {/* 1A. CONTROL BUS (Purple) */}
          <g
            className="cursor-pointer transition-all"
            onClick={() => handleSelect('ctrlBus')}
            onMouseEnter={() => setHoveredUnit('ctrlBus')}
            onMouseLeave={() => setHoveredUnit(null)}
          >
            {/* Outer click-target hitbox */}
            <path
              d="M 330 115 L 620 115 M 540 115 L 540 375 L 620 375"
              fill="none"
              stroke="transparent"
              strokeWidth="20"
            />
            {/* Primary Bus Trunk Line */}
            <path
              d="M 330 115 L 620 115"
              fill="none"
              stroke="#a855f7"
              strokeWidth={selectedUnit === 'ctrlBus' ? '4' : '3'}
              strokeLinecap="round"
              markerStart="url(#arrow-purple)"
              markerEnd="url(#arrow-purple)"
              className={selectedUnit === 'ctrlBus' ? 'filter drop-shadow-[0_0_8px_#a855f7]' : ''}
            />
            {/* Branch to I/O Subsystem */}
            <path
              d="M 540 115 L 540 375 L 620 375"
              fill="none"
              stroke="#a855f7"
              strokeWidth={selectedUnit === 'ctrlBus' ? '4' : '2.5'}
              strokeDasharray="4 2"
              markerEnd="url(#arrow-purple)"
              className={selectedUnit === 'ctrlBus' ? 'filter drop-shadow-[0_0_8px_#a855f7]' : ''}
            />
            {/* Animated Dashes when active */}
            <path
              d="M 330 115 L 620 115"
              fill="none"
              stroke="#f3e8ff"
              strokeWidth="2"
              strokeDasharray="6 8"
              className="opacity-70"
            >
              {isRunning && (
                <animate attributeName="stroke-dashoffset" values="28; 0" dur="1.4s" repeatCount="indefinite" />
              )}
            </path>
            {/* Bus Label Badge */}
            <rect x="420" y="92" width="105" height="18" rx="4" fill="#1e1035" stroke="#a855f7" strokeWidth="1" />
            <text x="472" y="105" fill="#e9d5ff" fontSize="10.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
              Control Bus
            </text>
          </g>

          {/* 1B. ADDRESS BUS (Sky Blue - Unidirectional from CPU) */}
          <g
            className="cursor-pointer transition-all"
            onClick={() => handleSelect('addrBus')}
            onMouseEnter={() => setHoveredUnit('addrBus')}
            onMouseLeave={() => setHoveredUnit(null)}
          >
            {/* Hitbox */}
            <path
              d="M 330 205 L 620 205 M 500 205 L 500 420 L 620 420"
              fill="none"
              stroke="transparent"
              strokeWidth="20"
            />
            {/* Main Trunk into Memory */}
            <path
              d="M 330 205 L 620 205"
              fill="none"
              stroke="#0284c7"
              strokeWidth={selectedUnit === 'addrBus' ? '5' : '3.5'}
              strokeLinecap="round"
              markerEnd="url(#arrow-blue)"
              className={selectedUnit === 'addrBus' ? 'filter drop-shadow-[0_0_8px_#38bdf8]' : ''}
            />
            {/* Branch to I/O Subsystem */}
            <path
              d="M 500 205 L 500 420 L 620 420"
              fill="none"
              stroke="#0284c7"
              strokeWidth={selectedUnit === 'addrBus' ? '4' : '3'}
              strokeLinecap="round"
              markerEnd="url(#arrow-blue)"
              className={selectedUnit === 'addrBus' ? 'filter drop-shadow-[0_0_8px_#38bdf8]' : ''}
            />
            {/* Animated Dashes */}
            <path
              d="M 330 205 L 620 205 M 500 205 L 500 420 L 620 420"
              fill="none"
              stroke="#bae6fd"
              strokeWidth="2"
              strokeDasharray="6 8"
              className="opacity-70"
            >
              {isRunning && (
                <animate attributeName="stroke-dashoffset" values="28; 0" dur="1.4s" repeatCount="indefinite" />
              )}
            </path>
            {/* Bus Label Badge */}
            <rect x="420" y="182" width="105" height="18" rx="4" fill="#082f49" stroke="#0284c7" strokeWidth="1" />
            <text x="472" y="195" fill="#bae6fd" fontSize="10.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
              Address Bus &rarr;
            </text>
          </g>

          {/* 1C. DATA BUS (Emerald Green - Bi-directional) */}
          <g
            className="cursor-pointer transition-all"
            onClick={() => handleSelect('dataBus')}
            onMouseEnter={() => setHoveredUnit('dataBus')}
            onMouseLeave={() => setHoveredUnit(null)}
          >
            {/* Hitbox */}
            <path
              d="M 330 315 L 620 315 M 460 315 L 460 465 L 620 465"
              fill="none"
              stroke="transparent"
              strokeWidth="20"
            />
            {/* Primary Trunk */}
            <path
              d="M 330 315 L 620 315"
              fill="none"
              stroke="#10b981"
              strokeWidth={selectedUnit === 'dataBus' ? '5' : '3.5'}
              strokeLinecap="round"
              markerStart="url(#arrow-green)"
              markerEnd="url(#arrow-green)"
              className={selectedUnit === 'dataBus' ? 'filter drop-shadow-[0_0_8px_#34d399]' : ''}
            />
            {/* Branch to I/O Subsystem */}
            <path
              d="M 460 315 L 460 465 L 620 465"
              fill="none"
              stroke="#10b981"
              strokeWidth={selectedUnit === 'dataBus' ? '4' : '3'}
              strokeLinecap="round"
              markerStart="url(#arrow-green)"
              markerEnd="url(#arrow-green)"
              className={selectedUnit === 'dataBus' ? 'filter drop-shadow-[0_0_8px_#34d399]' : ''}
            />
            {/* Animated Dashes */}
            <path
              d="M 330 315 L 620 315 M 460 315 L 460 465 L 620 465"
              fill="none"
              stroke="#a7f3d0"
              strokeWidth="2"
              strokeDasharray="6 8"
              className="opacity-70"
            >
              {isRunning && (
                <animate
                  attributeName="stroke-dashoffset"
                  values={isReverseData ? "0; 28" : "28; 0"}
                  dur="1.4s"
                  repeatCount="indefinite"
                />
              )}
            </path>
            {/* Bus Label Badge */}
            <rect x="380" y="292" width="180" height="18" rx="4" fill="#064e3b" stroke="#10b981" strokeWidth="1" />
            <text x="470" y="305" fill="#a7f3d0" fontSize="10.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
              Data Bus (Bi-directional)
            </text>
          </g>

          {/* ═════════════════════════════════════════════════════════════
              DYNAMIC ANIMATED BUS PACKETS (Native Hardware Accelerated SVG)
          ═════════════════════════════════════════════════════════════ */}
          {isRunning && (
            <g className="pointer-events-none">
              {/* Address Packet: moves smoothly Left to Right */}
              <circle cy="205" r="4.5" fill="#38bdf8" filter="url(#blueGlow)">
                <animate attributeName="cx" values="330; 620" dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0; 1; 1; 0" keyTimes="0; 0.1; 0.9; 1" dur="2.4s" repeatCount="indefinite" />
              </circle>
              {/* Address Branch to I/O */}
              <circle r="3.5" fill="#38bdf8" filter="url(#blueGlow)">
                <animate attributeName="cx" values="500; 500; 620" keyTimes="0; 0.6; 1" dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="cy" values="205; 420; 420" keyTimes="0; 0.6; 1" dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0; 1; 1; 0" keyTimes="0; 0.1; 0.9; 1" dur="2.4s" repeatCount="indefinite" />
              </circle>

              {/* Data Packet: direction depends on Cycle (Fetch/Read vs Write) */}
              <circle cy="315" r="5" fill="#34d399" filter="url(#greenGlow)">
                <animate
                  attributeName="cx"
                  values={isReverseData ? "620; 330" : "330; 620"}
                  dur="2s"
                  repeatCount="indefinite"
                />
                <animate attributeName="opacity" values="0; 1; 1; 0" keyTimes="0; 0.1; 0.9; 1" dur="2s" repeatCount="indefinite" />
              </circle>

              {/* Data Branch to I/O */}
              <circle r="4" fill="#34d399" filter="url(#greenGlow)">
                <animate
                  attributeName="cx"
                  values={isReverseData ? "620; 460; 460" : "460; 460; 620"}
                  keyTimes="0; 0.5; 1"
                  dur="2s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="cy"
                  values={isReverseData ? "465; 465; 315" : "315; 465; 465"}
                  keyTimes="0; 0.5; 1"
                  dur="2s"
                  repeatCount="indefinite"
                />
                <animate attributeName="opacity" values="0; 1; 1; 0" keyTimes="0; 0.1; 0.9; 1" dur="2s" repeatCount="indefinite" />
              </circle>

              {/* Control Pulse: bidirectional pulsing packet */}
              <circle cy="115" r="4.5" fill="#c084fc" filter="url(#purpleGlow)">
                <animate attributeName="cx" values="330; 620; 330" dur="2.8s" repeatCount="indefinite" />
              </circle>
            </g>
          )}

          {/* ═════════════════════════════════════════════════════════════
              2. CENTRAL PROCESSING UNIT (CPU) CONTAINER (Left Side)
          ═════════════════════════════════════════════════════════════ */}
          <g
            className="cursor-pointer group"
            onClick={() => handleSelect('cpu')}
            onMouseEnter={() => setHoveredUnit('cpu')}
            onMouseLeave={() => setHoveredUnit(null)}
          >
            {/* CPU Boundary Box with dashed border matching diagram */}
            <rect
              x="30"
              y="25"
              width="310"
              height="470"
              rx="18"
              fill="url(#cpuBgGrad)"
              stroke="#0284c7"
              strokeWidth={selectedUnit === 'cpu' ? '3' : '2'}
              strokeDasharray="8 6"
              className="transition-all duration-300"
            />
            {/* CPU Header Label */}
            <text
              x="185"
              y="58"
              fill="#38bdf8"
              fontSize="14"
              fontFamily="sans-serif"
              fontWeight="800"
              letterSpacing="1"
              textAnchor="middle"
            >
              CENTRAL PROCESSING UNIT (CPU)
            </text>
          </g>

          {/* 2A. CONTROL UNIT (CU) BOX */}
          <g
            className="cursor-pointer transition-transform duration-200"
            onClick={(e) => {
              e.stopPropagation();
              handleSelect('cu');
            }}
            onMouseEnter={() => setHoveredUnit('cu')}
            onMouseLeave={() => setHoveredUnit(null)}
          >
            <rect
              x="50"
              y="80"
              width="270"
              height="80"
              rx="10"
              fill={selectedUnit === 'cu' ? '#1e1b4b' : '#0f172a'}
              stroke={selectedUnit === 'cu' ? '#a855f7' : '#38bdf8'}
              strokeWidth={selectedUnit === 'cu' ? '2.5' : '1.5'}
              className="shadow-lg transition-all"
            />
            <text x="185" y="112" fill="#ffffff" fontSize="13" fontWeight="bold" textAnchor="middle">
              Control Unit (CU)
            </text>
            <text x="185" y="134" fill="#94a3b8" fontSize="10.5" fontFamily="monospace" textAnchor="middle">
              [Timing, Decoders, Sequencer]
            </text>
            {selectedUnit === 'cu' && (
              <circle cx="65" cy="95" r="4" fill="#a855f7" className="animate-ping" />
            )}
          </g>

          {/* 2B. INTERNAL REGISTERS BOX */}
          <g
            className="cursor-pointer transition-transform duration-200"
            onClick={(e) => {
              e.stopPropagation();
              handleSelect('registers');
            }}
            onMouseEnter={() => setHoveredUnit('registers')}
            onMouseLeave={() => setHoveredUnit(null)}
          >
            <rect
              x="50"
              y="180"
              width="270"
              height="85"
              rx="10"
              fill={selectedUnit === 'registers' ? '#0c2847' : '#0f172a'}
              stroke={selectedUnit === 'registers' ? '#38bdf8' : '#38bdf8'}
              strokeWidth={selectedUnit === 'registers' ? '2.5' : '1.5'}
              className="shadow-lg transition-all"
            />
            <text x="185" y="213" fill="#ffffff" fontSize="13" fontWeight="bold" textAnchor="middle">
              Internal Registers
            </text>
            <text x="185" y="235" fill="#94a3b8" fontSize="10" fontFamily="monospace" textAnchor="middle">
              [PC, IR, MAR, MDR, ACC, GP Regs]
            </text>
            {/* Live register mini-badges inside box */}
            <g transform="translate(65, 246)" fontSize="8.5" fontFamily="monospace">
              <text x="0" y="8" fill="#38bdf8">PC: {busValues.pcVal}</text>
              <text x="120" y="8" fill="#34d399">ACC: {busValues.accVal}</text>
            </g>
            {selectedUnit === 'registers' && (
              <circle cx="65" cy="195" r="4" fill="#38bdf8" className="animate-ping" />
            )}
          </g>

          {/* 2C. ALU & STATUS FLAGS (Authentic Trapezoid Shape) */}
          <g
            className="cursor-pointer transition-transform duration-200"
            onClick={(e) => {
              e.stopPropagation();
              handleSelect('alu');
            }}
            onMouseEnter={() => setHoveredUnit('alu')}
            onMouseLeave={() => setHoveredUnit(null)}
          >
            {/* Classic ALU Trapezoid Polygon with top V-notch */}
            <polygon
              points="55,360 155,360 170,385 200,385 215,360 315,360 280,455 90,455"
              fill={selectedUnit === 'alu' ? '#034a75' : 'url(#aluGrad)'}
              stroke={selectedUnit === 'alu' ? '#38bdf8' : '#0284c7'}
              strokeWidth={selectedUnit === 'alu' ? '2.5' : '1.8'}
              className="shadow-xl transition-all"
            />
            <text x="185" y="415" fill="#ffffff" fontSize="12.5" fontWeight="bold" textAnchor="middle">
              ALU &amp; Status Flags (Z, S, CY, V)
            </text>
            <text x="185" y="435" fill="#bae6fd" fontSize="9.5" fontFamily="monospace" textAnchor="middle">
              Result: {busValues.aluResult} &bull; Flags [Z:0 S:0 CY:0 V:0]
            </text>
            {selectedUnit === 'alu' && (
              <circle cx="100" cy="380" r="4" fill="#38bdf8" className="animate-ping" />
            )}
          </g>

          {/* ═════════════════════════════════════════════════════════════
              3. MEMORY SUBSYSTEM (Top Right)
          ═════════════════════════════════════════════════════════════ */}
          <g
            className="cursor-pointer transition-transform duration-200"
            onClick={() => handleSelect('memory')}
            onMouseEnter={() => setHoveredUnit('memory')}
            onMouseLeave={() => setHoveredUnit(null)}
          >
            <rect
              x="620"
              y="60"
              width="310"
              height="185"
              rx="12"
              fill="url(#memGrad)"
              stroke={selectedUnit === 'memory' ? '#34d399' : '#059669'}
              strokeWidth={selectedUnit === 'memory' ? '2.5' : '1.8'}
              className="shadow-xl transition-all"
            />
            {/* Header */}
            <rect x="620" y="60" width="310" height="38" rx="12" fill="#064e3b" fillOpacity="0.4" />
            <text x="775" y="85" fill="#34d399" fontSize="13.5" fontWeight="bold" letterSpacing="0.5" textAnchor="middle">
              MEMORY SUBSYSTEM
            </text>

            {/* Content List */}
            <g transform="translate(650, 118)" fontSize="11" fill="#cbd5e1" fontFamily="sans-serif">
              <text x="0" y="0">&bull; Primary RAM / ROM (256 Bytes)</text>
              <text x="0" y="24">&bull; Instruction &amp; Data Cache (Direct)</text>
              <text x="0" y="48">&bull; Memory Address Map (00H - FFH)</text>
            </g>

            {/* Status Footer */}
            <g transform="translate(650, 205)" fontSize="9.5" fontFamily="monospace" fill="#6ee7b7">
              <text x="0" y="15">State: {activeCycle === 'fetch' ? 'READING OPCODE' : activeCycle === 'write' ? 'LATCHING WRITE' : 'READY'}</text>
            </g>

            {selectedUnit === 'memory' && (
              <circle cx="635" cy="75" r="4" fill="#34d399" className="animate-ping" />
            )}
          </g>

          {/* ═════════════════════════════════════════════════════════════
              4. I/O SUBSYSTEM (Bottom Right)
          ═════════════════════════════════════════════════════════════ */}
          <g
            className="cursor-pointer transition-transform duration-200"
            onClick={() => handleSelect('io')}
            onMouseEnter={() => setHoveredUnit('io')}
            onMouseLeave={() => setHoveredUnit(null)}
          >
            <rect
              x="620"
              y="290"
              width="310"
              height="185"
              rx="12"
              fill="url(#ioGrad)"
              stroke={selectedUnit === 'io' ? '#fbbf24' : '#d97706'}
              strokeWidth={selectedUnit === 'io' ? '2.5' : '1.8'}
              className="shadow-xl transition-all"
            />
            {/* Header */}
            <rect x="620" y="290" width="310" height="38" rx="12" fill="#78350f" fillOpacity="0.4" />
            <text x="775" y="315" fill="#f59e0b" fontSize="13.5" fontWeight="bold" letterSpacing="0.5" textAnchor="middle">
              I/O SUBSYSTEM
            </text>

            {/* Content List */}
            <g transform="translate(650, 348)" fontSize="11" fill="#cbd5e1" fontFamily="sans-serif">
              <text x="0" y="0">&bull; Keyboard, Display Interface (Port 00H)</text>
              <text x="0" y="24">&bull; Serial / Parallel Ports (UART Port 02H)</text>
              <text x="0" y="48">&bull; Device Controllers &amp; Output Latch (Port 01H)</text>
            </g>

            {/* Status Footer */}
            <g transform="translate(650, 435)" fontSize="9.5" fontFamily="monospace" fill="#fcd34d">
              <text x="0" y="15">State: {activeCycle === 'io_out' ? 'PORT 01H ACTIVE (7-SEG OUT)' : 'STANDBY'}</text>
            </g>

            {selectedUnit === 'io' && (
              <circle cx="635" cy="305" r="4" fill="#f59e0b" className="animate-ping" />
            )}
          </g>

          {/* ═════════════════════════════════════════════════════════════
              5. BOTTOM INFORMATION FLOW BANNER
          ═════════════════════════════════════════════════════════════ */}
          <g transform="translate(30, 495)">
            <text x="450" y="14" fill="#94a3b8" fontSize="10" fontStyle="italic" textAnchor="middle">
              Information Flow: Instructions &amp; Data fetched via Bus | Instructions decoded by CU | ALU computes results | Results stored in Regs/Memory
            </text>
          </g>
        </svg>

        {/* ─────────────────────────────────────────────────────────────
            ACTIVE CYCLE STEP-BY-STEP PROGRESS BAR
        ───────────────────────────────────────────────────────────── */}
        <div className="mt-4 pt-3 border-t border-slate-800/80">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs font-mono">
            {[
              {
                step: 1,
                title: '1. Bus Address Strobe',
                desc: 'PC/MAR gates address onto Address Bus'
              },
              {
                step: 2,
                title: '2. Control Line Assert',
                desc: '/MEMR or /MEMW pulse triggers device'
              },
              {
                step: 3,
                title: '3. Data Bus Transfer',
                desc: 'Byte transfers between CPU and Memory/IO'
              },
              {
                step: 4,
                title: '4. Latch & Increment',
                desc: 'Destination latches value, PC auto-increments'
              }
            ].map((s) => (
              <div
                key={s.step}
                className={`p-2.5 rounded-xl border transition-all ${
                  cycleStep === s.step
                    ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-300 shadow-md shadow-cyan-500/10'
                    : 'bg-slate-900/60 border-slate-800/80 text-slate-500'
                }`}
              >
                <div className="font-bold flex items-center justify-between mb-1">
                  <span>{s.title}</span>
                  {cycleStep === s.step && (
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                  )}
                </div>
                <div className="text-[11px] text-slate-400">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          INTERACTIVE UNIT INSPECTOR & LIVE SIGNALS CARD
      ───────────────────────────────────────────────────────────── */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold">
              <Zap className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-base font-bold text-slate-100">{selectedInfo.title}</h4>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-cyan-400 border border-slate-700">
                  {selectedInfo.category}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{selectedInfo.role}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-mono">Click to test:</span>
            <button
              type="button"
              onClick={() => {
                // Trigger quick cycle based on selected unit
                if (selectedUnit === 'memory') setActiveCycle('read');
                else if (selectedUnit === 'io') setActiveCycle('io_out');
                else if (selectedUnit === 'alu') setActiveCycle('write');
                else setActiveCycle('fetch');
                setIsRunning(true);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 transition-all flex items-center gap-1.5"
            >
              <Play className="w-3 h-3" />
              <span>Stimulate Unit</span>
            </button>
          </div>
        </div>

        {/* Detailed Breakdown Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
          {/* Hardware Signals */}
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="text-cyan-400 font-bold mb-2 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              <span>Active Control &amp; Data Pins</span>
            </div>
            <ul className="space-y-1 text-slate-300 text-[11px]">
              {selectedInfo.keySignals.map((sig, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span>{sig}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* RTL Micro-Operations */}
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="text-emerald-400 font-bold mb-2 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              <span>RTL Micro-Operations</span>
            </div>
            <ul className="space-y-1 text-slate-300 text-[11px]">
              {selectedInfo.microOps.map((op, i) => (
                <li key={i} className="flex items-center gap-2" dangerouslySetInnerHTML={{ __html: `&bull; ${op}` }} />
              ))}
            </ul>
          </div>

          {/* Hardware Spec */}
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="text-purple-400 font-bold mb-2 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" />
              <span>Digital IC Implementation</span>
            </div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              {selectedInfo.hardwareSpec}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveArchitectureDiagram;
