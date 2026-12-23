import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Activity } from 'lucide-react';

export const InteractiveMiniComputerDiagram: React.FC = () => {
  const [step, setStep] = useState<number>(0);
  const [isAutoRunning, setIsAutoRunning] = useState<boolean>(false);

  // Fibonacci Program Steps in 4-Bit Mini Computer Architecture
  const programSteps = [
    {
      pc: '0x0',
      mar: '0x0',
      ir: '0x1 (LDA 0xE)',
      acc: '0x0',
      outr: '0x0',
      flags: '[Z:1 C:0 V:0]',
      desc: 'Initialize: Load initial Fibonacci seed (1) from RAM[0x0E] into ACC.'
    },
    {
      pc: '0x1',
      mar: '0x1',
      ir: '0x3 (STA 0xF)',
      acc: '0x1',
      outr: '0x0',
      flags: '[Z:0 C:0 V:0]',
      desc: 'Store current seed into RAM[0x0F]. Accumulator holds 0x01.'
    },
    {
      pc: '0x2',
      mar: '0x2',
      ir: '0x2 (ADD 0xF)',
      acc: '0x2',
      outr: '0x0',
      flags: '[Z:0 C:0 V:0]',
      desc: 'ALSU Addition: ACC <- ACC + RAM[0x0F] = 1 + 1 = 2.'
    },
    {
      pc: '0x3',
      mar: '0x3',
      ir: '0x5 (OUT)',
      acc: '0x2',
      outr: '0x2',
      flags: '[Z:0 C:0 V:0]',
      desc: 'Output Strobe: Latch ACC (0x02) onto 7-Segment Display.'
    },
    {
      pc: '0x4',
      mar: '0x4',
      ir: '0x2 (ADD 0xE)',
      acc: '0x3',
      outr: '0x2',
      flags: '[Z:0 C:0 V:0]',
      desc: 'ALSU Addition: ACC <- ACC + RAM[0x0E] = 2 + 1 = 3.'
    },
    {
      pc: '0x5',
      mar: '0x5',
      ir: '0x5 (OUT)',
      acc: '0x3',
      outr: '0x3',
      flags: '[Z:0 C:0 V:0]',
      desc: 'Output Strobe: Display updated to 0x03.'
    },
    {
      pc: '0x6',
      mar: '0x6',
      ir: '0x2 (ADD 0xF)',
      acc: '0x5',
      outr: '0x3',
      flags: '[Z:0 C:0 V:0]',
      desc: 'ALSU Addition: ACC <- ACC + RAM[0x0F] = 3 + 2 = 5.'
    },
    {
      pc: '0x7',
      mar: '0x7',
      ir: '0x5 (OUT)',
      acc: '0x5',
      outr: '0x5',
      flags: '[Z:0 C:0 V:0]',
      desc: 'Output Strobe: Display updated to 0x05.'
    },
    {
      pc: '0x8',
      mar: '0x8',
      ir: '0x2 (ADD 0xE)',
      acc: '0x8',
      outr: '0x5',
      flags: '[Z:0 C:0 V:0]',
      desc: 'ALSU Addition: ACC <- ACC + RAM[0x0E] = 5 + 3 = 8.'
    },
    {
      pc: '0x9',
      mar: '0x9',
      ir: '0x5 (OUT)',
      acc: '0x8',
      outr: '0x8',
      flags: '[Z:0 C:0 V:0]',
      desc: 'Output Strobe: Display updated to 0x08.'
    },
    {
      pc: '0xA',
      mar: '0xA',
      ir: '0x2 (ADD 0xF)',
      acc: '0xD (13)',
      outr: '0x8',
      flags: '[Z:0 C:0 V:0]',
      desc: 'ALSU Addition: ACC <- ACC + RAM[0x0F] = 8 + 5 = 13 (0x0D).'
    },
    {
      pc: '0xB',
      mar: '0xB',
      ir: '0x5 (OUT)',
      acc: '0xD (13)',
      outr: '0xD (13)',
      flags: '[Z:0 C:0 V:0]',
      desc: 'Output Strobe: 7-Segment displays Fibonacci value 13 (0x0D)!'
    },
    {
      pc: '0xC',
      mar: '0xC',
      ir: '0xF (HLT)',
      acc: '0xD (13)',
      outr: '0xD (13)',
      flags: '[Z:0 C:0 V:0]',
      desc: 'Program Complete: HLT instruction pauses clock cycles.'
    }
  ];

  const current = programSteps[step];

  // Auto-run stepper
  useEffect(() => {
    if (!isAutoRunning) return;
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= programSteps.length - 1) {
          setIsAutoRunning(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => clearInterval(timer);
  }, [isAutoRunning]);

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h3 className="font-bold text-sm sm:text-base text-slate-100 flex items-center gap-2">
            <span>Integrated Mini Computer System Interactive Architecture</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              PIPELINE SIMULATION
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Step through execution of the Fibonacci algorithm on the simulated 4-bit ALSU and register pipeline.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAutoRunning(!isAutoRunning)}
            className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md flex items-center gap-1.5"
          >
            {isAutoRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isAutoRunning ? 'Pause Engine' : 'Auto-Run Engine'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (step < programSteps.length - 1) setStep(step + 1);
            }}
            disabled={step >= programSteps.length - 1}
            className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-slate-800 text-slate-200 border border-slate-700 hover:text-white disabled:opacity-50"
          >
            Step Clock (Next)
          </button>

          <button
            type="button"
            onClick={() => {
              setStep(0);
              setIsAutoRunning(false);
            }}
            className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-white"
            title="Reset"
            aria-label="Reset mini-computer simulation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          HARDWARE PIPELINE UNITS (PC -> MAR -> RAM -> IR -> ALSU -> ACC -> OUTR)
      ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono text-xs">
        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 hover:scale-[1.02] transition-all">
          <span className="text-slate-500 block text-[10px]">PROGRAM COUNTER (PC)</span>
          <strong className="text-base text-cyan-400">{current.pc}</strong>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 hover:scale-[1.02] transition-all">
          <span className="text-slate-500 block text-[10px]">ADDRESS REG (MAR)</span>
          <strong className="text-base text-slate-200">{current.mar}</strong>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-purple-500/50 hover:scale-[1.02] transition-all">
          <span className="text-slate-500 block text-[10px]">INSTRUCTION REG (IR)</span>
          <strong className="text-base text-purple-400">{current.ir}</strong>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/50 hover:scale-[1.02] transition-all animate-glow-border">
          <span className="text-slate-500 block text-[10px]">ACCUMULATOR (ACC)</span>
          <strong className="text-base text-emerald-400">{current.acc}</strong>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 hover:scale-[1.02] transition-all">
          <span className="text-slate-500 block text-[10px]">STATUS FLAGS (PSW)</span>
          <strong className="text-base text-amber-400">{current.flags}</strong>
        </div>

        <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/50 shadow-lg shadow-cyan-500/20 hover:scale-[1.03] transition-all animate-electric-pulse">
          <span className="text-cyan-400 block text-[10px] font-bold">7-SEG OUTPUT (OUTR)</span>
          <strong className="text-lg text-white font-extrabold">{current.outr}</strong>
        </div>
      </div>

      {/* Step Description & Cycle Bar */}
      <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/30 font-mono text-xs space-y-2">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-cyan-400 font-bold flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            Execution Step {step + 1} of {programSteps.length}
          </span>
          <span>Program: Fibonacci Series Generator</span>
        </div>
        <p className="text-sm font-semibold text-slate-200 leading-relaxed">
          {current.desc}
        </p>
      </div>
    </div>
  );
};

export default InteractiveMiniComputerDiagram;
