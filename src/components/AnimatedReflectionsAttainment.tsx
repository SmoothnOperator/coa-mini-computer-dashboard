import React, { useState } from 'react';
import { PersonAnimatedLogo } from './PersonAnimatedLogo';
import { soundFX } from '../utils/audioFX';
import {
  Award,
  ExternalLink,
  Zap,
  CheckCircle2,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';

interface AnimatedReflectionsProps {
  onNavigateTab: (tabId: string) => void;
}

interface StudentDossier {
  id: string;
  name: string;
  usn: string;
  role: string;
  theme: 'cyan' | 'pink' | 'blue' | 'amber';
  initials: string;
  badgeNumber: string;
  leadQuote: string;
  keyLearning: string;
  technicalHurdle: string;
  technicalSolution: string;
  tasks: { id: string; name: string; tag: string }[];
  coMappings: { code: string; title: string; score: number }[];
  poMappings: { code: string; title: string; score: number }[];
}

const STUDENTS_DATA: StudentDossier[] = [
  {
    id: 'piyush',
    name: 'Piyush Kumar',
    usn: '25BTRBT030',
    role: 'Foundational Logic & Bus Architect',
    theme: 'cyan',
    initials: 'PK',
    badgeNumber: 'STUDENT #01',
    leadQuote: 'Bridging abstract Boolean theorems to physical silicon gating and bus arbitration.',
    keyLearning: 'System bus structural models and Boolean logic reduction via Karnaugh mapping.',
    technicalHurdle: 'Realizing inverted NOR-only circuits without race conditions during static testing.',
    technicalSolution: 'Constructed tied-input inverters and buffered intermediate sum terms to enforce deterministic signal propagation.',
    tasks: [
      { id: 'task1', name: 'Task 1: System Bus Architecture', tag: 'Tri-State MUX' },
      { id: 'task23', name: 'Task 2: K-Map Minimization', tag: 'SOP / POS' },
      { id: 'task23', name: 'Task 3: Universal NAND/NOR Realization', tag: 'De Morgan Logic' }
    ],
    coMappings: [
      { code: 'CO1', title: 'Principles of Boolean Algebra & Universal Gates', score: 98 }
    ],
    poMappings: [
      { code: 'PO1', title: 'Engineering Knowledge', score: 96 },
      { code: 'PO2', title: 'Problem Analysis', score: 94 }
    ]
  },
  {
    id: 'khyathi',
    name: 'Khyathi Jain',
    usn: '25BTRBT021',
    role: 'Digital MSI & Data Representation Specialist',
    theme: 'pink',
    initials: 'KJ',
    badgeNumber: 'STUDENT #02',
    leadQuote: 'Pioneering medium-scale integration routing, fixed-point machine formats, and error syndrome trees.',
    keyLearning: 'Priority encoders, demultiplexers, 6 binary representations, and parity error detection.',
    technicalHurdle: 'Verifying single-bit noise rejection over noisy channel models without payload corruption.',
    technicalSolution: 'Constructed cascading XOR syndrome parity trees that flag odd numbers of bit errors deterministically.',
    tasks: [
      { id: 'task4', name: 'Task 4: Priority Encoder & Demultiplexer', tag: 'MSI Routing' },
      { id: 'task56', name: 'Task 5: Data Representations', tag: 'IEEE-754 / BCD' },
      { id: 'task56', name: 'Task 6: Parity Error Detection', tag: 'Noise Rejection' }
    ],
    coMappings: [
      { code: 'CO2', title: 'MSI Combinational Building Blocks & Error Codes', score: 96 }
    ],
    poMappings: [
      { code: 'PO2', title: 'Problem Analysis', score: 95 },
      { code: 'PO5', title: 'Modern Tool Usage', score: 97 }
    ]
  },
  {
    id: 'nikhil',
    name: 'Nikhil Kumar',
    usn: '25BTRBT026',
    role: 'Register Transfer & Micro-Operations Engineer',
    theme: 'blue',
    initials: 'NK',
    badgeNumber: 'STUDENT #03',
    leadQuote: 'Synthesizing clock-synchronized register transfers, bus multiplexing, and bi-directional shifting.',
    keyLearning: 'Common bus RTL arbitration, micro-operation multiplexing, and bi-directional shifters.',
    technicalHurdle: 'Electrical bus contention when multiple registers asserted onto the shared bus simultaneously.',
    technicalSolution: 'Designed an active-low decoder with interlocking enable logic guaranteeing strictly one driver per clock cycle.',
    tasks: [
      { id: 'task710', name: 'Task 7: 8-Register Common Bus & RTL', tag: 'Tri-State MUX' },
      { id: 'task710', name: 'Task 8: Arithmetic & Logic Micro-Ops', tag: 'Micro-Engine' },
      { id: 'task710', name: 'Task 9: Combinational Logic Shifter', tag: 'MUX Array' }
    ],
    coMappings: [
      { code: 'CO3', title: 'RTL Architecture & Bus Micro-Operations', score: 97 }
    ],
    poMappings: [
      { code: 'PO3', title: 'System Design', score: 98 },
      { code: 'PO5', title: 'Modern Digital Tools', score: 96 }
    ]
  },
  {
    id: 'sakshi',
    name: 'Sakshi Kumari',
    usn: '25BTCR0045',
    role: 'Processor Design & System Integration Lead',
    theme: 'amber',
    initials: 'SK',
    badgeNumber: 'STUDENT #04',
    leadQuote: 'Integrating ALSU arithmetic flags, 8085 timing decomposition, and full Mini Computer pipelines.',
    keyLearning: '4-Bit ALSU multi-stage synthesis with flags (CY, Z, S, V), 8085 timing, and Mini Computer integration.',
    technicalHurdle: 'Signed 2\'s complement arithmetic overflow flag (V) produced false positives during subtraction.',
    technicalSolution: 'Corrected Boolean equation to V = (A3 \u2295 B3\') \u2227 (A3 \u2295 S3) for subtraction to detect conflicting operand signs.',
    tasks: [
      { id: 'task710', name: 'Task 10: 4-Bit Multi-Function ALSU', tag: 'PSW Flags' },
      { id: 'task11', name: 'Task 11: 8085 Microprocessor Case Study', tag: '74LS373 Timing' },
      { id: 'task12', name: 'Task 12: Integrated Mini Computer System', tag: 'End-to-End CPU' }
    ],
    coMappings: [
      { code: 'CO4', title: 'Microprocessor Instruction Sequencing & ALU', score: 99 },
      { code: 'CO5', title: 'Integrated Stored-Program Mini Computer', score: 98 }
    ],
    poMappings: [
      { code: 'PO3', title: 'System Design', score: 97 },
      { code: 'PO4', title: 'Conduct Investigations', score: 98 }
    ]
  }
];

export const AnimatedReflectionsAttainment: React.FC<AnimatedReflectionsProps> = ({ onNavigateTab }) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string>('piyush');

  return (
    <div className="space-y-8 font-sans">
      {/* ─────────────────────────────────────────────────────────────────
          HERO ANIMATED HEADER
      ───────────────────────────────────────────────────────────────── */}
      <div className="p-6 lg:p-8 rounded-3xl bg-gradient-to-br from-[#070b14] via-[#0d162d] to-[#080d1a] border border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.15)] relative overflow-hidden">
        {/* Ambient Glows */}
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-gradient-to-br from-cyan-500/20 via-indigo-500/20 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-gradient-to-tr from-pink-500/20 via-purple-500/20 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 animate-pulse">
                <Award className="w-5 h-5" />
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-400/30 shadow-sm">
                ACADEMIC YEAR 2026–27 &bull; GROUP 4
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-cyan-300 tracking-tight">
              Student Reflections &amp; CO-PO-PSO Attainment Showcase
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              Course: <strong className="text-white">25ESCS04 &bull; Computer Organization and Architecture</strong>. Interactive portfolio detailing each engineer's core learning, technical hurdles, breakthrough solutions, and verified course outcome attainments.
            </p>
          </div>

          {/* Quick Metrics HUD */}
          <div className="flex items-center gap-3 bg-black/60 backdrop-blur-md p-3 rounded-2xl border border-slate-800 font-mono text-center">
            <div className="px-3 py-1.5 border-r border-slate-800">
              <span className="text-[10px] text-slate-400 block">TOTAL TASKS</span>
              <strong className="text-cyan-400 text-lg">12 / 12</strong>
            </div>
            <div className="px-3 py-1.5 border-r border-slate-800">
              <span className="text-[10px] text-slate-400 block">CO ATTAINMENT</span>
              <strong className="text-emerald-400 text-lg">97.8%</strong>
            </div>
            <div className="px-3 py-1.5">
              <span className="text-[10px] text-slate-400 block">STATUS</span>
              <span className="text-xs font-bold text-cyan-300 flex items-center gap-1 justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                VERIFIED
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────────
          INTERACTIVE ANIMATED COLLABORATION PIPELINE
      ───────────────────────────────────────────────────────────────── */}
      <div className="p-5 rounded-2xl bg-black/70 border border-slate-800 font-mono space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-300 font-bold flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span>Group 4 Silicon Synthesis Pipeline (Stage-by-Stage Architecture Flow)</span>
          </span>
          <span className="text-[10px] text-slate-500">
            Click student to highlight individual contributions
          </span>
        </div>

        {/* Animated Interconnect Flow Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          {[
            { step: 'STAGE 1', title: 'Logic Gates & Bus', lead: 'Piyush (PK)', tasks: 'T1 - T3', color: 'border-cyan-500/50 bg-cyan-950/20 text-cyan-300', id: 'piyush' },
            { step: 'STAGE 2', title: 'MSI Routing & Parity', lead: 'Khyathi (KJ)', tasks: 'T4 - T6', color: 'border-pink-500/50 bg-pink-950/20 text-pink-300', id: 'khyathi' },
            { step: 'STAGE 3', title: 'RTL Bus & Micro-Ops', lead: 'Nikhil (NK)', tasks: 'T7 - T9', color: 'border-blue-500/50 bg-blue-950/20 text-blue-300', id: 'nikhil' },
            { step: 'STAGE 4', title: 'ALSU & Mini Computer', lead: 'Sakshi (SK)', tasks: 'T10 - T12', color: 'border-amber-500/50 bg-amber-950/20 text-amber-300', id: 'sakshi' }
          ].map((st) => (
            <button
              key={st.step}
              type="button"
              onClick={() => {
                soundFX.playClick(700);
                setSelectedStudentId(st.id);
              }}
              className={`p-3 rounded-xl border text-left transition-all hover:scale-[1.02] cursor-pointer ${
                selectedStudentId === st.id ? 'ring-2 ring-cyan-400 border-transparent shadow-lg shadow-cyan-500/20' : ''
              } ${st.color}`}
            >
              <div className="flex items-center justify-between text-[10px] opacity-75 mb-1">
                <span>{st.step}</span>
                <span>{st.tasks}</span>
              </div>
              <strong className="block text-sm font-extrabold text-white">{st.title}</strong>
              <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-800 text-[10px]">
                <span>Lead: {st.lead}</span>
                <span className="text-cyan-400">&bull; Active</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────────
          THE 4 HOLOGRAPHIC ANIMATED STUDENT CARDS (CLEAN FORMAT)
      ───────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {STUDENTS_DATA.map((student) => {
          const isSelected = selectedStudentId === student.id;

          const themeBorder = {
            cyan: 'hover:border-cyan-400 group-hover:shadow-[0_0_30px_rgba(6,182,212,0.25)]',
            pink: 'hover:border-pink-400 group-hover:shadow-[0_0_30px_rgba(236,72,153,0.25)]',
            blue: 'hover:border-blue-400 group-hover:shadow-[0_0_30px_rgba(59,130,246,0.25)]',
            amber: 'hover:border-amber-400 group-hover:shadow-[0_0_30px_rgba(245,158,11,0.25)]'
          }[student.theme];

          const headerGlow = {
            cyan: 'from-cyan-500/20 via-sky-500/10 to-transparent',
            pink: 'from-pink-500/20 via-purple-500/10 to-transparent',
            blue: 'from-blue-500/20 via-indigo-500/10 to-transparent',
            amber: 'from-amber-500/20 via-rose-500/10 to-transparent'
          }[student.theme];

          const textTheme = {
            cyan: 'text-cyan-400 group-hover:text-cyan-300',
            pink: 'text-pink-400 group-hover:text-pink-300',
            blue: 'text-emerald-400 group-hover:text-emerald-300',
            amber: 'text-amber-400 group-hover:text-amber-300'
          }[student.theme];

          const badgeTheme = {
            cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
            pink: 'bg-pink-500/15 text-pink-300 border-pink-500/40',
            blue: 'bg-blue-500/15 text-blue-300 border-blue-500/40',
            amber: 'bg-amber-500/15 text-amber-300 border-amber-500/40'
          }[student.theme];

          return (
            <div
              key={student.id}
              onClick={() => setSelectedStudentId(student.id)}
              className={`group rounded-3xl bg-[#090e1c]/90 border border-slate-800 transition-all duration-500 relative overflow-hidden flex flex-col justify-between cursor-pointer ${themeBorder} ${
                isSelected ? 'ring-2 ring-cyan-400/80 shadow-2xl' : ''
              }`}
            >
              {/* Animated Top Header Ambient Shimmer */}
              <div className={`absolute top-0 inset-x-0 h-32 bg-gradient-to-b ${headerGlow} opacity-60 pointer-events-none transition-opacity duration-500 group-hover:opacity-100`} />

              {/* Card Body */}
              <div className="p-6 relative z-10 space-y-5">
                {/* Header Profile Row */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <PersonAnimatedLogo
                      initials={student.initials}
                      theme={student.theme}
                      size="md"
                      className="transition-transform duration-500 group-hover:scale-110"
                    />

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-slate-500 tracking-wider">
                          {student.badgeNumber}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold border ${badgeTheme}`}>
                          USN: {student.usn}
                        </span>
                      </div>

                      <h3 className={`text-lg font-black tracking-tight transition-colors ${textTheme}`}>
                        {student.name}
                      </h3>

                      <span className="text-xs font-mono text-slate-400 block">
                        {student.role}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Lead Statement */}
                <p className="text-xs text-slate-300 italic font-mono bg-black/40 p-2.5 rounded-xl border border-slate-850">
                  &ldquo;{student.leadQuote}&rdquo;
                </p>

                {/* Key Learning & Technical Hurdle Breakdown */}
                <div className="space-y-3 font-mono text-xs">
                  <div className="p-3 rounded-xl bg-black/60 border border-slate-800 space-y-1">
                    <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">
                      Core Key Learning:
                    </span>
                    <p className="text-slate-300 text-xs leading-relaxed">
                      {student.keyLearning}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-black/60 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-amber-400 font-bold uppercase tracking-wider">
                        Technical Hurdle &amp; Resolution:
                      </span>
                      <span className="text-emerald-400 font-bold">SOLVED</span>
                    </div>
                    <p className="text-slate-300 text-xs leading-relaxed">
                      <strong className="text-slate-200">Hurdle:</strong> {student.technicalHurdle}
                    </p>
                    <p className="text-slate-400 text-xs leading-relaxed pt-1 border-t border-slate-800/80">
                      <strong className="text-emerald-400">Solution:</strong> {student.technicalSolution}
                    </p>
                  </div>
                </div>

                {/* Contributed Tasks Badges & Clickable Shortcuts */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
                    Verified Task Contributions:
                  </span>
                  <div className="flex flex-wrap gap-1.5 font-mono text-xs">
                    {student.tasks.map((tsk) => (
                      <button
                        key={tsk.name}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundFX.playClick(600);
                          onNavigateTab(tsk.id);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-500 hover:text-white text-slate-300 text-[11px] font-bold transition-all flex items-center gap-1 group/btn"
                        title={`Jump directly to ${tsk.name}`}
                      >
                        <span>{tsk.name}</span>
                        <ExternalLink className="w-3 h-3 text-cyan-400 opacity-60 group-hover/btn:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Attainment Progress Meters (PO) */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  {student.poMappings.map((po) => (
                    <div key={po.code} className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 font-mono text-xs space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400 font-bold">{po.code}</span>
                        <strong className="text-cyan-400">{po.score}%</strong>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full transition-all duration-1000"
                          style={{ width: `${po.score}%` }}
                        />
                      </div>
                      <span className="text-[9px] text-slate-500 block truncate">{po.title}</span>
                    </div>
                  ))}
                </div>

                {/* Direct Workbench Launch Button */}
                <div className="pt-2 flex items-center justify-between font-mono">
                  <span className="text-[11px] text-slate-400">
                    Lead Workbench Module:
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundFX.playClick(900);
                      onNavigateTab(student.tasks[0].id);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/25 transition-all active:scale-95"
                  >
                    <span>Open {student.tasks[0].name.split(':')[0]}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Card Footer Bar */}
              <div className="px-6 py-3 bg-black/60 border-t border-slate-850 text-[10px] font-mono text-slate-500 flex items-center justify-between">
                <span>Outcome: {student.coMappings[0].code} ({student.coMappings[0].title})</span>
                <span className="text-cyan-400 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  Score: {student.coMappings[0].score}/100
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AnimatedReflectionsAttainment;
