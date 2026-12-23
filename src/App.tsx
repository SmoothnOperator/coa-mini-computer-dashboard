import React, { useState, useEffect } from 'react';
import { AnimatedLogo } from './components/AnimatedLogo';
import { BootIntroScreen } from './components/BootIntroScreen';
import { PersonAnimatedLogo } from './components/PersonAnimatedLogo';
import { AnimatedProjectArtifacts } from './components/AnimatedProjectArtifacts';
import { AnimatedProjectAim } from './components/AnimatedProjectAim';
import { InteractiveArchitectureDiagram } from './components/InteractiveArchitectureDiagram';
import { SystemBusWorkbench } from './components/SystemBusWorkbench';
import { InteractiveKMapDiagram } from './components/InteractiveKMapDiagram';
import { CanonicalTruthTable } from './components/CanonicalTruthTable';
import { InteractiveGatesDiagram } from './components/InteractiveGatesDiagram';
import { InteractiveEncoderDemuxDiagram } from './components/InteractiveEncoderDemuxDiagram';
import { InteractiveParityDiagram } from './components/InteractiveParityDiagram';
import { BinaryDataWorkbench } from './components/BinaryDataWorkbench';
import { RTLAndALSUWorkbench } from './components/RTLAndALSUWorkbench';
import { InteractiveRTLBusDiagram } from './components/InteractiveRTLBusDiagram';
import { InteractiveALSUDiagram } from './components/InteractiveALSUDiagram';
import { Microprocessor8085Workbench } from './components/Microprocessor8085Workbench';
import { Interactive8085TraceDiagram } from './components/Interactive8085TraceDiagram';
import { IntegratedMiniComputerWorkbench } from './components/IntegratedMiniComputerWorkbench';
import { InteractiveMiniComputerDiagram } from './components/InteractiveMiniComputerDiagram';
import { AssemblyPlayground8085 } from './components/AssemblyPlayground8085';
import { AnimatedReflectionsAttainment } from './components/AnimatedReflectionsAttainment';
import { CyberMatrixBackground } from './components/CyberMatrixBackground';
import { LogicAnalyzerScope } from './components/LogicAnalyzerScope';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { soundFX } from './utils/audioFX';
import {
  Cpu,
  Server,
  Layers,
  Shield,
  RotateCcw,
  FileText,
  Terminal,
  Binary,
  Code,
  Code2,
  Sun,
  Moon,
  Sliders,
  Award,
  Users,
  Activity,
  Sparkles,
  Command,
  Zap,
  CheckCircle2,
  ArrowRight,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';

interface TelemetryTickerProps {
  globalCycleCount: number;
  onOpenCommandPalette: () => void;
  isDarkMode: boolean;
}

const TelemetryTicker = React.memo<TelemetryTickerProps>(({ globalCycleCount, onOpenCommandPalette, isDarkMode }) => {
  const [voltage, setVoltage] = useState<number>(5.01);
  const [temperature, setTemperature] = useState<number>(38.4);

  useEffect(() => {
    const timer = setInterval(() => {
      setVoltage(5.0 + (Math.random() * 0.06 - 0.03));
      setTemperature(38.2 + (Math.random() * 0.8 - 0.4));
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`${isDarkMode ? 'bg-[#050811]/90 border-slate-800/80 text-slate-400' : 'bg-white/95 border-slate-200 text-slate-600 shadow-xs'} border-b px-4 lg:px-8 py-1.5 text-[11px] font-mono select-none overflow-x-auto scrollbar-none transition-colors`}>
      <div className="max-w-[1700px] mx-auto flex items-center justify-between gap-6 min-w-max">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span>LOGIC STATE: ONLINE</span>
          </span>

          <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>
            NOMINAL CLOCK: <strong className="text-cyan-400">3.072 MHz (8085)</strong>
          </span>

          <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>
            VCC SUPPLY: <strong className="text-emerald-400">{voltage.toFixed(2)}V</strong>
          </span>

          <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>
            DIE TEMP: <strong className="text-amber-400">{temperature.toFixed(1)}°C</strong>
          </span>

          <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>
            BUS ARBITRATION: <strong className="text-indigo-400">HI-Z TRANSIENT SAFE</strong>
          </span>

          <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>
            ACCUMULATED CYCLES: <strong className={isDarkMode ? 'text-white' : 'text-slate-900'}>#{globalCycleCount}</strong>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className={`text-[10px] flex items-center gap-1 border px-2 py-0.5 rounded transition-colors ${
              isDarkMode
                ? 'text-slate-400 hover:text-cyan-300 bg-slate-900 border-slate-800'
                : 'text-slate-600 hover:text-cyan-700 bg-slate-100 border-slate-200'
            }`}
          >
            <Command className="w-3 h-3 text-cyan-400" />
            <span>Press <strong>Ctrl + K</strong></span>
          </button>
        </div>
      </div>
    </div>
  );
});

const NAV_TABS = [
  { id: 'overview', label: 'Overview', icon: FileText, category: 'SYSTEM' },
  { id: 'task1', label: '1: System Bus', icon: Server, category: 'TASKS' },
  { id: 'task23', label: '2 & 3: K-Map & Gates', icon: Binary, category: 'TASKS' },
  { id: 'task4', label: '4: Encoder & DEMUX', icon: Layers, category: 'TASKS' },
  { id: 'task56', label: '5 & 6: Data & Parity', icon: Shield, category: 'TASKS' },
  { id: 'task710', label: '7-10: RTL & ALSU', icon: Sliders, category: 'TASKS' },
  { id: 'task11', label: '11: 8085 Study', icon: Code, category: 'TASKS' },
  { id: 'assembly', label: '8085 Assembly IDE', icon: Code2, category: 'TASKS' },
  { id: 'task12', label: '12: Mini Computer', icon: Terminal, category: 'TASKS' },
  { id: 'reflections', label: 'Reflections', icon: Award, category: 'TEAM' }
];

export default function App(): React.JSX.Element {
  const [isBooting, setIsBooting] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('coa_theme');
      return saved !== null ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      try {
        localStorage.setItem('coa_theme', 'dark');
      } catch {}
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      try {
        localStorage.setItem('coa_theme', 'light');
      } catch {}
    }
  }, [isDarkMode]);

  const [diagramViewMode, setDiagramViewMode] = useState<'interactive' | 'static'>('interactive');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [clickedTabId, setClickedTabId] = useState<string | null>(null);

  const handleTabSelect = (tabId: string, pitch = 600) => {
    soundFX.playClick(pitch);
    setActiveTab(tabId);
    setClickedTabId(tabId);
    setTimeout(() => {
      setClickedTabId((curr) => (curr === tabId ? null : curr));
    }, 450);
  };

  // System Engine States
  const [isScopeOpen, setIsScopeOpen] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [globalCycleCount, setGlobalCycleCount] = useState<number>(1042);
  const [busPreset, setBusPreset] = useState<string>('3.072 MHz (8085)');
  const [isAutoClock, setIsAutoClock] = useState<boolean>(false);

  const handleStepGlobalClock = () => {
    soundFX.playClockPulse();
    setGlobalCycleCount((c) => c + 1);
  };

  // Continuous Auto-Clock Oscillator Loop
  useEffect(() => {
    if (!isAutoClock) return;
    const interval = setInterval(() => {
      handleStepGlobalClock();
    }, 1600);
    return () => clearInterval(interval);
  }, [isAutoClock]);

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'l') {
        e.preventDefault();
        soundFX.playClick();
        setIsScopeOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'b') {
        e.preventDefault();
        soundFX.playClick();
        setIsBooting(true);
      } else if (e.key === ' ') {
        e.preventDefault();
        handleStepGlobalClock();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // -------------------------------------------------------------
  // TASK 1: SYSTEM BUS STATE
  // -------------------------------------------------------------
  const [busCycleOp, setBusCycleOp] = useState<string>('fetch');
  const [busAddr, setBusAddr] = useState<number>(16);
  const [busData, setBusData] = useState<number>(66);
  const [busLog, setBusLog] = useState<string>(
    "Click 'Execute Bus Cycle' to observe the cycle-by-cycle tri-bus transmission."
  );

  const runBusCycle = () => {
    soundFX.playBusTransfer();
    setGlobalCycleCount((c) => c + 1);
    const addrHex = '0x' + (busAddr & 0xff).toString(16).toUpperCase().padStart(4, '0');
    const dataHex = '0x' + (busData & 0xff).toString(16).toUpperCase().padStart(2, '0');

    if (busCycleOp === 'fetch') {
      setBusLog(
        `=== PHASE 1: INSTRUCTION OPCODE FETCH CYCLE ===\n` +
        `[T1] Address Phase: Program Counter (PC = ${addrHex}) placed onto Address Bus.\n` +
        `     Address Bus: ${addrHex} | Data Bus: High-Z (Floating) | Control: [/MEMR=1, /MEMW=1]\n` +
        `     Memory Address Register (MAR) latches ${addrHex}.\n\n` +
        `[T2] Memory Read: Control Unit asserts active-low /MEMR = 0.\n` +
        `     Memory decodes address ${addrHex} and gates Opcode ${dataHex} onto Data Bus.\n` +
        `     Address Bus: ${addrHex} | Data Bus: ${dataHex} | Control: [/MEMR=0 (ACTIVE), /MEMW=1]\n` +
        `     Program Counter auto-increments: PC <- PC + 1.\n\n` +
        `[T3] Opcode Latch: Memory Data Register (MDR) latches ${dataHex} from Data Bus.\n` +
        `     Instruction Register (IR) <- MDR (${dataHex}). /MEMR de-asserts (1).\n` +
        `     Address Bus: ${addrHex} | Data Bus: High-Z (Released) | Control: [/MEMR=1, /MEMW=1]\n` +
        `STATUS: Opcode successfully fetched into CPU Instruction Register without bus contention!`
      );
    } else if (busCycleOp === 'read') {
      setBusLog(
        `=== PHASE 2: MEMORY READ CYCLE (OPERAND FETCH) ===\n` +
        `[T1] Address Phase: CPU places operand address ${addrHex} onto Address Bus.\n` +
        `     Address Bus: ${addrHex} | Data Bus: High-Z | Control: [/MEMR=1, /MEMW=1]\n\n` +
        `[T2] Bus Read Strobe: /MEMR asserted active-low (0). Memory outputs stored byte ${dataHex}.\n` +
        `     Address Bus: ${addrHex} | Data Bus: ${dataHex} | Control: [/MEMR=0 (ACTIVE), /MEMW=1]\n\n` +
        `[T3] Latch & Complete: MDR latches ${dataHex}. /MEMR returned to inactive (1).\n` +
        `     Data Bus returns to high-impedance (High-Z).\n` +
        `STATUS: Memory read completed. Operand byte ${dataHex} available in CPU MDR.`
      );
    } else {
      setBusLog(
        `=== PHASE 3: MEMORY WRITE CYCLE (STORE OPERATION) ===\n` +
        `[T1] Address Phase: CPU places destination address ${addrHex} onto Address Bus.\n` +
        `     Address Bus: ${addrHex} | Data Bus: High-Z | Control: [/MEMR=1, /MEMW=1]\n\n` +
        `[T2] Data Drive: CPU drives Data Bus with Accumulator contents (${dataHex}).\n` +
        `     Control Unit asserts active-low /MEMW = 0 (Memory Write Enable).\n` +
        `     Address Bus: ${addrHex} | Data Bus: ${dataHex} (CPU Driven) | Control: [/MEMR=1, /MEMW=0 (ACTIVE)]\n\n` +
        `[T3] Storage Latch: Storage cell at RAM[${addrHex}] latches byte ${dataHex} on rising clock edge.\n` +
        `     /MEMW returns to inactive (1). CPU disengages from Data Bus (High-Z).\n` +
        `STATUS: Memory write completed. Memory cell ${addrHex} verified updated to ${dataHex}.`
      );
    }
  };

  // -------------------------------------------------------------
  // TASK 2 & 3: BOOLEAN LOGIC STATE
  // -------------------------------------------------------------
  const [boolA, setBoolA] = useState<boolean>(false);
  const [boolB, setBoolB] = useState<boolean>(false);
  const [boolC, setBoolC] = useState<boolean>(false);

  const aVal = boolA ? 1 : 0;
  const bVal = boolB ? 1 : 0;
  const cVal = boolC ? 1 : 0;
  const mintermIndex = (aVal << 2) | (bVal << 1) | cVal;
  const boolOut = (aVal && cVal) || (!bVal && cVal) || (!aVal && bVal && !cVal) ? 1 : 0;




  // -------------------------------------------------------------
  // TASK 12: RESET TRIGGER
  // -------------------------------------------------------------
  const resetMiniComp = () => {
    soundFX.playClick(400);
  };

  return (
    <div className={`min-h-screen relative overflow-x-hidden ${isDarkMode ? 'dark bg-[#080C15] text-[#F1F5F9]' : 'light bg-[#F1F5F9] text-[#0F172A]'}`}>
      {/* ─────────────────────────────────────────────────────────────
          INTERACTIVE CYBERNETIC CIRCUIT BACKGROUND
      ───────────────────────────────────────────────────────────── */}
      <CyberMatrixBackground opacity={isDarkMode ? 0.22 : 0.08} />


      {/* ─────────────────────────────────────────────────────────────
          HEADER HUD
      ───────────────────────────────────────────────────────────── */}
      <header className={`sticky top-0 z-50 backdrop-blur-xl border-b px-4 lg:px-8 py-3 transition-all ${
        isDarkMode
          ? 'border-slate-700/40 bg-[#080C15]/90 text-slate-100'
          : 'border-slate-200 bg-white/90 text-slate-800 shadow-xs'
      }`}>
        <div className="max-w-[1700px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div 
            onClick={() => {
              soundFX.playClick();
              setIsBooting(true);
            }}
            className="cursor-pointer group/logo transition-transform active:scale-95"
            title="Click to replay Microprocessor Holographic Boot Intro (B)"
          >
            <AnimatedLogo size="md" showLabel={true} />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              12/12 TASKS VERIFIED
            </span>

            {/* Replay Animated Boot Intro Button */}
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setIsBooting(true);
              }}
              className={`p-2 rounded-lg border transition-colors flex items-center gap-1.5 text-xs font-mono group ${
                isDarkMode
                  ? 'bg-slate-800/60 border-slate-700 hover:border-cyan-400 text-slate-300'
                  : 'bg-slate-100 border-slate-200 hover:border-cyan-500 text-slate-700'
              }`}
              title="Replay Holographic Microprocessor Boot Intro Sequence (B)"
              aria-label="Replay microprocessor boot intro sequence"
            >
              <Cpu className="w-4 h-4 text-cyan-500 group-hover:rotate-45 transition-transform" />
              <span className="hidden md:inline font-bold">BOOT INTRO</span>
            </button>

            {/* Quick Command Launcher Button */}
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setIsCommandPaletteOpen(true);
              }}
              className={`p-2 rounded-lg border transition-colors flex items-center gap-1.5 text-xs font-mono ${
                isDarkMode
                  ? 'bg-slate-800/60 border-slate-700 hover:border-cyan-400 text-slate-300'
                  : 'bg-slate-100 border-slate-200 hover:border-cyan-500 text-slate-700'
              }`}
              title="Command Palette & Shortcuts (Ctrl+K)"
              aria-label="Open command palette"
            >
              <Command className="w-4 h-4 text-cyan-500" />
              <span className="hidden md:inline font-bold">CMD</span>
            </button>

            {/* Oscilloscope Trigger Button */}
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setIsScopeOpen(!isScopeOpen);
              }}
              className={`p-2 rounded-lg border transition-all flex items-center gap-1.5 text-xs font-mono font-bold ${
                isScopeOpen
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                  : isDarkMode
                  ? 'bg-slate-800/60 border-slate-700 hover:border-emerald-400 text-slate-300'
                  : 'bg-slate-100 border-slate-200 hover:border-emerald-500 text-slate-700'
              }`}
              title="Logic Analyzer Scope (L)"
              aria-label="Toggle logic analyzer scope"
            >
              <Activity className="w-4 h-4 text-emerald-500 animate-pulse" />
              <span className="hidden lg:inline">SCOPE</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setIsDarkMode(!isDarkMode);
              }}
              className={`p-2 rounded-lg border transition-colors ${
                isDarkMode
                  ? 'bg-slate-800/60 border-slate-700 hover:border-amber-400 text-slate-300'
                  : 'bg-slate-100 border-slate-200 hover:border-indigo-400 text-indigo-600 shadow-xs'
              }`}
              title="Toggle theme"
              aria-label={isDarkMode ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>
          </div>
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────────
          HARDWARE DIAGNOSTIC TELEMETRY TICKER
      ───────────────────────────────────────────────────────────── */}
      <TelemetryTicker
        globalCycleCount={globalCycleCount}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        isDarkMode={isDarkMode}
      />

      {/* ─────────────────────────────────────────────────────────────
          MAIN CONTENT CONTAINER (FLUSH TO LEFT CORNER)
      ───────────────────────────────────────────────────────────── */}
      <main className="w-full pl-2 sm:pl-3 lg:pl-3 pr-2 sm:pr-4 lg:pr-6 py-4">
        {/* Mobile Navigation Tabs Bar (< lg) */}
        <div className={`lg:hidden sticky top-[69px] z-40 mb-6 p-1.5 rounded-2xl backdrop-blur-md border shadow-xl overflow-x-auto scrollbar-none transition-colors ${
          isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/95 border-slate-200 text-slate-800 shadow-md'
        }`}>
          <div className="flex items-center gap-1 min-w-max">
            {NAV_TABS.map((tab, idx) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isClicked = clickedTabId === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabSelect(tab.id, 520 + idx * 40)}
                  className={`relative overflow-hidden flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 select-none ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/25'
                      : isDarkMode
                      ? 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  } ${isClicked ? 'animate-tab-click ring-2 ring-cyan-400 brightness-125' : ''}`}
                >
                  {isClicked && <div className="laser-sweep" />}
                  <Icon className={`w-3.5 h-3.5 transition-transform duration-200 ${isClicked ? 'scale-125 rotate-12' : ''}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dashboard Grid: Left Side Corner Sidebar + Main Content Canvas */}
        <div className="flex flex-col lg:flex-row gap-5 items-start">
          {/* ─────────────────────────────────────────────────────────────
              LEFT SIDE CORNER NAVIGATION SIDEBAR (DESKTOP)
          ───────────────────────────────────────────────────────────── */}
          <aside
            className={`hidden lg:block shrink-0 transition-all duration-300 sticky top-[72px] z-30 self-start ${
              isSidebarCollapsed ? 'w-16' : 'w-60'
            }`}
          >
            <div className={`p-2.5 rounded-2xl backdrop-blur-xl border transition-all space-y-2.5 font-sans relative overflow-hidden ${
              isDarkMode
                ? 'bg-[#090e1c]/95 border-slate-800 shadow-[0_10px_35px_rgba(0,0,0,0.6)]'
                : 'bg-white/95 border-slate-200 shadow-md text-slate-800'
            }`}>
              {/* Sidebar Header with Collapse Toggle */}
              <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'justify-between px-2'} pb-2 border-b ${
                isDarkMode ? 'border-slate-800/80' : 'border-slate-200'
              }`}>
                {!isSidebarCollapsed && (
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                    <span className={`text-[11px] font-mono font-bold tracking-wider uppercase ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                      COA Modules
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick(750);
                    setIsSidebarCollapsed(!isSidebarCollapsed);
                  }}
                  className={`p-1.5 rounded-lg transition-all active:scale-90 ${
                    isDarkMode
                      ? 'hover:bg-slate-800 text-slate-400 hover:text-cyan-300'
                      : 'hover:bg-slate-100 text-slate-500 hover:text-cyan-600'
                  }`}
                  title={isSidebarCollapsed ? 'Expand navigation sidebar' : 'Collapse navigation sidebar'}
                  aria-label={isSidebarCollapsed ? 'Expand navigation sidebar' : 'Collapse navigation sidebar'}
                >
                  {isSidebarCollapsed ? (
                    <PanelLeftOpen className="w-4 h-4 text-cyan-400" />
                  ) : (
                    <PanelLeftClose className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Vertical Navigation Tabs with Click Animations */}
              <nav className="space-y-1">
                {NAV_TABS.map((tab, idx) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  const isClicked = clickedTabId === tab.id;

                  if (isSidebarCollapsed) {
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleTabSelect(tab.id, 520 + idx * 40)}
                        title={tab.label}
                        className={`relative overflow-hidden w-full flex items-center justify-center p-2.5 rounded-xl transition-all duration-200 group select-none active:scale-90 ${
                          isActive
                            ? 'bg-gradient-to-b from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/30'
                            : isDarkMode
                            ? 'text-slate-400 hover:text-white hover:bg-slate-800/60 hover:scale-105'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 hover:scale-105'
                        } ${isClicked ? 'animate-tab-click ring-2 ring-cyan-400 brightness-125' : ''}`}
                      >
                        {isClicked && <div className="laser-sweep" />}
                        <Icon
                          className={`w-4 h-4 transition-all duration-200 ${
                            isActive ? 'scale-110 text-white' : isDarkMode ? 'text-slate-400 group-hover:text-cyan-300' : 'text-slate-500 group-hover:text-cyan-600'
                          } ${isClicked ? 'rotate-12 scale-125' : ''}`}
                        />
                      </button>
                    );
                  }

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleTabSelect(tab.id, 520 + idx * 40)}
                      className={`relative overflow-hidden w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 group select-none active:scale-[0.98] ${
                        isActive
                          ? isDarkMode
                            ? 'bg-gradient-to-r from-cyan-500/25 via-indigo-500/20 to-transparent text-white border-l-4 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.25)]'
                            : 'bg-gradient-to-r from-cyan-50 via-indigo-50 to-transparent text-cyan-900 border-l-4 border-cyan-500 shadow-sm font-bold'
                          : isDarkMode
                          ? 'text-slate-400 hover:text-white hover:bg-slate-800/60 hover:translate-x-1 border-l-4 border-transparent'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 hover:translate-x-1 border-l-4 border-transparent'
                      } ${isClicked ? 'animate-tab-click ring-2 ring-cyan-400 brightness-125' : ''}`}
                    >
                      {/* Interactive Click Laser Sweep & Ping Wave */}
                      {isClicked && (
                        <>
                          <div className="laser-sweep" />
                          <span className="absolute inset-0 rounded-xl bg-cyan-400/20 animate-ping pointer-events-none" />
                        </>
                      )}

                      <div className="flex items-center gap-2.5 min-w-0 relative z-10">
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-all duration-200 ${
                            isActive
                              ? 'text-cyan-400 scale-110 drop-shadow-[0_0_6px_rgba(6,182,212,0.8)]'
                              : isDarkMode
                              ? 'text-slate-500 group-hover:text-cyan-300 group-hover:scale-110'
                              : 'text-slate-400 group-hover:text-cyan-600 group-hover:scale-110'
                          } ${isClicked ? 'rotate-12 scale-125 text-cyan-300' : ''}`}
                        />
                        <span className="truncate">{tab.label}</span>
                      </div>

                      {isActive && (
                        <span className="relative flex h-2 w-2 shrink-0 z-10">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Status footer inside sidebar */}
              {!isSidebarCollapsed && (
                <div className={`pt-2 border-t font-mono text-[10px] flex items-center justify-between px-2 ${
                  isDarkMode ? 'border-slate-800/80 text-slate-500' : 'border-slate-200 text-slate-500'
                }`}>
                  <span>LOGIC BUS</span>
                  <span className="text-emerald-500 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    ONLINE
                  </span>
                </div>
              )}
            </div>
          </aside>

          {/* Main Content Area (Animated on Tab Switch) */}
          <div key={activeTab} className="flex-1 min-w-0 w-full space-y-8 animate-tab-content">

        {/* ─────────────────────────────────────────────────────────────
            TAB 0: OVERVIEW
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Interactive Hero Banner with Large Animated Logo */}
            <div className={`relative overflow-hidden rounded-3xl border-2 p-6 sm:p-10 shadow-2xl backdrop-blur-xl transition-all ${
              isDarkMode
                ? 'bg-gradient-to-br from-slate-900/95 via-indigo-950/50 to-slate-950/95 border-slate-700/60 text-slate-100'
                : 'bg-gradient-to-br from-white via-cyan-50/40 to-indigo-50/50 border-slate-200 text-slate-900 shadow-xl'
            }`}>
              {/* Radial Lighting Halos */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

              {/* Cyber Corner Reticle Accents */}
              <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-cyan-400/80 pointer-events-none" />
              <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-cyan-400/80 pointer-events-none" />
              <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-cyan-400/80 pointer-events-none" />
              <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-cyan-400/80 pointer-events-none" />

              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex-1 text-center md:text-left">
                  {/* Top Hardware Status HUD Badges */}
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mb-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                      <span>HARDWARE SIMULATION SUITE ACTIVE</span>
                    </div>

                    <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>PROBES: 12/12 READY</span>
                    </div>

                    <div className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono text-purple-300 bg-purple-500/10 border border-purple-500/30">
                      <Activity className="w-3 h-3 text-purple-400 animate-pulse" />
                      <span>BUS CYCLE #{globalCycleCount}</span>
                    </div>
                  </div>

                  {/* Main Hero Title */}
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-3">
                    Design &amp; Simulation of a{' '}
                    <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(6,182,212,0.35)]">
                      Mini Computer System
                    </span>
                  </h1>

                  <p className={`${isDarkMode ? 'text-slate-300' : 'text-slate-600'} text-sm sm:text-base leading-relaxed max-w-2xl mb-6`}>
                    A synthesis of digital logic minimization, MSI combinational circuits, register-transfer micro-operations, and 8085-inspired 4-bit ALSU CPU architecture.
                  </p>

                  {/* Interactive Action Toolbar */}
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playClick(600);
                        setActiveTab('task12');
                      }}
                      className="px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white shadow-lg shadow-cyan-500/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2 group"
                    >
                      <Cpu className="w-4 h-4 group-hover:rotate-45 transition-transform" />
                      <span>Launch Mini Computer (Task 12)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playClick(500);
                        setActiveTab('task1');
                      }}
                      className="px-5 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider bg-slate-800/80 hover:bg-slate-700/90 text-slate-200 border border-slate-700 hover:border-cyan-500/60 transition-all flex items-center gap-2"
                    >
                      <Activity className="w-4 h-4 text-cyan-400" />
                      <span>Explore System Bus (Task 1)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playClick();
                        setIsScopeOpen(true);
                      }}
                      className="px-4 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider bg-indigo-950/40 hover:bg-indigo-900/50 text-indigo-300 border border-indigo-500/40 hover:border-indigo-400 transition-all flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Logic Scope (L)</span>
                    </button>
                  </div>

                  {/* Interactive Clock Speed, Oscillator & Step Trigger Toolbar */}
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3.5 pt-5 border-t border-slate-800/80 mt-6 font-mono text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 text-[11px] font-bold">SYS CLK:</span>

                      {/* Manual Step Button */}
                      <button
                        type="button"
                        onClick={handleStepGlobalClock}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 font-bold transition-all flex items-center gap-1.5 active:scale-95 shadow-[0_0_15px_rgba(6,182,212,0.25)]"
                        title="Step single clock pulse into CPU registers (Space)"
                      >
                        <Zap className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                        <span>Step Clock Pulse (Space)</span>
                      </button>

                      {/* Continuous Auto-Oscillator Toggle */}
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playClick(isAutoClock ? 400 : 800);
                          setIsAutoClock(!isAutoClock);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg font-bold border transition-all flex items-center gap-1.5 text-[11px] ${
                          isAutoClock
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                            : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
                        }`}
                        title="Toggle Continuous Hardware Clock Oscillator"
                      >
                        <span className={`w-2 h-2 rounded-full ${isAutoClock ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`} />
                        <span>{isAutoClock ? 'AUTO-CLK: ON' : 'AUTO-CLK: OFF'}</span>
                      </button>
                    </div>

                    {/* Interactive Bus Preset Selector */}
                    <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 p-1 rounded-xl shadow-inner">
                      <span className="text-[10px] text-slate-500 px-1 font-bold">BUS PRESET:</span>
                      {[
                        { id: '3.072 MHz (8085)', label: '3.072 MHz (8085)' },
                        { id: '2 MHz (Nominal)', label: '2 MHz (Nominal)' },
                        { id: '1 kHz (Audio)', label: '1 kHz (Audio)' }
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            soundFX.playClick(f.id.includes('3.072') ? 800 : f.id.includes('2') ? 600 : 400);
                            setBusPreset(f.id);
                          }}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition-all ${
                            busPreset === f.id
                              ? 'bg-cyan-500/25 text-cyan-300 border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.25)]'
                              : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-800/60'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    {/* Live Clock Waveform Streamer */}
                    <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-800">
                      <div className="w-16 h-5 bg-slate-950/80 rounded border border-cyan-500/30 overflow-hidden flex items-center px-1 shadow-inner">
                        <svg className="w-full h-4 text-cyan-400" viewBox="0 0 32 16">
                          <path
                            d="M 0 12 L 4 12 L 4 4 L 12 4 L 12 12 L 20 12 L 20 4 L 28 4 L 28 12 L 32 12"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeDasharray="32"
                            strokeDashoffset="0"
                          >
                            <animate
                              attributeName="stroke-dashoffset"
                              values="32; 0"
                              dur={isAutoClock ? '0.6s' : '1.3s'}
                              repeatCount="indefinite"
                            />
                          </path>
                        </svg>
                      </div>
                      <span className="text-[10px] text-cyan-400 font-bold">LIVE BUS</span>
                    </div>
                  </div>
                </div>

                {/* Right Side: Holographic Microprocessor Cyber Pedestal */}
                <div
                  onClick={() => {
                    soundFX.playBoot();
                  }}
                  className={`relative flex flex-col items-center justify-center p-6 sm:p-7 rounded-2xl border-2 hover:border-cyan-400 transition-all duration-500 group/core cursor-pointer shadow-[0_0_35px_rgba(6,182,212,0.25)] hover:shadow-[0_0_50px_rgba(6,182,212,0.45)] animate-float active:scale-95 ${
                    isDarkMode
                      ? 'bg-gradient-to-b from-slate-900/90 via-[#070e1c] to-slate-950/90 border-cyan-500/40'
                      : 'bg-gradient-to-b from-white via-slate-50 to-cyan-50/40 border-cyan-500/40 shadow-lg'
                  }`}
                  title="Click to ping Micro-Core 25ESCS04 Silicon Substrate"
                >
                  {/* Rotating Orbital Holographic Halo */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-cyan-500/10 via-indigo-500/10 to-teal-400/10 opacity-70 group-hover/core:opacity-100 transition-opacity pointer-events-none" />

                  {/* Corner Reticles on Chip Pedestal */}
                  <div className="absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-cyan-400/80 pointer-events-none" />
                  <div className="absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-cyan-400/80 pointer-events-none" />
                  <div className="absolute bottom-2 left-2 w-2.5 h-2.5 border-b border-l border-cyan-400/80 pointer-events-none" />
                  <div className="absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-cyan-400/80 pointer-events-none" />

                  {/* Microprocessor IC Pin Rail Left & Right */}
                  <div className="absolute left-1.5 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 pointer-events-none">
                    {['AD0', 'AD1', 'ALE', 'RD'].map((pin, i) => (
                      <span
                        key={pin}
                        className="w-1.5 h-1 rounded-sm bg-cyan-400/60 group-hover/core:bg-cyan-300"
                        style={{ animationDelay: `${i * 120}ms` }}
                      />
                    ))}
                  </div>
                  <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 pointer-events-none">
                    {['WR', 'IO', 'CLK', 'VCC'].map((pin, i) => (
                      <span
                        key={pin}
                        className="w-1.5 h-1 rounded-sm bg-indigo-400/60 group-hover/core:bg-indigo-300"
                        style={{ animationDelay: `${i * 120}ms` }}
                      />
                    ))}
                  </div>

                  {/* Animated Logo with Hover Scale & Pulse */}
                  <div className="transform group-hover/core:scale-105 transition-transform duration-500">
                    <AnimatedLogo size="xl" />
                  </div>

                  <div className="mt-4 text-center space-y-1">
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="text-xs font-mono text-cyan-300 font-extrabold tracking-wider uppercase">
                        Micro-Core 25ESCS04
                      </span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    </div>

                    <p className="text-[10px] text-slate-400 font-mono tracking-tight">
                      Tri-Bus &bull; 4-Bit ALSU &bull; 8-State RTL
                    </p>

                    <div className="pt-2 flex items-center justify-center gap-2 text-[9px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                        {busPreset.split(' ')[0]}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        ACTIVE 5.0V
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* 1. Project Aim & Educational Objectives (Animated & Interactive) */}
            <AnimatedProjectAim />

            {/* Contributor Matrix */}
            <div className="glass-card rounded-2xl p-6 lg:p-8 space-y-6 border border-slate-700/60 shadow-xl relative overflow-hidden">
              {/* Ambient gradient */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className={`flex flex-wrap items-center justify-between gap-4 border-b pb-4 relative z-10 ${
                isDarkMode ? 'border-slate-800' : 'border-slate-200'
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className={`text-xl font-bold tracking-tight flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                      <span>2. Student Group Structure &amp; Responsibility Matrix</span>
                    </h2>
                    <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      Group 4 &bull; Equal Distribution of Responsibilities (25% per Member)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>4/4 MEMBERS VERIFIED</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
                {[
                  {
                    name: 'Piyush Kumar',
                    usn: '25BTRBT030',
                    role: 'Architecture & Logic Minimization Specialist',
                    tasksDesc: 'Tasks 1, 2, 3 (System Bus, K-Map, Universal Gates)',
                    assignedTasks: [
                      { id: 'task1', label: 'T01: Bus Architecture' },
                      { id: 'task2', label: 'T02: Universal Gates' },
                      { id: 'task3', label: 'T03: K-Map Minimization' }
                    ],
                    theme: 'cyan' as const,
                    initials: 'PK',
                    colorClass: 'hover:border-cyan-500/60 hover:shadow-[0_0_25px_rgba(6,182,212,0.2)]',
                    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 hover:bg-cyan-500/30'
                  },
                  {
                    name: 'Khyathi Jain',
                    usn: '25BTRBT021',
                    role: 'Digital MSI & Data Representation Specialist',
                    tasksDesc: 'Tasks 4, 5, 6 (Encoder/DEMUX, Binary Codes, Parity)',
                    assignedTasks: [
                      { id: 'task4', label: 'T04: Priority Encoder & Demux' },
                      { id: 'task5', label: 'T05: Binary Data Forms' },
                      { id: 'task6', label: 'T06: Parity Generator' }
                    ],
                    theme: 'pink' as const,
                    initials: 'KJ',
                    colorClass: 'hover:border-pink-500/60 hover:shadow-[0_0_25px_rgba(236,72,153,0.2)]',
                    badgeClass: 'bg-pink-500/20 text-pink-300 border-pink-500/40 hover:bg-pink-500/30'
                  },
                  {
                    name: 'Nikhil Kumar',
                    usn: '25BTRBT026',
                    role: 'Register Transfer & Micro-Operations Engineer',
                    tasksDesc: 'Tasks 7, 8, 9 (RTL Bus, Micro-Ops, Shifter)',
                    assignedTasks: [
                      { id: 'task7', label: 'T07: Common Bus RTL' },
                      { id: 'task8', label: 'T08: CPU Micro-Ops' },
                      { id: 'task9', label: 'T09: Logic Shifter' }
                    ],
                    theme: 'blue' as const,
                    initials: 'NK',
                    colorClass: 'hover:border-blue-500/60 hover:shadow-[0_0_25px_rgba(59,130,246,0.2)]',
                    badgeClass: 'bg-blue-500/20 text-blue-300 border-blue-500/40 hover:bg-blue-500/30'
                  },
                  {
                    name: 'Sakshi Kumari',
                    usn: '25BTCR0045',
                    role: 'Processor Design & System Integration Lead',
                    tasksDesc: 'Tasks 10, 11, 12 (4-Bit ALSU, 8085 Study, Mini Computer)',
                    assignedTasks: [
                      { id: 'task10', label: 'T10: 4-Bit ALSU Core' },
                      { id: 'task11', label: 'T11: 8085 Microprocessor' },
                      { id: 'task12', label: 'T12: Integrated Mini Computer' }
                    ],
                    theme: 'amber' as const,
                    initials: 'SK',
                    colorClass: 'hover:border-amber-500/60 hover:shadow-[0_0_25px_rgba(245,158,11,0.2)]',
                    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                  }
                ].map((s) => (
                  <div
                    key={s.usn}
                    className={`p-5 rounded-2xl border ${s.colorClass} transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1 ${
                      isDarkMode
                        ? 'bg-slate-900/70 border-slate-800 hover:bg-slate-900/95'
                        : 'bg-white border-slate-200 hover:bg-slate-50 shadow-md'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-3.5 mb-3.5">
                        <PersonAnimatedLogo
                          initials={s.initials}
                          theme={s.theme}
                          size="md"
                        />
                        <div className="min-w-0">
                          <div className={`font-bold text-sm ${isDarkMode ? 'text-slate-100 group-hover:text-white' : 'text-slate-900 group-hover:text-cyan-700'} transition-colors truncate`}>
                            {s.name}
                          </div>
                          <div className="font-mono text-xs text-cyan-500 font-semibold tracking-wider">
                            {s.usn}
                          </div>
                        </div>
                      </div>
                      <div className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} mb-3 leading-relaxed`}>
                        {s.role}
                      </div>
                    </div>

                    {/* Interactive Clickable Task Badges */}
                    <div className={`space-y-2 pt-3 border-t ${isDarkMode ? 'border-slate-800/80' : 'border-slate-200'}`}>
                      <div className={`flex items-center justify-between text-[10px] font-mono ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        <span>ASSIGNED MODULES:</span>
                        <span className="text-emerald-500 font-bold">25% SHARE</span>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {s.assignedTasks.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              soundFX.playClick(700);
                              setActiveTab(t.id);
                            }}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg font-mono text-[11px] font-bold border transition-all flex items-center justify-between group/btn cursor-pointer ${
                              isDarkMode
                                ? s.badgeClass
                                : 'bg-slate-50 hover:bg-cyan-50 text-slate-700 hover:text-cyan-700 border-slate-200 shadow-2xs'
                            }`}
                          >
                            <span className="truncate">{t.label}</span>
                            <ArrowRight className="w-3 h-3 opacity-60 group-hover/btn:translate-x-0.5 group-hover/btn:opacity-100 transition-all flex-shrink-0" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Comprehensive 12-Task Curriculum & Hardware Architecture Grid */}
            <div className="glass-card rounded-2xl p-6 lg:p-8 space-y-6 border border-slate-700/60 shadow-xl relative overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                      <span>3. Course Experiential Curriculum &amp; 12-Task Hardware Pipeline</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Click any module below to launch its interactive simulation probe and RTL testbench.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-400">
                    STATUS: <strong className="text-emerald-400">12/12 SYNTHESIZED</strong>
                  </span>
                </div>
              </div>

              {/* Dual Unit Sections: Unit 1 and Unit 2 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Unit 1: Basic Computer Structure & Logic Minimization */}
                <div className="p-5 rounded-2xl bg-slate-950/60 border border-cyan-500/20 space-y-4">
                  <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                      <h3 className="font-extrabold text-sm text-cyan-300 font-mono uppercase tracking-wider">
                        UNIT 1 &bull; Logic Gates, Minimization &amp; MSI Circuits
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                      TASKS 01 - 06
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { id: 'task1', no: '01', title: 'System Tri-Bus Architecture', desc: 'Isolated Address, Data & Control lines', icon: Cpu },
                      { id: 'task2', no: '02', title: 'Universal Gate Realization', desc: 'NAND/NOR Boolean completeness', icon: Zap },
                      { id: 'task3', no: '03', title: 'Karnaugh Map Minimization', desc: '4-variable SOP & POS prime implicants', icon: Binary },
                      { id: 'task4', no: '04', title: 'Priority Encoder & Demux', desc: '8-to-3 resolution & 1-to-4 routing', icon: Sliders },
                      { id: 'task5', no: '05', title: 'Binary Data Representations', desc: 'Sign-magnitude, 1s/2s comp, BCD, Gray', icon: Code },
                      { id: 'task6', no: '06', title: 'Parity Error Checker', desc: 'Odd/even generator & single-bit detection', icon: Shield }
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          soundFX.playClick(600);
                          setActiveTab(t.id);
                        }}
                        className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-400/60 hover:bg-slate-900 transition-all text-left flex flex-col justify-between group cursor-pointer hover:shadow-[0_0_15px_rgba(6,182,212,0.15)] hover:-translate-y-0.5"
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-mono text-cyan-400 font-bold px-1.5 py-0.2 rounded bg-cyan-500/10 border border-cyan-500/20">
                            TASK {t.no}
                          </span>
                          <t.icon className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                        </div>
                        <div className="font-bold text-xs text-slate-100 group-hover:text-cyan-300 transition-colors mb-0.5 truncate">
                          {t.title}
                        </div>
                        <div className="text-[10px] text-slate-400 font-sans line-clamp-1">
                          {t.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Unit 2: Register Transfer, ALSU & Microprocessor Architecture */}
                <div className="p-5 rounded-2xl bg-slate-950/60 border border-indigo-500/20 space-y-4">
                  <div className="flex items-center justify-between border-b border-indigo-500/20 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-ping" />
                      <h3 className="font-extrabold text-sm text-indigo-300 font-mono uppercase tracking-wider">
                        UNIT 2 &bull; RTL, 4-Bit ALSU &amp; 8085 Execution
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                      TASKS 07 - 12
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { id: 'task7', no: '07', title: 'Common Bus Multiplexer RTL', desc: 'Tri-state high-Z bus arbitration', icon: Activity },
                      { id: 'task8', no: '08', title: 'Basic Computer Architecture', desc: 'Von Neumann registers & fetch cycles', icon: Server },
                      { id: 'task9', no: '09', title: 'CPU Micro-Operations Shifter', desc: 'Arithmetic, logical & circular shifts', icon: RotateCcw },
                      { id: 'task10', no: '10', title: '4-Bit ALSU Core Simulation', desc: '16-function arithmetic-logic-shifter', icon: Cpu },
                      { id: 'task11', no: '11', title: 'Intel 8085 Microprocessor', desc: 'Opcode fetch & machine cycle trace', icon: Terminal },
                      { id: 'task12', no: '12', title: 'Integrated Mini Computer System', desc: 'Full 4-step execution pipeline to OUTR', icon: Sparkles }
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          soundFX.playClick(650);
                          setActiveTab(t.id);
                        }}
                        className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-indigo-400/60 hover:bg-slate-900 transition-all text-left flex flex-col justify-between group cursor-pointer hover:shadow-[0_0_15px_rgba(99,102,241,0.15)] hover:-translate-y-0.5"
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-mono text-indigo-400 font-bold px-1.5 py-0.2 rounded bg-indigo-500/10 border border-indigo-500/20">
                            TASK {t.no}
                          </span>
                          <t.icon className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 transition-colors" />
                        </div>
                        <div className="font-bold text-xs text-slate-100 group-hover:text-indigo-300 transition-colors mb-0.5 truncate">
                          {t.title}
                        </div>
                        <div className="text-[10px] text-slate-400 font-sans line-clamp-1">
                          {t.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Generated Project Artifacts & Files (Animated & Interactive) */}
            <AnimatedProjectArtifacts />
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 1: SYSTEM BUS
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'task1' && (
          <div className="glass-card rounded-2xl p-6 lg:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-100 mb-2">Task 1: Functional Units & System Tri-Bus Structure</h2>
              <p className="text-sm text-slate-400">
                A stored-program computer coordinates CPU, Memory, and I/O over three isolated physical buses to prevent electrical contention:
              </p>
            </div>

            {/* View Switcher: Interactive Animated Model vs Static Blueprint */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-semibold text-slate-300">
                  Interactive Architectural Engine:
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  REAL-TIME ANIMATION
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDiagramViewMode('interactive')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 ${
                    diagramViewMode === 'interactive'
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                      : 'bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  <span>Clickable &amp; Animated Architecture</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDiagramViewMode('static')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                    diagramViewMode === 'static'
                      ? 'bg-slate-700 text-white border border-slate-600'
                      : 'bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700'
                  }`}
                >
                  Static Image Blueprint
                </button>
              </div>
            </div>

            {diagramViewMode === 'interactive' ? (
              <InteractiveArchitectureDiagram />
            ) : (
              <img
                src="/figures/fig1_computer_functional_units.png"
                alt="Functional Units"
                className="rounded-xl border border-slate-800 w-full"
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
              <div className="p-4 rounded-xl bg-slate-900/80 border-l-4 border-cyan-500">
                <strong className="text-cyan-400 block mb-1">Address Bus (Uni-directional)</strong>
                <span className="text-slate-400">Carries memory cell address driven exclusively by CPU MAR or PC. Maximum addressable space = 2^n bytes.</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/80 border-l-4 border-emerald-500">
                <strong className="text-emerald-400 block mb-1">Data Bus (Bi-directional)</strong>
                <span className="text-slate-400">Transfers opcodes and operands bidirectionally. High-impedance (Hi-Z) states prevent electrical bus collision.</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/80 border-l-4 border-indigo-500">
                <strong className="text-indigo-400 block mb-1">Control Bus (Multi-directional)</strong>
                <span className="text-slate-400">Coordinates strobes: /MEMR (Memory Read), /MEMW (Memory Write), SYS_CLK, and interrupt vectors.</span>
              </div>
            </div>

            {/* Interactive Simulator */}
            <div className="p-6 rounded-xl bg-slate-950 border border-cyan-500/30 space-y-4">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                <Terminal className="w-4 h-4" />
                <span>Interactive System Tri-Bus Simulator</span>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1 font-mono">Bus Cycle</label>
                  <select
                    value={busCycleOp}
                    onChange={(e) => setBusCycleOp(e.target.value)}
                    className="bg-slate-900 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-mono"
                  >
                    <option value="fetch">1. Opcode Fetch (PC &rarr; MAR &rarr; Memory &rarr; MDR &rarr; IR)</option>
                    <option value="read">2. Memory Read (Address &rarr; /MEMR &rarr; Data Bus &rarr; MDR)</option>
                    <option value="write">3. Memory Write (Address &rarr; ACC &rarr; Data Bus &rarr; /MEMW &rarr; RAM)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1 font-mono">Address (0-255)</label>
                  <input
                    type="number"
                    min="0"
                    max="255"
                    value={busAddr}
                    onChange={(e) => setBusAddr(Number(e.target.value))}
                    className="bg-slate-900 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-mono w-24"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1 font-mono">Data Byte (0-255)</label>
                  <input
                    type="number"
                    min="0"
                    max="255"
                    value={busData}
                    onChange={(e) => setBusData(Number(e.target.value))}
                    className="bg-slate-900 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-mono w-24"
                  />
                </div>

                <button
                  type="button"
                  onClick={runBusCycle}
                  className="mt-5 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold text-xs shadow-md"
                >
                  Execute Bus Cycle
                </button>
              </div>

              <pre className="p-4 rounded-lg bg-black text-cyan-400 font-mono text-xs overflow-x-auto border border-slate-800 leading-relaxed whitespace-pre-wrap">
                {busLog}
              </pre>
            </div>

            {/* Advanced Hardware Workbench: T-States, Contention Sandbox, Wire LEDs & RAM Matrix */}
            <SystemBusWorkbench onOpenScope={() => setIsScopeOpen(true)} />
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 2 & 3: BOOLEAN LOGIC & UNIVERSAL GATES
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'task23' && (
          <div className="glass-card rounded-2xl p-6 lg:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-100 mb-1">Tasks 2 & 3: Boolean Minimization & Universal Gate Topologies</h2>
              <p className="text-sm text-slate-400">
                Target Canonical Function: <code className="text-cyan-400 font-bold">F(A, B, C) = &Sigma; m(1, 2, 5, 7)</code>. Minimized SOP: <code className="text-emerald-400 font-bold">F = AC + B'C + A'BC'</code>.
              </p>
            </div>

            {/* Section 1: Interactive Live Boolean Gate Panel */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-cyan-400" />
                    <span>Live Boolean Gate Vector Controller</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Toggle input switches or click any row in the Canonical Truth Table below to evaluate.
                  </p>
                </div>

                <div className={`px-4 py-2 rounded-xl font-mono text-sm border flex items-center gap-3 ${
                  boolOut === 1 
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400' 
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}>
                  <span>Current Vector: <strong>m{mintermIndex} (A={aVal}, B={bVal}, C={cVal})</strong></span>
                  <span className="text-base font-extrabold px-3 py-1 rounded bg-black/50 border border-slate-700">
                    F = {boolOut} ({boolOut ? 'HIGH' : 'LOW'})
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {[
                  { label: 'Input A', val: boolA, set: setBoolA, color: 'text-cyan-400', activeBg: 'bg-cyan-500/20 border-cyan-400' },
                  { label: 'Input B', val: boolB, set: setBoolB, color: 'text-indigo-400', activeBg: 'bg-indigo-500/20 border-indigo-400' },
                  { label: 'Input C', val: boolC, set: setBoolC, color: 'text-emerald-400', activeBg: 'bg-emerald-500/20 border-emerald-400' }
                ].map((inp) => (
                  <label
                    key={inp.label}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer text-xs font-mono transition-all select-none ${
                      inp.val ? inp.activeBg : 'bg-slate-800/80 border-slate-700 hover:border-slate-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={inp.val}
                      onChange={(e) => {
                        soundFX.playClick(inp.val ? 600 : 850);
                        inp.set(e.target.checked);
                      }}
                      className="accent-cyan-400 w-4 h-4 rounded cursor-pointer"
                    />
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-200">{inp.label}:</span>
                      <span className={`font-extrabold ${inp.val ? inp.color : 'text-slate-500'}`}>
                        {inp.val ? '1 (HIGH / 5V)' : '0 (LOW / 0V)'}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Section 2: Canonical 8-Row Truth Table (Click-to-Evaluate & Neon Highlight) */}
            <CanonicalTruthTable
              activeA={aVal}
              activeB={bVal}
              activeC={cVal}
              onSelectRow={(newA, newB, newC) => {
                setBoolA(newA === 1);
                setBoolB(newB === 1);
                setBoolC(newC === 1);
              }}
            />

            {/* Section 3: Interactive K-Map Matrix (3-Var vs 4-Var Switcher & Glowing Loops) */}
            <InteractiveKMapDiagram />

            {/* Section 4: Universal Gate Schematics (ANSI SVGs, De Morgan Visualizer & Silicon Benchmark) */}
            <InteractiveGatesDiagram
              propA={aVal}
              propB={bVal}
              propC={cVal}
              onToggleA={() => setBoolA(!boolA)}
              onToggleB={() => setBoolB(!boolB)}
              onToggleC={() => setBoolC(!boolC)}
            />
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 4: PRIORITY ENCODER & DEMUX
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'task4' && (
          <div className="glass-card rounded-2xl p-6 lg:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-100 mb-1">
                Task 4: Combinational MSI Building Blocks (Priority Encoder &amp; Demultiplexer)
              </h2>
              <p className="text-sm text-slate-400">
                Design and behavioral simulation of priority arbitration and address steering circuits, including 8085 interrupt vector handling and memory chip-select decoding.
              </p>
            </div>
            <InteractiveEncoderDemuxDiagram />
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 5 & 6: DATA REPRESENTATION & PARITY
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'task56' && (
          <div className="space-y-6">
            <BinaryDataWorkbench />
            <InteractiveParityDiagram />
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 7-10: RTL BUS & 4-BIT ALSU
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'task710' && (
          <div className="space-y-6">
            <RTLAndALSUWorkbench />
            <InteractiveRTLBusDiagram />
            <InteractiveALSUDiagram />
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 11: 8085 CASE STUDY
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'task11' && (
          <div className="space-y-6">
            <Microprocessor8085Workbench />
            <Interactive8085TraceDiagram />

            {/* Quick Switch to Assembly IDE */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-gradient-to-r from-cyan-950/40 to-slate-900 border border-cyan-500/30">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  <Code2 className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-cyan-300">Interactive 8085 Assembly Code Playground</h4>
                  <p className="text-xs text-slate-400">Write custom 8085 code, step line-by-line, and observe real-time registers, flags, and 7-segment output.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick(600);
                  setActiveTab('assembly');
                }}
                className="px-4 py-2 rounded-lg font-mono font-bold text-xs bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white shadow-lg shadow-cyan-500/25 flex items-center gap-2 cursor-pointer transition-all active:scale-95"
              >
                <span>OPEN ASSEMBLY IDE</span>
                <Code2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB: 8085 ASSEMBLY IDE PLAYGROUND
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'assembly' && (
          <div className="space-y-6">
            <AssemblyPlayground8085 />
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 12: INTEGRATED MINI COMPUTER
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'task12' && (
          <div className="space-y-6">
            <IntegratedMiniComputerWorkbench />
            <InteractiveMiniComputerDiagram />
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 13: REFLECTIONS
        ───────────────────────────────────────────────────────────── */}
        {activeTab === 'reflections' && (
          <AnimatedReflectionsAttainment
            onNavigateTab={(tabId) => {
              soundFX.playClick(600);
              setActiveTab(tabId);
            }}
          />
        )}
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500 font-mono">
        <p className="font-bold text-slate-400">Course Code: 25ESCS04 &bull; Computer Organization and Architecture</p>
        <p className="mt-1">Academic Year 2026–27 &bull; Experiential Learning Activity Submission &bull; Group 4</p>
        <p className="mt-1 text-slate-600">Built with React 18 &bull; TypeScript &bull; Tailwind CSS &bull; Node.js / Vite</p>
      </footer>

      {/* Floating Scope Quick Launcher */}
      {!isScopeOpen && (
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            setIsScopeOpen(true);
          }}
          className="fixed bottom-5 left-5 z-40 p-1 rounded-2xl bg-gradient-to-r from-cyan-500/50 via-indigo-500/40 to-teal-400/50 hover:from-cyan-400 hover:to-indigo-500 shadow-[0_0_35px_rgba(6,182,212,0.45)] hover:shadow-[0_0_50px_rgba(6,182,212,0.7)] backdrop-blur-xl transition-all duration-300 hover:scale-105 active:scale-95 group"
          title="Open Tek-4000 Oscilloscope &amp; Logic Analyzer Probe (L)"
        >
          {/* Animated Pulsing Ambient Halo */}
          <span className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-cyan-500/30 to-indigo-500/30 blur-md group-hover:blur-lg transition-all animate-pulse pointer-events-none" />

          <div className="relative px-3.5 py-2 rounded-[14px] bg-[#050a14]/95 border border-cyan-500/40 flex items-center gap-3 font-mono text-xs">
            {/* Live Animated Oscilloscope Square Wave Graphic */}
            <div className="relative w-9 h-5 bg-slate-950 rounded border border-cyan-500/40 overflow-hidden flex items-center justify-center shadow-inner">
              <svg className="w-full h-full text-cyan-400" viewBox="0 0 36 20">
                <path
                  d="M 0 15 L 6 15 L 6 5 L 12 5 L 12 15 L 18 15 L 18 5 L 24 5 L 24 15 L 30 15 L 30 5 L 36 5"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeDasharray="40"
                  strokeDashoffset="0"
                >
                  <animate attributeName="stroke-dashoffset" values="40; 0" dur="1.2s" repeatCount="indefinite" />
                </path>
              </svg>
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-transparent pointer-events-none" />
            </div>

            {/* Glowing Indicator Dot & Equalizer bars */}
            <div className="flex items-center gap-1">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500" />
              </span>
              <div className="flex items-end gap-0.5 h-3.5 ml-1">
                <span className="w-0.5 h-2 bg-cyan-400 animate-pulse rounded-full" />
                <span className="w-0.5 h-3.5 bg-emerald-400 animate-pulse rounded-full" style={{ animationDelay: '150ms' }} />
                <span className="w-0.5 h-2.5 bg-indigo-400 animate-pulse rounded-full" style={{ animationDelay: '300ms' }} />
              </div>
            </div>

            {/* Label */}
            <div className="flex flex-col text-left">
              <span className="font-extrabold text-[11px] sm:text-xs text-white tracking-wider flex items-center gap-1.5 group-hover:text-cyan-300 transition-colors">
                <Activity className="w-3.5 h-3.5 text-cyan-400 group-hover:rotate-12 transition-transform" />
                <span>OPEN LOGIC ANALYZER</span>
              </span>
              <span className="text-[9px] text-slate-400 font-mono tracking-tight hidden sm:inline">
                5-CH DIGITAL PROBE &bull; 3.072 MHz
              </span>
            </div>

            {/* Hotkey Badge */}
            <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold shadow-[0_0_8px_rgba(6,182,212,0.3)]">
              L
            </span>
          </div>
        </button>
      )}

      {/* Logic Analyzer Scope Modal */}
      <LogicAnalyzerScope
        isOpen={isScopeOpen}
        onClose={() => setIsScopeOpen(false)}
        busCycleOp={busCycleOp}
        addr={busAddr}
        data={busData}
      />

      {/* Cyber Command Palette Launcher */}
      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectTab={(tabId) => {
          soundFX.playClick(600);
          setActiveTab(tabId);
        }}
        onToggleScope={() => setIsScopeOpen(!isScopeOpen)}
        onReset={resetMiniComp}
        onStepClock={handleStepGlobalClock}
        onReplayBoot={() => setIsBooting(true)}
      />

      {/* ─────────────────────────────────────────────────────────────
          BOOT INTRO ANIMATED LOGO SPLASH SCREEN
      ───────────────────────────────────────────────────────────── */}
      {isBooting && (
        <BootIntroScreen
          onComplete={() => setIsBooting(false)}
        />
      )}
    </div>
  );
}
