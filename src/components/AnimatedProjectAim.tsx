import React, { useState } from 'react';
import { soundFX } from '../utils/audioFX';
import {
  Target,
  Sparkles,
  Cpu,
  Layers,
  GraduationCap,
  CheckCircle2,
  Zap,
  ArrowRight
} from 'lucide-react';

export const AnimatedProjectAim: React.FC = () => {
  const [activeObjective, setActiveObjective] = useState<number>(0);

  const OBJECTIVES = [
    {
      id: 0,
      tag: 'CORE AIM',
      title: 'Operational 4-Bit Mini Computer Synthesis',
      description:
        'To provide hands-on experiential learning by designing, simulating, and verifying fundamental computer-organization components covered in Units 1 and 2, synthesizing them into a functional 4-bit operational conceptual Mini Computer System.',
      highlight: 'End-to-End Synchronous Datapath Architecture',
      metrics: '12 Lab Tasks &bull; Zero Contention Bus'
    },
    {
      id: 1,
      tag: 'UNIT 1 FOCUS',
      title: 'Tri-Bus Interconnection & Logic Optimization',
      description:
        'Model the physical separation of Address, Data, and Control buses to eliminate electrical bus collision; minimize complex Boolean networks using 4-variable Karnaugh mapping and universal NAND/NOR logic gate implementations.',
      highlight: 'Tri-Bus Arbitration & K-Map Prime Implicants',
      metrics: 'Tasks 1, 2, 3 &bull; PO1 & PO2 Attainment'
    },
    {
      id: 2,
      tag: 'UNIT 2 FOCUS',
      title: 'MSI Routing, Parity & Register Transfer (RTL)',
      description:
        'Realize priority encoders, 1-to-4 demultiplexers, 2\'s complement binary arithmetic, and odd/even parity error detection trees. Construct common bus register transfer architectures using tri-state multiplexers and 4-bit ALSU.',
      highlight: 'Common Bus Multiplexing & 4-Bit ALSU',
      metrics: 'Tasks 4 to 10 &bull; PO3 & PO5 Attainment'
    },
    {
      id: 3,
      tag: 'INTEGRATION',
      title: 'Intel 8085 Case Study & Multi-Cycle Execution',
      description:
        'Trace instruction machine cycles (Opcode Fetch, Memory Read/Write, I/O) on Intel 8085 architecture and execute a full 4-step instruction pipeline running arithmetic and bitwise logic operations into 7-segment output ports.',
      highlight: '3.072 MHz Phase Lock & Execution Pipeline',
      metrics: 'Tasks 11 & 12 &bull; PO4 & PO5 Attainment'
    }
  ];

  return (
    <div className="relative glass-card rounded-2xl p-6 lg:p-8 space-y-6 overflow-hidden border border-cyan-500/25 hover:border-cyan-500/40 transition-all duration-300">
      {/* 1. Ambient Background Glow & Scanning Laser Pulse */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-gradient-to-br from-cyan-500/15 via-indigo-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-gradient-to-tr from-blue-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Cyber Corner Crosshairs */}
      <div className="absolute top-2 right-2 text-[10px] font-mono text-cyan-500/30 select-none">+</div>
      <div className="absolute top-2 left-2 text-[10px] font-mono text-cyan-500/30 select-none">+</div>
      <div className="absolute bottom-2 right-2 text-[10px] font-mono text-cyan-500/30 select-none">+</div>
      <div className="absolute bottom-2 left-2 text-[10px] font-mono text-cyan-500/30 select-none">+</div>

      {/* 2. Top Header HUD with Radar Icon */}
      <div className="flex flex-wrap items-center justify-between gap-4 relative z-10 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-3.5">
          {/* Animated Target / Radar Icon Badge */}
          <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-950/80 to-slate-900 border border-cyan-500/40 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.25)] group">
            {/* Concentric rotating radar rings */}
            <div className="absolute inset-0 rounded-xl border border-cyan-400/30 animate-ping opacity-40 pointer-events-none" />
            <Target className="w-5 h-5 text-cyan-400 group-hover:rotate-45 transition-transform duration-500" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                <span>1. Project Aim & Educational Objectives</span>
              </h2>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.15)]">
                <Sparkles className="w-3 h-3 text-cyan-400 animate-pulse" />
                <span>EXPERIENTIAL LEARNING</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Course 25ESCS04 &bull; Computer Organization and Architecture Curriculum Milestone
            </p>
          </div>
        </div>

        {/* Live Syllabus Compliance Tag */}
        <div className="flex items-center gap-2 font-mono text-xs text-slate-400 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 shadow-inner">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>UNITS 1 & 2 ACCREDITED</span>
        </div>
      </div>

      {/* 3. Activity Title Card with Neon Accent Track */}
      <div className="relative p-4 sm:p-5 rounded-xl bg-gradient-to-r from-cyan-950/30 via-slate-900/60 to-slate-900/30 border border-cyan-500/30 shadow-lg group hover:border-cyan-400/60 transition-all">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-mono font-extrabold bg-cyan-500 text-slate-950 tracking-wider shadow-sm w-fit">
            <Zap className="w-3 h-3 text-slate-950" />
            ACTIVITY TITLE
          </span>
          <h3 className="text-sm sm:text-base font-bold text-slate-100 group-hover:text-cyan-200 transition-colors">
            Design and Simulation of a Mini Computer System Using Digital Logic, Registers, Micro-Operations and 8085 Instructions
          </h3>
        </div>
        <p className="text-xs text-slate-400 font-mono pl-0.5">
          Autonomous hardware synthesis combining combinatorial gates, sequential MSI modules, tri-state common bus, and microprocessor firmware.
        </p>
      </div>

      {/* 4. Interactive Objectives & Learning Matrix Explorer */}
      <div className="space-y-3">
        {/* Navigation Tabs for Aim / Units */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2">
          {OBJECTIVES.map((obj, idx) => (
            <button
              key={obj.id}
              type="button"
              onClick={() => {
                soundFX.playClick(650 + idx * 50);
                setActiveObjective(idx);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeObjective === idx
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/25 scale-[1.02]'
                  : 'bg-slate-900/70 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <span>{obj.tag}</span>
              {activeObjective === idx && <ArrowRight className="w-3 h-3 text-cyan-200" />}
            </button>
          ))}
        </div>

        {/* Active Objective Spotlight Card */}
        <div className="p-4 sm:p-5 rounded-xl bg-slate-950/70 border border-slate-800/80 transition-all duration-300 space-y-3 relative overflow-hidden">
          {/* Subtle watermarked unit background */}
          <div className="absolute right-4 bottom-2 text-6xl font-extrabold font-mono text-slate-900/50 select-none pointer-events-none">
            0{activeObjective + 1}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-extrabold text-sm sm:text-base text-cyan-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>{OBJECTIVES[activeObjective].title}</span>
            </h4>
            <span className="text-[11px] font-mono text-slate-400 px-2.5 py-0.5 rounded bg-slate-900 border border-slate-800">
              {OBJECTIVES[activeObjective].metrics}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans relative z-10">
            {OBJECTIVES[activeObjective].description}
          </p>

          <div className="pt-2 border-t border-slate-900 flex items-center gap-2 text-xs font-mono text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Target Milestone: <strong className="text-white">{OBJECTIVES[activeObjective].highlight}</strong></span>
          </div>
        </div>
      </div>

      {/* 5. Animated Cyber Metadata HUD Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
        {/* Course Card */}
        <div
          onClick={() => soundFX.playClick(600)}
          className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-cyan-500/40 hover:bg-slate-900/90 transition-all cursor-pointer group hover:shadow-[0_0_15px_rgba(6,182,212,0.15)]"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-mono text-slate-500 font-bold uppercase block">COURSE CODE</span>
            <Cpu className="w-4 h-4 text-cyan-400 group-hover:rotate-12 transition-transform" />
          </div>
          <strong className="text-sm font-bold text-slate-100 group-hover:text-cyan-300 font-mono transition-colors block">
            25ESCS04 (COA)
          </strong>
          <span className="text-[11px] text-slate-400 font-mono block mt-0.5">Computer Org &amp; Arch</span>
        </div>

        {/* Programme Card */}
        <div
          onClick={() => soundFX.playClick(650)}
          className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-indigo-500/40 hover:bg-slate-900/90 transition-all cursor-pointer group hover:shadow-[0_0_15px_rgba(99,102,241,0.15)]"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-mono text-slate-500 font-bold uppercase block">PROGRAMME</span>
            <Layers className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
          </div>
          <strong className="text-sm font-bold text-slate-100 group-hover:text-indigo-300 font-mono transition-colors block">
            B.Tech Blockchain
          </strong>
          <span className="text-[11px] text-slate-400 font-mono block mt-0.5">CSE Specialization</span>
        </div>

        {/* Semester Card */}
        <div
          onClick={() => soundFX.playClick(700)}
          className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-emerald-500/40 hover:bg-slate-900/90 transition-all cursor-pointer group hover:shadow-[0_0_15px_rgba(16,185,129,0.15)]"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-mono text-slate-500 font-bold uppercase block">SEMESTER</span>
            <GraduationCap className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <strong className="text-sm font-bold text-slate-100 group-hover:text-emerald-300 font-mono transition-colors block">
            III Semester
          </strong>
          <span className="text-[11px] text-slate-400 font-mono block mt-0.5">AY 2026–2027</span>
        </div>
      </div>
    </div>
  );
};
