import React, { useState, useEffect } from 'react';
import { soundFX } from '../utils/audioFX';
import {
  Cpu,
  Play,
  RotateCcw,
  Activity,
  Clock,
  Layers,
  Sliders,
  Sparkles,
  ChevronRight
} from 'lucide-react';

// -----------------------------------------------------------------------------
// CONTROL WORD & PIPELINE TYPES
// -----------------------------------------------------------------------------
interface PipelineState {
  step: number;
  stateLabel: string;
  phaseTitle: string;
  busSource: 'INPR' | 'RegB' | 'RegC' | 'ACC' | 'HIGH_Z';
  busSourceCode: string;
  activeBusValue: number;
  alsuOp: string;
  alsuOpCode: string;
  alsuInputA: number;
  alsuInputB: number;
  alsuResult: number;
  ldACC: boolean;
  ldOUTR: boolean;
  ldRegB: boolean;
  ldRegC: boolean;
  ldFlags: boolean;
  controlWordHex: string;
  accVal: number;
  regBVal: number;
  regCVal: number;
  outrVal: number;
  flagCY: number;
  flagZ: number;
  flagS: number;
  flagV: number;
  narrative: string;
}

// 7-Segment segment lookup: a, b, c, d, e, f, g
const SEVEN_SEG_MAP: { [key: number]: { a: boolean; b: boolean; c: boolean; d: boolean; e: boolean; f: boolean; g: boolean; hex: string } } = {
  0x0: { a: true, b: true, c: true, d: true, e: true, f: true, g: false, hex: '0' },
  0x1: { a: false, b: true, c: true, d: false, e: false, f: false, g: false, hex: '1' },
  0x2: { a: true, b: true, c: false, d: true, e: true, f: false, g: true, hex: '2' },
  0x3: { a: true, b: true, c: true, d: true, e: false, f: false, g: true, hex: '3' },
  0x4: { a: false, b: true, c: true, d: false, e: false, f: true, g: true, hex: '4' },
  0x5: { a: true, b: false, c: true, d: true, e: false, f: true, g: true, hex: '5' },
  0x6: { a: true, b: false, c: true, d: true, e: true, f: true, g: true, hex: '6' },
  0x7: { a: true, b: true, c: true, d: false, e: false, f: false, g: false, hex: '7' },
  0x8: { a: true, b: true, c: true, d: true, e: true, f: true, g: true, hex: '8' },
  0x9: { a: true, b: true, c: true, d: true, e: false, f: true, g: true, hex: '9' },
  0xa: { a: true, b: true, c: true, d: false, e: true, f: true, g: true, hex: 'A' },
  0xb: { a: false, b: false, c: true, d: true, e: true, f: true, g: true, hex: 'b' },
  0xc: { a: true, b: false, c: false, d: true, e: true, f: true, g: false, hex: 'C' },
  0xd: { a: false, b: true, c: true, d: true, e: true, f: false, g: true, hex: 'd' },
  0xe: { a: true, b: false, c: false, d: true, e: true, f: true, g: true, hex: 'E' },
  0xf: { a: true, b: false, c: false, d: false, e: true, f: true, g: true, hex: 'F' }
};

export const IntegratedMiniComputerWorkbench: React.FC = () => {
  // Master navigation tabs: 'capstone' | 'schematic' | 'sequencer' | 'custom' | 'display'
  const [tab, setTab] = useState<'capstone' | 'schematic' | 'sequencer' | 'custom' | 'display'>('capstone');

  // Initial Inputs for Capstone Program: default B=5, C=3
  const [initB, setInitB] = useState<number>(5);
  const [initC, setInitC] = useState<number>(3);

  // --------------------------------------------------------------------------
  // MODULE 1 & 2: CAPSTONE PROGRAM PIPELINE GENERATOR (T0 to T6)
  // --------------------------------------------------------------------------
  const [capstoneStep, setCapstoneStep] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);

  // Dynamically calculate states based on initial inputs
  const sumVal = (initB + initC) & 0xf;
  const sumCY = (initB + initC) > 15 ? 1 : 0;
  const b3 = (initB >> 3) & 1;
  const c3 = (initC >> 3) & 1;
  const s3 = (sumVal >> 3) & 1;
  const sumV = b3 === c3 && b3 !== s3 ? 1 : 0;

  const xorVal = (sumVal ^ initB) & 0xf;
  const xorS = (xorVal >> 3) & 1;
  const xorZ = xorVal === 0 ? 1 : 0;

  const pipelineStates: PipelineState[] = [
    {
      step: 0,
      stateLabel: 'T0',
      phaseTitle: 'Initial Bus Arbitration & Operand Routing',
      busSource: 'RegB',
      busSourceCode: '001 (RegB)',
      activeBusValue: initB,
      alsuOp: 'PASS_A',
      alsuOpCode: '000',
      alsuInputA: initB,
      alsuInputB: initC,
      alsuResult: initB,
      ldACC: false,
      ldOUTR: false,
      ldRegB: false,
      ldRegC: false,
      ldFlags: false,
      controlWordHex: '0x1000',
      accVal: 0,
      regBVal: initB,
      regCVal: initC,
      outrVal: 0,
      flagCY: 0,
      flagZ: 0,
      flagS: 0,
      flagV: 0,
      narrative: `Sequencer asserts Bus_Source = RegB (${initB}). Input A of ALSU receives ${initB}, while RegC drives Input B (${initC}). ACC holds 0.`
    },
    {
      step: 1,
      stateLabel: 'T1',
      phaseTitle: 'ALSU Arithmetic Addition Phase',
      busSource: 'RegB',
      busSourceCode: '001 (RegB)',
      activeBusValue: initB,
      alsuOp: 'ADD',
      alsuOpCode: '001 (ADD)',
      alsuInputA: initB,
      alsuInputB: initC,
      alsuResult: sumVal,
      ldACC: false,
      ldOUTR: false,
      ldRegB: false,
      ldRegC: false,
      ldFlags: true,
      controlWordHex: '0x1102',
      accVal: 0,
      regBVal: initB,
      regCVal: initC,
      outrVal: 0,
      flagCY: sumCY,
      flagZ: sumVal === 0 ? 1 : 0,
      flagS: s3,
      flagV: sumV,
      narrative: `ALSU opcode set to ADD (A + B). 4-Bit Adder computes ${initB} + ${initC} = ${sumVal} (0b${sumVal.toString(2).padStart(4, '0')}). Condition flags evaluated.`
    },
    {
      step: 2,
      stateLabel: 'T2',
      phaseTitle: 'Accumulator Latch Strobe (LD_ACC)',
      busSource: 'RegB',
      busSourceCode: '001 (RegB)',
      activeBusValue: initB,
      alsuOp: 'ADD',
      alsuOpCode: '001 (ADD)',
      alsuInputA: initB,
      alsuInputB: initC,
      alsuResult: sumVal,
      ldACC: true,
      ldOUTR: false,
      ldRegB: false,
      ldRegC: false,
      ldFlags: true,
      controlWordHex: '0x110A',
      accVal: sumVal,
      regBVal: initB,
      regCVal: initC,
      outrVal: 0,
      flagCY: sumCY,
      flagZ: sumVal === 0 ? 1 : 0,
      flagS: s3,
      flagV: sumV,
      narrative: `Clock pulse latches result ${sumVal} into Accumulator (ACC \u2190 ${sumVal}). Flags: CY=${sumCY}, Z=${sumVal === 0 ? 1 : 0}, S=${s3}, V=${sumV}.`
    },
    {
      step: 3,
      stateLabel: 'T3',
      phaseTitle: 'Accumulator Bus Placement & Feedback Route',
      busSource: 'ACC',
      busSourceCode: '100 (ACC)',
      activeBusValue: sumVal,
      alsuOp: 'PASS_A',
      alsuOpCode: '000',
      alsuInputA: sumVal,
      alsuInputB: initB,
      alsuResult: sumVal,
      ldACC: false,
      ldOUTR: false,
      ldRegB: false,
      ldRegC: false,
      ldFlags: false,
      controlWordHex: '0x4000',
      accVal: sumVal,
      regBVal: initB,
      regCVal: initC,
      outrVal: 0,
      flagCY: sumCY,
      flagZ: sumVal === 0 ? 1 : 0,
      flagS: s3,
      flagV: sumV,
      narrative: `Sequencer switches MUX to assert Bus_Source = ACC (${sumVal}). Input A of ALSU now receives ACC (${sumVal}), and Input B receives RegB (${initB}).`
    },
    {
      step: 4,
      stateLabel: 'T4',
      phaseTitle: 'ALSU Bitwise XOR Logic Computation',
      busSource: 'ACC',
      busSourceCode: '100 (ACC)',
      activeBusValue: sumVal,
      alsuOp: 'XOR',
      alsuOpCode: '110 (XOR)',
      alsuInputA: sumVal,
      alsuInputB: initB,
      alsuResult: xorVal,
      ldACC: false,
      ldOUTR: false,
      ldRegB: false,
      ldRegC: false,
      ldFlags: true,
      controlWordHex: '0x4602',
      accVal: sumVal,
      regBVal: initB,
      regCVal: initC,
      outrVal: 0,
      flagCY: 0,
      flagZ: xorZ,
      flagS: xorS,
      flagV: 0,
      narrative: `ALSU opcode set to 110 (XOR). Logic array calculates ${sumVal} XOR ${initB} = ${xorVal} (0x${xorVal.toString(16).toUpperCase()}, 0b${xorVal.toString(2).padStart(4, '0')}).`
    },
    {
      step: 5,
      stateLabel: 'T5',
      phaseTitle: 'Accumulator Final Update (ACC \u2190 Result)',
      busSource: 'ACC',
      busSourceCode: '100 (ACC)',
      activeBusValue: sumVal,
      alsuOp: 'XOR',
      alsuOpCode: '110 (XOR)',
      alsuInputA: sumVal,
      alsuInputB: initB,
      alsuResult: xorVal,
      ldACC: true,
      ldOUTR: false,
      ldRegB: false,
      ldRegC: false,
      ldFlags: true,
      controlWordHex: '0x460A',
      accVal: xorVal,
      regBVal: initB,
      regCVal: initC,
      outrVal: 0,
      flagCY: 0,
      flagZ: xorZ,
      flagS: xorS,
      flagV: 0,
      narrative: `Clock edge clocks XOR result ${xorVal} (0x${xorVal.toString(16).toUpperCase()}) into Accumulator (ACC \u2190 0x${xorVal.toString(16).toUpperCase()}).`
    },
    {
      step: 6,
      stateLabel: 'T6',
      phaseTitle: 'Output Latch Strobe & 7-Segment Render',
      busSource: 'ACC',
      busSourceCode: '100 (ACC)',
      activeBusValue: xorVal,
      alsuOp: 'TRANSFER_A',
      alsuOpCode: '000',
      alsuInputA: xorVal,
      alsuInputB: 0,
      alsuResult: xorVal,
      ldACC: false,
      ldOUTR: true,
      ldRegB: false,
      ldRegC: false,
      ldFlags: false,
      controlWordHex: '0x4014',
      accVal: xorVal,
      regBVal: initB,
      regCVal: initC,
      outrVal: xorVal,
      flagCY: 0,
      flagZ: xorZ,
      flagS: xorS,
      flagV: 0,
      narrative: `Bus carries ACC (${xorVal}) to Output Register. LD_OUTR asserted. OUTR latches 0x${xorVal.toString(16).toUpperCase()} (${xorVal}). Dual 7-segment hex display lights up!`
    }
  ];

  const currentSnapshot = pipelineStates[capstoneStep];

  // Auto-play timer effect
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (isAutoPlaying) {
      timer = setInterval(() => {
        setCapstoneStep((prev) => {
          if (prev >= pipelineStates.length - 1) {
            setIsAutoPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1200);
    }
    return () => clearInterval(timer);
  }, [isAutoPlaying, pipelineStates.length]);

  // --------------------------------------------------------------------------
  // MODULE 3: CUSTOM MICRO-CODE SANDBOX STATE
  // --------------------------------------------------------------------------
  const [customB, setCustomB] = useState<number>(7);
  const [customC, setCustomC] = useState<number>(4);
  const [customACC, setCustomACC] = useState<number>(0);
  const [customOUTR, setCustomOUTR] = useState<number>(0);
  const [customOp, setCustomOp] = useState<string>('ADD');
  const [customLog, setCustomLog] = useState<string>('Select operands and ALSU operation, then trigger execute.');

  const executeCustomALSU = () => {
    soundFX.playClick(900);
    let res = 0;
    if (customOp === 'ADD') res = (customB + customC) & 0xf;
    else if (customOp === 'SUB') res = (customB - customC) & 0xf;
    else if (customOp === 'AND') res = (customB & customC) & 0xf;
    else if (customOp === 'OR') res = (customB | customC) & 0xf;
    else if (customOp === 'XOR') res = (customB ^ customC) & 0xf;
    else if (customOp === 'INC_B') res = (customB + 1) & 0xf;
    else if (customOp === 'DEC_B') res = (customB - 1) & 0xf;
    else if (customOp === 'SHL_B') res = (customB << 1) & 0xf;
    else if (customOp === 'SHR_B') res = (customB >> 1) & 0xf;

    setCustomACC(res);
    setCustomOUTR(res);
    setCustomLog(`Custom Micro-Op [${customOp}]: Input B=${customB}, C=${customC} \u2192 Result F=${res} (0x${res.toString(16).toUpperCase()}) clocked into ACC and OUTR.`);
  };

  // --------------------------------------------------------------------------
  // RENDER DUAL 7-SEGMENT DISPLAY COMPONENT
  // --------------------------------------------------------------------------
  const renderSevenSegment = (digitVal: number) => {
    const s = SEVEN_SEG_MAP[digitVal & 0xf] || SEVEN_SEG_MAP[0];
    return (
      <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-black border-2 border-slate-800 shadow-inner">
        <svg viewBox="0 0 100 160" className="w-16 h-28 drop-shadow-[0_0_15px_rgba(6,182,212,0.6)] animate-phosphor">
          {/* Segment A (Top) */}
          <polygon
            points="20,12 80,12 70,22 30,22"
            className={s.a ? 'fill-cyan-400 stroke-cyan-300 filter drop-shadow-[0_0_8px_#22d3ee]' : 'fill-slate-900 stroke-slate-800'}
          />
          {/* Segment B (Top Right) */}
          <polygon
            points="82,14 82,74 72,66 72,24"
            className={s.b ? 'fill-cyan-400 stroke-cyan-300 filter drop-shadow-[0_0_8px_#22d3ee]' : 'fill-slate-900 stroke-slate-800'}
          />
          {/* Segment C (Bottom Right) */}
          <polygon
            points="82,86 82,146 72,136 72,94"
            className={s.c ? 'fill-cyan-400 stroke-cyan-300 filter drop-shadow-[0_0_8px_#22d3ee]' : 'fill-slate-900 stroke-slate-800'}
          />
          {/* Segment D (Bottom) */}
          <polygon
            points="20,148 80,148 70,138 30,138"
            className={s.d ? 'fill-cyan-400 stroke-cyan-300 filter drop-shadow-[0_0_8px_#22d3ee]' : 'fill-slate-900 stroke-slate-800'}
          />
          {/* Segment E (Bottom Left) */}
          <polygon
            points="18,86 18,146 28,136 28,94"
            className={s.e ? 'fill-cyan-400 stroke-cyan-300 filter drop-shadow-[0_0_8px_#22d3ee]' : 'fill-slate-900 stroke-slate-800'}
          />
          {/* Segment F (Top Left) */}
          <polygon
            points="18,14 18,74 28,66 28,24"
            className={s.f ? 'fill-cyan-400 stroke-cyan-300 filter drop-shadow-[0_0_8px_#22d3ee]' : 'fill-slate-900 stroke-slate-800'}
          />
          {/* Segment G (Middle) */}
          <polygon
            points="22,80 78,80 70,86 30,86"
            className={s.g ? 'fill-cyan-400 stroke-cyan-300 filter drop-shadow-[0_0_8px_#22d3ee]' : 'fill-slate-900 stroke-slate-800'}
          />
        </svg>
        <span className="font-mono text-cyan-400 text-xs font-bold drop-shadow-[0_0_6px_rgba(6,182,212,0.8)]">DIGIT {s.hex}</span>
      </div>
    );
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Workbench Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <h2 className="font-bold text-base sm:text-lg text-slate-100">
              Task 12: Integrated Mini Computer System Architecture &amp; Execution Pipeline
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              SYSTEM CAPSTONE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Complete physical synthesis of Tasks 7 to 10 into a synchronous single-bus computer: Sequencer (T0-T6), ALSU, Register Array, Condition Flags, and Dual 7-Segment Output.
          </p>
        </div>

        {/* Sub-tab Navigation */}
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1.5 rounded-xl font-mono text-xs flex-wrap">
          {[
            { id: 'capstone', label: '1. Capstone Program (T0-T6)' },
            { id: 'schematic', label: '2. Synchronous Bus Schematic' },
            { id: 'sequencer', label: '3. Control Sequencer ROM' },
            { id: 'custom', label: '4. Micro-Code Sandbox' },
            { id: 'display', label: '5. 7-Segment LED Decoder' }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundFX.playClick(600);
                setTab(t.id as typeof tab);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                tab === t.id
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────────────
          SUB-TAB 1: CAPSTONE PROGRAM EXECUTION PIPELINE (T0 - T6)
      ─────────────────────────────────────────────────────────────────── */}
      {tab === 'capstone' && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Operand B (0-15)</label>
                <input
                  type="number"
                  min="0"
                  max="15"
                  value={initB}
                  onChange={(e) => {
                    const v = Math.max(0, Math.min(15, Number(e.target.value)));
                    setInitB(v);
                    setCapstoneStep(0);
                  }}
                  className="bg-slate-950 border border-slate-700 px-2.5 py-1 rounded text-cyan-400 font-bold w-16"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Operand C (0-15)</label>
                <input
                  type="number"
                  min="0"
                  max="15"
                  value={initC}
                  onChange={(e) => {
                    const v = Math.max(0, Math.min(15, Number(e.target.value)));
                    setInitC(v);
                    setCapstoneStep(0);
                  }}
                  className="bg-slate-950 border border-slate-700 px-2.5 py-1 rounded text-cyan-400 font-bold w-16"
                />
              </div>

              <div className="pt-3">
                <span className="text-slate-400 text-[11px]">
                  Program Formula: <strong className="text-amber-300">ACC &larr; (RegB + RegC) &oplus; RegB &rarr; OUTR</strong>
                </span>
              </div>
            </div>

            {/* Stepper Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick(400);
                  setCapstoneStep(0);
                  setIsAutoPlaying(false);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white font-bold flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFX.playClick(800);
                  setIsAutoPlaying(!isAutoPlaying);
                }}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 border transition-all ${
                  isAutoPlaying
                    ? 'bg-amber-500 text-black border-amber-400 shadow-md shadow-amber-500/30'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                }`}
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isAutoPlaying ? 'Pause' : 'Auto Run Pipeline'}</span>
              </button>

              <button
                type="button"
                disabled={capstoneStep >= pipelineStates.length - 1}
                onClick={() => {
                  soundFX.playClick(850);
                  setCapstoneStep((prev) => Math.min(pipelineStates.length - 1, prev + 1));
                }}
                className="px-3 py-1.5 rounded-lg font-bold bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white shadow-md shadow-cyan-500/25 flex items-center gap-1"
              >
                <span>Step Forward</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Stepper Timeline Navigation */}
          <div className="grid grid-cols-2 sm:grid-cols-7 gap-1.5 font-mono text-xs">
            {pipelineStates.map((st, idx) => (
              <button
                key={st.stateLabel}
                type="button"
                onClick={() => {
                  soundFX.playClick(600 + idx * 40);
                  setCapstoneStep(idx);
                }}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  capstoneStep === idx
                    ? 'bg-cyan-500 text-white border-cyan-400 font-extrabold shadow-md shadow-cyan-500/30'
                    : capstoneStep > idx
                    ? 'bg-slate-900/90 border-emerald-500/30 text-emerald-400'
                    : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300'
                }`}
              >
                <span className="block text-[10px] opacity-75">STATE</span>
                <strong className="text-sm block">{st.stateLabel}</strong>
                <span className="text-[9px] block truncate">{st.alsuOp}</span>
              </button>
            ))}
          </div>

          {/* Active Phase Banner */}
          <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/30 font-mono space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-cyan-400 font-bold flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span>ACTIVE CLOCK STATE: {currentSnapshot.stateLabel} &bull; {currentSnapshot.phaseTitle}</span>
              </span>
              <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 font-bold">
                Control Word: {currentSnapshot.controlWordHex}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed border-t border-slate-800 pt-2">
              {currentSnapshot.narrative}
            </p>
          </div>

          {/* Live Mini Computer Hardware Telemetry Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 font-mono">
            {/* Registers and Bus Status */}
            <div className="md:col-span-8 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-200">CPU Register Array &amp; Common Bus</span>
                <span className="text-[10px] text-slate-500">4-Bit Internal Architecture</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className={`p-2.5 rounded-lg border transition-all ${
                  currentSnapshot.busSource === 'RegB' ? 'bg-amber-500/15 border-amber-400 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}>
                  <span className="text-[10px] text-slate-400 block">REGISTER B</span>
                  <strong className="text-base font-extrabold">{currentSnapshot.regBVal}</strong>
                  <span className="text-[10px] text-slate-500 block">0b{currentSnapshot.regBVal.toString(2).padStart(4, '0')}</span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
                  <span className="text-[10px] text-slate-400 block">REGISTER C</span>
                  <strong className="text-base font-extrabold">{currentSnapshot.regCVal}</strong>
                  <span className="text-[10px] text-slate-500 block">0b{currentSnapshot.regCVal.toString(2).padStart(4, '0')}</span>
                </div>

                <div className={`p-2.5 rounded-lg border transition-all ${
                  currentSnapshot.ldACC ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200 shadow-[0_0_10px_rgba(6,182,212,0.3)]' : 'bg-slate-950 border-slate-800 text-cyan-400'
                }`}>
                  <span className="text-[10px] text-slate-400 block">ACCUMULATOR (ACC)</span>
                  <strong className="text-base font-extrabold">{currentSnapshot.accVal}</strong>
                  <span className="text-[10px] text-slate-500 block">0x{currentSnapshot.accVal.toString(16).toUpperCase()} ({currentSnapshot.accVal.toString(2).padStart(4, '0')}b)</span>
                </div>

                <div className={`p-2.5 rounded-lg border transition-all ${
                  currentSnapshot.ldOUTR ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'bg-slate-950 border-slate-800 text-emerald-400'
                }`}>
                  <span className="text-[10px] text-slate-400 block">OUTPUT REG (OUTR)</span>
                  <strong className="text-base font-extrabold">{currentSnapshot.outrVal}</strong>
                  <span className="text-[10px] text-slate-500 block">0x{currentSnapshot.outrVal.toString(16).toUpperCase()} ({currentSnapshot.outrVal.toString(2).padStart(4, '0')}b)</span>
                </div>
              </div>

              {/* Common Bus Backbone Bar */}
              <div className="p-3 rounded-lg bg-black border border-cyan-500/50 text-xs flex flex-wrap items-center justify-between gap-2 shadow-[0_0_15px_rgba(6,182,212,0.25)] animate-glow-border">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="text-slate-400 font-bold">SHARED SYSTEM BUS:</span>
                  <strong className="text-cyan-300 text-sm">
                    {currentSnapshot.activeBusValue} (0x{currentSnapshot.activeBusValue.toString(16).toUpperCase()}, 0b{currentSnapshot.activeBusValue.toString(2).padStart(4, '0')})
                  </strong>
                </div>
                <div className="text-[11px] text-slate-400">
                  Driving Source: <strong className="text-white">{currentSnapshot.busSourceCode}</strong>
                </div>
              </div>

              {/* Status Flags (PSW) */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs pt-1">
                <div className={`p-2 rounded border ${currentSnapshot.flagZ ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-600'}`}>
                  <span className="block text-[9px]">ZERO (Z)</span>
                  <strong className="text-sm">{currentSnapshot.flagZ}</strong>
                </div>
                <div className={`p-2 rounded border ${currentSnapshot.flagCY ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-600'}`}>
                  <span className="block text-[9px]">CARRY (CY)</span>
                  <strong className="text-sm">{currentSnapshot.flagCY}</strong>
                </div>
                <div className={`p-2 rounded border ${currentSnapshot.flagS ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-600'}`}>
                  <span className="block text-[9px]">SIGN (S)</span>
                  <strong className="text-sm">{currentSnapshot.flagS}</strong>
                </div>
                <div className={`p-2 rounded border ${currentSnapshot.flagV ? 'bg-rose-500/20 border-rose-500 text-rose-300' : 'bg-slate-950 border-slate-800 text-slate-600'}`}>
                  <span className="block text-[9px]">OVERFLOW (V)</span>
                  <strong className="text-sm">{currentSnapshot.flagV}</strong>
                </div>
              </div>
            </div>

            {/* Dual 7-Segment Output Display */}
            <div className="md:col-span-4 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-200">OUTR 7-Segment Hex Display</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  currentSnapshot.step === 6 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-800 text-slate-500'
                }`}>
                  {currentSnapshot.step === 6 ? 'OUTPUT VALID' : 'LATCH PENDING'}
                </span>
              </div>

              {/* Display Units */}
              <div className="flex items-center justify-center gap-4 py-2">
                {renderSevenSegment(0)} {/* High nibble = 0 */}
                {renderSevenSegment(currentSnapshot.outrVal)} {/* Low nibble */}
              </div>

              <div className="p-2.5 rounded-lg bg-black/60 border border-slate-800 text-[11px] text-center text-slate-400">
                Final Result Rendered: <strong className="text-cyan-400 text-sm">0x0{currentSnapshot.outrVal.toString(16).toUpperCase()}</strong> ({currentSnapshot.outrVal} Dec)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          SUB-TAB 2: SYNCHRONOUS SINGLE-BUS HARDWARE SCHEMATIC
      ─────────────────────────────────────────────────────────────────── */}
      {tab === 'schematic' && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/30 via-slate-900 to-indigo-950/30 border border-cyan-500/30 space-y-2">
            <h3 className="font-bold text-sm text-cyan-300 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Mini Computer Single-Bus Physical Interconnect Topology</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Every processor register is interfaced to a single 8-bit common bus via tri-state buffers and MUX selection lines ($S_2, S_1, S_0$). The Control Sequencer executes clock pulses to steer data from source registers, through the multi-function ALSU, and into target registers ($ACC, OUTR$).
            </p>
          </div>

          {/* Interactive Schematic Diagram */}
          <div className="p-6 rounded-2xl bg-black border border-slate-800 font-mono shadow-2xl space-y-6 relative overflow-hidden">
            {/* Top Row: Registers Driving Bus */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className={`p-4 rounded-xl border-2 transition-all ${
                currentSnapshot.busSource === 'RegB' ? 'bg-amber-500/20 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)]' : 'bg-slate-900 border-slate-800'
              }`}>
                <div className="flex items-center justify-between pb-1 border-b border-slate-800 text-xs">
                  <span className="font-bold text-slate-200">Register B</span>
                  <span className="text-[10px] text-slate-500">MUX ID: 001</span>
                </div>
                <div className="text-lg font-extrabold text-amber-300 mt-2">{initB}</div>
                <span className="text-[10px] text-slate-500">0b{initB.toString(2).padStart(4, '0')}</span>
              </div>

              <div className="p-4 rounded-xl border-2 bg-slate-900 border-slate-800">
                <div className="flex items-center justify-between pb-1 border-b border-slate-800 text-xs">
                  <span className="font-bold text-slate-200">Register C</span>
                  <span className="text-[10px] text-slate-500">MUX ID: 010</span>
                </div>
                <div className="text-lg font-extrabold text-slate-300 mt-2">{initC}</div>
                <span className="text-[10px] text-slate-500">0b{initC.toString(2).padStart(4, '0')}</span>
              </div>

              <div className={`p-4 rounded-xl border-2 transition-all ${
                currentSnapshot.busSource === 'ACC' ? 'bg-cyan-500/20 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]' : 'bg-slate-900 border-slate-800'
              }`}>
                <div className="flex items-center justify-between pb-1 border-b border-slate-800 text-xs">
                  <span className="font-bold text-cyan-300">Accumulator (ACC)</span>
                  <span className="text-[10px] text-slate-500">MUX ID: 100</span>
                </div>
                <div className="text-lg font-extrabold text-cyan-400 mt-2">{currentSnapshot.accVal}</div>
                <span className="text-[10px] text-slate-500">0x{currentSnapshot.accVal.toString(16).toUpperCase()}</span>
              </div>

              <div className="p-4 rounded-xl border-2 bg-slate-900 border-slate-800">
                <div className="flex items-center justify-between pb-1 border-b border-slate-800 text-xs">
                  <span className="font-bold text-slate-400">Input Port (INPR)</span>
                  <span className="text-[10px] text-slate-500">MUX ID: 000</span>
                </div>
                <div className="text-lg font-extrabold text-slate-500 mt-2">DIP Switches</div>
                <span className="text-[10px] text-slate-600">8-bit latch</span>
              </div>
            </div>

            {/* Glowing System Bus Wire */}
            <div className="h-6 rounded-xl bg-slate-950 border-2 border-cyan-500/60 relative overflow-hidden flex items-center justify-between px-4">
              <div className="w-full h-1 bg-gradient-to-r from-cyan-500 via-sky-300 to-indigo-500 animate-circuit-dash opacity-90" />
              <span className="absolute left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-black border border-cyan-400 text-cyan-300 text-[10px] font-bold shadow-md">
                ACTIVE SYSTEM BUS: 0x{currentSnapshot.activeBusValue.toString(16).toUpperCase()} (From {currentSnapshot.busSource})
              </span>
            </div>

            {/* ALSU Engine Block */}
            <div className="p-5 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-indigo-500/50 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs">
                <span className="font-bold text-indigo-400 text-sm">4-Bit Multi-Function ALSU Engine</span>
                <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">
                  Operation: {currentSnapshot.alsuOp} ({currentSnapshot.alsuOpCode})
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-3 rounded-lg bg-black border border-slate-800 text-center">
                  <span className="text-slate-500 block text-[10px]">INPUT PORT A</span>
                  <strong className="text-cyan-400 text-base">{currentSnapshot.alsuInputA}</strong>
                </div>
                <div className="p-3 rounded-lg bg-black border border-slate-800 text-center">
                  <span className="text-slate-500 block text-[10px]">INPUT PORT B</span>
                  <strong className="text-amber-400 text-base">{currentSnapshot.alsuInputB}</strong>
                </div>
                <div className="p-3 rounded-lg bg-black border border-indigo-500/40 text-center">
                  <span className="text-slate-500 block text-[10px]">OUTPUT RESULT F</span>
                  <strong className="text-emerald-400 text-base">
                    {currentSnapshot.alsuResult} (0x{currentSnapshot.alsuResult.toString(16).toUpperCase()})
                  </strong>
                </div>
              </div>
            </div>

            {/* Bottom Row: Destination Latching */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className={`p-4 rounded-xl border-2 transition-all ${
                currentSnapshot.ldACC ? 'bg-cyan-500/20 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]' : 'bg-slate-900 border-slate-800'
              }`}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-200">Accumulator Destination (LD_ACC)</span>
                  <strong className={currentSnapshot.ldACC ? 'text-cyan-400' : 'text-slate-600'}>
                    {currentSnapshot.ldACC ? 'STROBE ACTIVE (1)' : 'HOLD (0)'}
                  </strong>
                </div>
              </div>

              <div className={`p-4 rounded-xl border-2 transition-all ${
                currentSnapshot.ldOUTR ? 'bg-emerald-500/20 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-slate-900 border-slate-800'
              }`}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-200">Output Register Latch (LD_OUTR)</span>
                  <strong className={currentSnapshot.ldOUTR ? 'text-emerald-400' : 'text-slate-600'}>
                    {currentSnapshot.ldOUTR ? 'STROBE ACTIVE (1)' : 'HOLD (0)'}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          SUB-TAB 3: CONTROL SEQUENCER & MICRO-INSTRUCTION ROM TABLE
      ─────────────────────────────────────────────────────────────────── */}
      {tab === 'sequencer' && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <h3 className="font-bold text-sm text-cyan-300 flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Micro-Instruction Control Word ROM Decode Matrix</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-mono">
              The hardwired control sequencer generates a synchronous micro-instruction word at each T-state. Below is the exact control bit assignment executed during the capstone demonstration.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800 font-mono text-xs shadow-2xl">
            <table className="w-full text-left">
              <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">State</th>
                  <th className="p-3">Phase Description</th>
                  <th className="p-3">MUX Select (S2 S1 S0)</th>
                  <th className="p-3">ALSU Opcode</th>
                  <th className="p-3">LD_ACC</th>
                  <th className="p-3">LD_OUTR</th>
                  <th className="p-3">LD_FLAGS</th>
                  <th className="p-3">Control Word (Hex)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {pipelineStates.map((row) => {
                  const isActive = capstoneStep === row.step;
                  return (
                    <tr
                      key={row.stateLabel}
                      className={isActive ? 'bg-cyan-500/20 text-white font-bold' : 'text-slate-400 hover:bg-slate-900/40'}
                    >
                      <td className="p-3 text-cyan-400 font-extrabold">{row.stateLabel}</td>
                      <td className="p-3 text-slate-200">{row.phaseTitle}</td>
                      <td className="p-3 text-amber-300">{row.busSourceCode}</td>
                      <td className="p-3 text-indigo-300">{row.alsuOpCode}</td>
                      <td className={`p-3 ${row.ldACC ? 'text-emerald-400 font-bold' : 'text-slate-600'}`}>{row.ldACC ? '1' : '0'}</td>
                      <td className={`p-3 ${row.ldOUTR ? 'text-emerald-400 font-bold' : 'text-slate-600'}`}>{row.ldOUTR ? '1' : '0'}</td>
                      <td className={`p-3 ${row.ldFlags ? 'text-cyan-400 font-bold' : 'text-slate-600'}`}>{row.ldFlags ? '1' : '0'}</td>
                      <td className="p-3 text-cyan-300 font-extrabold">{row.controlWordHex}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          SUB-TAB 4: CUSTOM MICRO-CODE SANDBOX
      ─────────────────────────────────────────────────────────────────── */}
      {tab === 'custom' && (
        <div className="space-y-6 font-mono">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <h3 className="font-bold text-sm text-cyan-300 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>Interactive Custom Micro-Operation Sandbox</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Inject custom 4-bit operands into Register B and Register C, select any ALSU arithmetic or logic micro-operation, and trigger hardware execution into Accumulator and 7-segment output.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-black border border-slate-800 space-y-5 shadow-2xl">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Operand B (0 - 15)</label>
                <input
                  type="number"
                  min="0"
                  max="15"
                  value={customB}
                  onChange={(e) => setCustomB(Math.max(0, Math.min(15, Number(e.target.value))))}
                  className="w-full bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg text-cyan-400 font-bold text-sm"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Operand C (0 - 15)</label>
                <input
                  type="number"
                  min="0"
                  max="15"
                  value={customC}
                  onChange={(e) => setCustomC(Math.max(0, Math.min(15, Number(e.target.value))))}
                  className="w-full bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg text-cyan-400 font-bold text-sm"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Select ALSU Operation</label>
                <select
                  value={customOp}
                  onChange={(e) => setCustomOp(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg text-slate-200 text-xs"
                >
                  <option value="ADD">ADD (B + C)</option>
                  <option value="SUB">SUB (B - C)</option>
                  <option value="AND">AND (B &amp; C)</option>
                  <option value="OR">OR (B | C)</option>
                  <option value="XOR">XOR (B ^ C)</option>
                  <option value="INC_B">INC B (B + 1)</option>
                  <option value="DEC_B">DEC B (B - 1)</option>
                  <option value="SHL_B">SHL B (B &lt;&lt; 1)</option>
                  <option value="SHR_B">SHR B (B &gt;&gt; 1)</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={executeCustomALSU}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
            >
              <Sparkles className="w-4 h-4" />
              <span>Execute Micro-Instruction &amp; Latch Output</span>
            </button>

            {/* Results Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">ACCUMULATOR</span>
                <strong className="text-cyan-400 text-base">{customACC} (0x{customACC.toString(16).toUpperCase()})</strong>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">OUTPUT REG (OUTR)</span>
                <strong className="text-emerald-400 text-base">{customOUTR} (0x{customOUTR.toString(16).toUpperCase()})</strong>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">7-SEGMENT HIGH</span>
                <strong className="text-slate-200 text-base">0</strong>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">7-SEGMENT LOW</span>
                <strong className="text-cyan-400 text-base">{customOUTR.toString(16).toUpperCase()}</strong>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
              {customLog}
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          SUB-TAB 5: DUAL 7-SEGMENT PHYSICAL LED DECODER
      ─────────────────────────────────────────────────────────────────── */}
      {tab === 'display' && (
        <div className="space-y-6 font-mono">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <h3 className="font-bold text-sm text-cyan-300 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span>Dual 7-Segment Hexadecimal Display Physical Segment Decoder</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Active low / active high cathode and anode segment activation mapping for segments <strong>a, b, c, d, e, f, g</strong> driving output hex characters.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-6 p-6 rounded-2xl bg-black border border-slate-800 flex flex-col items-center justify-center gap-4">
              <span className="text-xs text-slate-400 font-bold">Physical Display Simulation:</span>
              <div className="flex items-center gap-6">
                {renderSevenSegment(0)}
                {renderSevenSegment(currentSnapshot.outrVal)}
              </div>
              <span className="text-xs text-cyan-400 font-bold">
                Output Value: 0x0{currentSnapshot.outrVal.toString(16).toUpperCase()} ({currentSnapshot.outrVal} Decimal)
              </span>
            </div>

            {/* Segment Map Reference Table */}
            <div className="md:col-span-6 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <span className="font-bold text-xs text-slate-200 block">Segment Activation Truth Lookup</span>
              <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
                <table className="w-full text-xs text-center border-collapse">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-2">Digit</th>
                      <th className="p-2">a</th>
                      <th className="p-2">b</th>
                      <th className="p-2">c</th>
                      <th className="p-2">d</th>
                      <th className="p-2">e</th>
                      <th className="p-2">f</th>
                      <th className="p-2">g</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {Object.entries(SEVEN_SEG_MAP).map(([hexCode, segs]) => {
                      const isMatch = Number(hexCode) === currentSnapshot.outrVal;
                      return (
                        <tr key={hexCode} className={isMatch ? 'bg-cyan-500/20 text-white font-bold' : ''}>
                          <td className="p-2 text-cyan-400 font-extrabold">{segs.hex}</td>
                          <td className={segs.a ? 'text-emerald-400' : 'text-slate-600'}>{segs.a ? '1' : '0'}</td>
                          <td className={segs.b ? 'text-emerald-400' : 'text-slate-600'}>{segs.b ? '1' : '0'}</td>
                          <td className={segs.c ? 'text-emerald-400' : 'text-slate-600'}>{segs.c ? '1' : '0'}</td>
                          <td className={segs.d ? 'text-emerald-400' : 'text-slate-600'}>{segs.d ? '1' : '0'}</td>
                          <td className={segs.e ? 'text-emerald-400' : 'text-slate-600'}>{segs.e ? '1' : '0'}</td>
                          <td className={segs.f ? 'text-emerald-400' : 'text-slate-600'}>{segs.f ? '1' : '0'}</td>
                          <td className={segs.g ? 'text-emerald-400' : 'text-slate-600'}>{segs.g ? '1' : '0'}</td>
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
    </div>
  );
};

export default IntegratedMiniComputerWorkbench;
