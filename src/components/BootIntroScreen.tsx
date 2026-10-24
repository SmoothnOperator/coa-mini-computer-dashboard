import React, { useState, useEffect } from 'react';
import { soundFX } from '../utils/audioFX';
import { Terminal, Cpu, Zap, ArrowRight, Activity } from 'lucide-react';

interface BootIntroScreenProps {
  onComplete: () => void;
  isSoundEnabled?: boolean;
}

const BOOT_LOGS = [
  { step: '01', title: 'POWER RAILS STABILIZATION', detail: 'VCC 5.02V | GND 0.00V | Thermal Jitter Normal', status: 'OK' },
  { step: '02', title: 'SILICON MICRO-CORE INIT', detail: '8-bit Micro-architecture Registers [A, B, C, D, H, L] Flushed', status: 'READY' },
  { step: '03', title: 'TRI-STATE COMMON BUS CALIBRATION', detail: 'Multiplexed Address/Data Bus (AD0-AD7) Synchronized', status: 'ENGAGED' },
  { step: '04', title: 'CLOCK GENERATOR LOCK-IN', detail: 'Quartz Crystal Phase Locked @ 3.072 MHz (Duty Cycle 50%)', status: 'LOCKED' },
  { step: '05', title: 'MINI COMPUTER SYSTEM 25ESCS04', detail: 'All 12 Interactive Simulators & Logic Probes Armed', status: 'ONLINE' }
];

export const BootIntroScreen: React.FC<BootIntroScreenProps> = ({
  onComplete,
  isSoundEnabled = false
}) => {
  const [progress, setProgress] = useState<number>(0);
  const [currentLogIndex, setCurrentLogIndex] = useState<number>(0);
  const [frequency, setFrequency] = useState<number>(0.0);
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);
  const [hexMemory, setHexMemory] = useState<string[]>(['0x0000', '0x10A4', '0x8085', '0xFC00']);

  // Handle skip or finish
  const handleExit = () => {
    if (isFadingOut) return;
    setIsFadingOut(true);
    if (isSoundEnabled) {
      soundFX.playBoot();
    }
    setTimeout(() => {
      onComplete();
    }, 600);
  };

  // Keyboard shortcut listener for immediate skip (Space, Enter, Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['Space', 'Enter', 'Escape'].includes(e.code) || e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        handleExit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFadingOut]);

  // Main Boot Sequence Progression
  useEffect(() => {
    const totalDuration = 3200; // 3.2 seconds
    const intervalTime = 40;
    const increment = 100 / (totalDuration / intervalTime);

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(prev + increment, 100);
        
        // Update frequency indicator
        const targetFreq = (next / 100) * 3.072;
        setFrequency(Number(targetFreq.toFixed(3)));

        // Update active log index based on percentage
        const nextLogIndex = Math.min(Math.floor((next / 100) * BOOT_LOGS.length), BOOT_LOGS.length - 1);
        setCurrentLogIndex(nextLogIndex);

        // Update streaming hex memory addresses
        if (Math.random() > 0.4) {
          const randomHex = () => '0x' + Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
          setHexMemory([randomHex(), randomHex(), '0x8085', randomHex()]);
        }

        if (next >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            handleExit();
          }, 450);
        }
        return next;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[1000] flex flex-col items-center justify-between p-6 sm:p-10 select-none overflow-hidden bg-[#050811] transition-all duration-700 ease-out ${
        isFadingOut ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* 1. Cyber Circuit Ambient Background & Grid */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Radial Gradients */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-tr from-cyan-500/15 via-indigo-600/10 to-teal-400/15 rounded-full blur-[120px] animate-pulse-glow" />
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />

        {/* Cyber Digital Matrix Grid */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(56, 189, 248, 0.15) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(56, 189, 248, 0.15) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px'
          }}
        />

        {/* Scanline Sweep Shimmer */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/[0.04] to-transparent h-48 animate-pulse pointer-events-none" />
      </div>

      {/* 2. Top Header HUD with Post Status */}
      <header className="relative z-10 w-full max-w-5xl flex items-center justify-between border-b border-cyan-500/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
          <div className="font-mono text-xs text-cyan-400 tracking-wider uppercase font-semibold flex items-center gap-2">
            <span>MICRO_BOOTLOADER // POST_v3.2</span>
            <span className="hidden sm:inline text-slate-500">|</span>
            <span className="hidden sm:inline text-slate-400">ARCH: 8085 DUAL-BUS</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right font-mono text-xs">
            <span className="text-slate-500">FREQ_CLK: </span>
            <span className="text-cyan-300 font-bold">{frequency.toFixed(3)} MHz</span>
          </div>
          <button
            onClick={handleExit}
            className="px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-slate-800/80 hover:bg-cyan-950/80 text-cyan-300 hover:text-cyan-200 border border-cyan-500/30 hover:border-cyan-400 transition-all flex items-center gap-1.5 shadow-lg group"
          >
            <span>SKIP INTRO</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </header>

      {/* 3. Centerpiece: Grand Animated Holographic Microprocessor Logo */}
      <main className="relative z-10 flex flex-col items-center justify-center my-auto w-full max-w-2xl text-center">
        {/* Microprocessor Graphic Wrapper */}
        <div className="relative w-52 h-52 sm:w-64 sm:h-64 flex items-center justify-center">
          {/* Radial Shockwave Halo */}
          <div className="absolute inset-0 rounded-full bg-cyan-500/20 blur-2xl animate-pulse" />

          {/* SVG Microprocessor Logo Graphic */}
          <svg viewBox="0 0 200 200" className="w-full h-full relative z-10 overflow-visible drop-shadow-[0_0_35px_rgba(6,182,212,0.4)]">
            <defs>
              <linearGradient id="bootChipGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="40%" stopColor="#4338ca" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>

              <linearGradient id="bootTraceGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>

              <linearGradient id="goldPinRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#a78bfa" />
              </linearGradient>

              <filter id="superGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Orbit 1: Outer Rotating Ring with Quantum Bus Nodes */}
            <g className="origin-center animate-spin-slow">
              <circle
                cx="100"
                cy="100"
                r="92"
                fill="none"
                stroke="url(#bootTraceGrad)"
                strokeWidth="1.5"
                strokeDasharray="18 12 8 12"
                className="opacity-75"
              />
              <circle cx="100" cy="8" r="4" fill="#38bdf8" filter="url(#superGlow)" />
              <circle cx="192" cy="100" r="3.5" fill="#818cf8" filter="url(#superGlow)" />
              <circle cx="100" cy="192" r="4" fill="#34d399" filter="url(#superGlow)" />
              <circle cx="8" cy="100" r="3.5" fill="#22d3ee" filter="url(#superGlow)" />
            </g>

            {/* Orbit 2: Counter-Rotating Ring with Clock Ticks */}
            <g className="origin-center animate-spin-reverse-slow">
              <circle
                cx="100"
                cy="100"
                r="78"
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="1"
                strokeDasharray="4 8"
                className="opacity-60"
              />
              {/* Hex Bus Coordinates on Ring */}
              <circle cx="100" cy="22" r="2.5" fill="#38bdf8" />
              <circle cx="178" cy="100" r="2.5" fill="#818cf8" />
              <circle cx="100" cy="178" r="2.5" fill="#38bdf8" />
              <circle cx="22" cy="100" r="2.5" fill="#818cf8" />
            </g>

            {/* Microprocessor External Bus Pins (Top, Bottom, Left, Right) */}
            <g stroke="url(#goldPinRing)" strokeWidth="2" strokeLinecap="round" className="opacity-90">
              {/* Top Pins */}
              <line x1="75" y1="52" x2="75" y2="38" />
              <line x1="88" y1="52" x2="88" y2="34" />
              <line x1="100" y1="52" x2="100" y2="30" />
              <line x1="112" y1="52" x2="112" y2="34" />
              <line x1="125" y1="52" x2="125" y2="38" />

              {/* Bottom Pins */}
              <line x1="75" y1="148" x2="75" y2="162" />
              <line x1="88" y1="148" x2="88" y2="166" />
              <line x1="100" y1="148" x2="100" y2="170" />
              <line x1="112" y1="148" x2="112" y2="166" />
              <line x1="125" y1="148" x2="125" y2="162" />

              {/* Left Pins */}
              <line x1="52" y1="75" x2="38" y2="75" />
              <line x1="52" y1="88" x2="34" y2="88" />
              <line x1="52" y1="100" x2="30" y2="100" />
              <line x1="52" y1="112" x2="34" y2="112" />
              <line x1="52" y1="125" x2="38" y2="125" />

              {/* Right Pins */}
              <line x1="148" y1="75" x2="162" y2="75" />
              <line x1="148" y1="88" x2="166" y2="88" />
              <line x1="148" y1="100" x2="170" y2="100" />
              <line x1="148" y1="112" x2="166" y2="112" />
              <line x1="148" y1="125" x2="162" y2="125" />
            </g>

            {/* Ceramic Silicon Package Body */}
            <rect
              x="52"
              y="52"
              width="96"
              height="96"
              rx="20"
              fill="#080e1d"
              stroke="url(#bootChipGrad)"
              strokeWidth="2.5"
              className="drop-shadow-2xl"
            />

            {/* Laser Notch & Alignment Index */}
            <circle cx="66" cy="66" r="3.5" fill="#38bdf8" />
            <text x="64" y="68" fontSize="5" fill="#0369a1" fontWeight="bold">1</text>

            {/* Inner Silicon Die Layer with Breathing Pulsation */}
            <rect
              x="68"
              y="68"
              width="64"
              height="64"
              rx="12"
              fill="url(#bootChipGrad)"
              className="animate-chip-breathe opacity-95"
            />

            {/* Internal Micro-Traces (ALSU & Control Unit Buses) */}
            <g stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" className="opacity-80">
              <path d="M 76 84 L 88 84 L 88 92 M 124 84 L 112 84 L 112 92" />
              <path d="M 76 116 L 88 116 L 88 108 M 124 116 L 112 116 L 112 108" />
            </g>

            {/* Central Microprocessor Core (ALSU Matrix) */}
            <rect
              x="90"
              y="90"
              width="20"
              height="20"
              rx="4"
              fill="#ffffff"
              className="drop-shadow-md"
            />
            <circle cx="100" cy="100" r="5" fill="#0284c7" />

            {/* Live Clock Blinker LED */}
            <g transform="translate(124, 66)">
              <circle cx="0" cy="0" r="4" fill="#10b981" className="animate-ping opacity-85" />
              <circle cx="0" cy="0" r="2.5" fill="#34d399" />
            </g>
          </svg>

          {/* Floating Memory Hex Coordinates (Flashing) */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-mono text-cyan-400 bg-slate-900/90 border border-cyan-500/40 shadow-lg">
            ADDR: {hexMemory[0]}
          </div>
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-mono text-indigo-400 bg-slate-900/90 border border-indigo-500/40 shadow-lg">
            OPCODE: {hexMemory[2]}
          </div>
        </div>

        {/* Title & Micro-system Identity */}
        <div className="mt-8 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-bold tracking-wide">
            <Cpu className="w-3.5 h-3.5 text-cyan-400 animate-spin-slow" />
            <span>COURSE 25ESCS04 &bull; COMPUTER ORGANIZATION &amp; ARCHITECTURE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white uppercase">
            <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
              MINI COMPUTER SYSTEM
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-400 font-mono">
            B.Tech CSE (Blockchain Technology) &bull; Experiential Learning Simulation Suite
          </p>
        </div>

        {/* Telemetry Log Sequence Console */}
        <div className="mt-6 w-full max-w-lg bg-slate-950/80 rounded-xl p-3 border border-cyan-500/20 backdrop-blur-md shadow-2xl text-left font-mono">
          <div className="flex items-center justify-between text-[11px] text-slate-500 border-b border-slate-800 pb-1.5 mb-2">
            <span className="flex items-center gap-1.5 text-cyan-400 font-semibold">
              <Terminal className="w-3.5 h-3.5" />
              SYSTEM DIAGNOSTIC TELEMETRY
            </span>
            <span className="text-emerald-400 flex items-center gap-1">
              <Activity className="w-3 h-3 animate-pulse" />
              CYCLE: {Math.floor(progress * 10.42)}
            </span>
          </div>

          <div className="space-y-1.5 min-h-[58px]">
            {BOOT_LOGS.slice(0, currentLogIndex + 1).map((log, idx) => (
              <div
                key={log.step}
                className={`flex items-start justify-between text-xs transition-opacity duration-300 ${
                  idx === currentLogIndex ? 'text-cyan-300 font-medium' : 'text-slate-400 opacity-60'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span className="text-cyan-500 font-bold">[{log.step}]</span>
                  <span className="truncate">{log.title}</span>
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  {log.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* 4. Bottom Progress Bar & Launch Trigger */}
      <footer className="relative z-10 w-full max-w-xl flex flex-col items-center gap-3">
        {/* Progress Bar Container */}
        <div className="w-full space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>CORE BOOT PROGRESS</span>
            </span>
            <span className="text-cyan-400 font-bold">{Math.round(progress)}%</span>
          </div>

          {/* Glowing Track */}
          <div className="relative h-2 w-full bg-slate-900/90 rounded-full overflow-hidden border border-cyan-500/25">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-sky-400 to-indigo-500 transition-all duration-75 relative rounded-full shadow-[0_0_12px_rgba(6,182,212,0.8)]"
              style={{ width: `${progress}%` }}
            >
              {/* Leading Sparkle Dot */}
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-white rounded-full shadow-[0_0_8px_#ffffff]" />
            </div>
          </div>
        </div>

        {/* Enter System Prompt */}
        <button
          onClick={handleExit}
          className="mt-1 px-6 py-2.5 rounded-xl font-mono text-xs font-bold bg-gradient-to-r from-cyan-500 hover:from-cyan-400 to-blue-600 hover:to-blue-500 text-slate-950 hover:text-black shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_30px_rgba(6,182,212,0.6)] transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
        >
          <span>{progress >= 100 ? 'LAUNCH WORKBENCH' : 'ENTER WORKBENCH'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <p className="text-[11px] font-mono text-slate-500">
          Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">Space</kbd>, <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">Enter</kbd>, or <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">Esc</kbd> to enter immediately
        </p>
      </footer>
    </div>
  );
};
