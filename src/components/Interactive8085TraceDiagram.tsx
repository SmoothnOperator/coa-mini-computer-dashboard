import React, { useState } from 'react';

export const Interactive8085TraceDiagram: React.FC = () => {
  const [selectedInst, setSelectedInst] = useState<string>('ADD B');

  const instructions: {
    [key: string]: {
      opcode: string;
      bytes: number;
      cycles: string;
      flags: string;
      flow: string[];
      description: string;
    };
  } = {
    'MVI A, 15H': {
      opcode: '3E 15',
      bytes: 2,
      cycles: 'Opcode Fetch (4T) + Memory Read (3T) = 7T',
      flags: 'None affected',
      flow: ['PC &rarr; Address Bus (0x2000)', 'Memory &rarr; MDR &rarr; IR (0x3E Opcode)', 'PC auto-increments to 0x2001', 'Memory[0x2001] &rarr; MDR &rarr; ACC (0x15)'],
      description: 'Loads immediate operand byte 15H directly into Accumulator register.'
    },
    'MVI B, 23H': {
      opcode: '06 23',
      bytes: 2,
      cycles: 'Opcode Fetch (4T) + Memory Read (3T) = 7T',
      flags: 'None affected',
      flow: ['PC &rarr; Address Bus (0x2002)', 'Memory &rarr; MDR &rarr; IR (0x06 Opcode)', 'Memory[0x2003] &rarr; MDR &rarr; Register B (0x23)'],
      description: 'Loads immediate operand byte 23H into Register B.'
    },
    'ADD B': {
      opcode: '80',
      bytes: 1,
      cycles: 'Opcode Fetch (4T)',
      flags: 'Z, S, P, CY, AC (All modified)',
      flow: ['PC &rarr; Address Bus', 'Opcode 80H latched into IR', 'Decoder enables Accumulator and Register B into ALU', 'ALU adds A + B (15H + 23H = 38H) &rarr; writes back into ACC', 'Status Flags updated'],
      description: 'Adds contents of Register B to Accumulator; result stored in Accumulator.'
    },
    'ORA B': {
      opcode: 'B0',
      bytes: 1,
      cycles: 'Opcode Fetch (4T)',
      flags: 'Z, S, P (CY=0, AC=0 cleared)',
      flow: ['Opcode B0H fetched into IR', 'Decoder selects bitwise OR operation', 'ALU computes A | B', 'Result stored into ACC; CY flag reset to 0'],
      description: 'Performs logical bitwise inclusive OR between Accumulator and Register B.'
    },
    'JNZ 2050H': {
      opcode: 'C2 50 20',
      bytes: 3,
      cycles: 'Fetch (4T) + Read (3T) + Read (3T) = 10T (or 7T if no branch)',
      flags: 'None affected',
      flow: ['Fetch C2H &rarr; Decoder senses Zero Flag (Z)', 'If Z == 0 (condition met): Read low address (50H) + high address (20H)', 'Program Counter updated: PC &larr; 2050H'],
      description: 'Conditional jump: jumps to memory address 2050H if Zero flag is 0.'
    },
    'HLT': {
      opcode: '76',
      bytes: 1,
      cycles: 'Opcode Fetch (5T)',
      flags: 'None affected',
      flow: ['Fetch 76H into IR', 'Control Unit asserts internal HALT flip-flop', 'CPU releases Address & Data buses (High-Z)', 'Oscillator paused until external interrupt or reset'],
      description: 'Halts CPU multi-cycle execution and stops bus cycles.'
    }
  };

  const current = instructions[selectedInst];

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h3 className="font-bold text-sm sm:text-base text-slate-100 flex items-center gap-2">
            <span>8085 Microprocessor Execution Trace Visualizer</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              INSTRUCTION TIMING TRACE
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Select an 8085 instruction to inspect machine cycles, micro-operation sequencing, and register transfers.
          </p>
        </div>

        {/* Instruction Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 border border-slate-800 p-1.5 rounded-xl font-mono text-xs">
          {Object.keys(instructions).map((inst) => (
            <button
              key={inst}
              type="button"
              onClick={() => setSelectedInst(inst)}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                selectedInst === inst
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {inst}
            </button>
          ))}
        </div>
      </div>

      {/* Internal Architecture Diagram Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Register Array & Core Units */}
        <div className="md:col-span-6 p-5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-cyan-400 font-bold text-sm">8085 Internal Register Array</span>
            <span className="text-slate-500">8-bit / 16-bit Regs</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <span className="text-slate-500 block text-[10px]">Accumulator (A)</span>
              <strong className="text-sm text-cyan-400">0x38 (56)</strong>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <span className="text-slate-500 block text-[10px]">Flags (PSW)</span>
              <strong className="text-sm text-emerald-400">[Z S P CY AC]</strong>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <span className="text-slate-500 block text-[10px]">B Register</span>
              <strong className="text-sm text-slate-200">0x23 (35)</strong>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <span className="text-slate-500 block text-[10px]">C Register</span>
              <strong className="text-sm text-slate-200">0x00</strong>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <span className="text-slate-500 block text-[10px]">Program Counter (PC)</span>
              <strong className="text-sm text-purple-400">0x2050</strong>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <span className="text-slate-500 block text-[10px]">Stack Pointer (SP)</span>
              <strong className="text-sm text-purple-400">0x27FF</strong>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-black/40 border border-slate-800 text-[11px] text-slate-400">
            Address / Data Multiplexed Bus: <strong className="text-cyan-400">AD0-AD7</strong> de-multiplexed via 74LS373 latch with ALE.
          </div>
        </div>

        {/* Selected Instruction Execution Pipeline */}
        <div className="md:col-span-6 p-5 rounded-xl bg-slate-950 border border-cyan-500/40 space-y-4 font-mono text-xs shadow-xl flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-base font-extrabold text-white text-cyan-400">{selectedInst}</span>
              <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold">
                Opcode: {current.opcode}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div><span className="text-slate-500 block">BYTES:</span> <strong className="text-slate-200">{current.bytes} Byte(s)</strong></div>
              <div><span className="text-slate-500 block">CYCLES:</span> <strong className="text-amber-400">{current.cycles}</strong></div>
              <div className="col-span-2"><span className="text-slate-500 block">FLAGS:</span> <strong className="text-emerald-400">{current.flags}</strong></div>
            </div>

            <p className="text-[11px] text-slate-300 pt-1 leading-relaxed">
              {current.description}
            </p>
          </div>

          {/* Stepped Micro-operation Sequence */}
          <div className="space-y-1.5 pt-3 border-t border-slate-800">
            <span className="text-slate-400 font-bold block text-[10px] uppercase">Micro-Operation Signal Trace:</span>
            {current.flow.map((step, idx) => (
              <div
                key={idx}
                className="p-2 rounded bg-slate-900 border border-slate-800/80 text-[11px] text-cyan-300 flex items-center gap-2"
                dangerouslySetInnerHTML={{ __html: `<span class="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> ${step}` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Interactive8085TraceDiagram;
