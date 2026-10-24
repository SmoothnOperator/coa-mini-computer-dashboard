import React, { useState } from 'react';

export const InteractiveALSUDiagram: React.FC = () => {
  const [a, setA] = useState<number>(5);
  const [b, setB] = useState<number>(3);
  const [cin, setCin] = useState<number>(0);
  const [op, setOp] = useState<string>('ADD');

  let result = 0;
  let flagC = 0;
  let flagV = 0;

  if (op === 'ADD') {
    const full = a + b + cin;
    result = full & 0xf;
    flagC = full > 15 ? 1 : 0;
    // 4-bit 2's complement overflow
    const sa = (a >> 3) & 1;
    const sb = (b >> 3) & 1;
    const sr = (result >> 3) & 1;
    flagV = sa === sb && sa !== sr ? 1 : 0;
  } else if (op === 'SUB') {
    const diff = a - b - cin;
    result = diff & 0xf;
    flagC = a < b + cin ? 1 : 0;
    flagV = (((a ^ b) & (a ^ result)) & 0x8) !== 0 ? 1 : 0;
  } else if (op === 'AND') {
    result = (a & b) & 0xf;
  } else if (op === 'OR') {
    result = (a | b) & 0xf;
  } else if (op === 'XOR') {
    result = (a ^ b) & 0xf;
  } else if (op === 'NOT') {
    result = (~a) & 0xf;
  } else if (op === 'SHL') {
    const sh = a << 1;
    result = sh & 0xf;
    flagC = (a >> 3) & 1;
  } else {
    // SHR
    result = (a >> 1) & 0xf;
    flagC = a & 1;
  }

  const flagZ = result === 0 ? 1 : 0;
  const flagS = (result >> 3) & 1;

  const binResult = result.toString(2).padStart(4, '0');
  const binA = (a & 0xf).toString(2).padStart(4, '0');
  const binB = (b & 0xf).toString(2).padStart(4, '0');

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h3 className="font-bold text-sm sm:text-base text-slate-100 flex items-center gap-2">
            <span>4-Bit Multi-Function ALSU Internal Architecture</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              INTERNAL STAGE TRACE
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Visualize the data path across arithmetic logic stages, fast carry look-ahead, and status flag triggers.
          </p>
        </div>

        {/* Operation Selector */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 border border-slate-800 p-1.5 rounded-xl font-mono text-xs">
          {['ADD', 'SUB', 'AND', 'OR', 'XOR', 'NOT', 'SHL', 'SHR'].map((opcode) => (
            <button
              key={opcode}
              type="button"
              onClick={() => setOp(opcode)}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                op === opcode
                  ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {opcode}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs & Stages Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Input Operands */}
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3 font-mono text-xs">
          <span className="font-bold text-slate-200 block text-sm">Input Bus Lines</span>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Operand A (0-15):</span>
              <input
                type="number"
                min="0"
                max="15"
                value={a}
                onChange={(e) => setA(Math.max(0, Math.min(15, Number(e.target.value))))}
                className="bg-slate-950 border border-slate-700 px-2 py-1 rounded text-cyan-400 font-bold w-16"
              />
            </div>
            <div className="text-[11px] text-slate-500 text-right">Binary A: {binA}</div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400">Operand B (0-15):</span>
              <input
                type="number"
                min="0"
                max="15"
                value={b}
                onChange={(e) => setB(Math.max(0, Math.min(15, Number(e.target.value))))}
                className="bg-slate-950 border border-slate-700 px-2 py-1 rounded text-cyan-400 font-bold w-16"
              />
            </div>
            <div className="text-[11px] text-slate-500 text-right">Binary B: {binB}</div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-slate-400">Carry In (Cin):</span>
              <button
                type="button"
                onClick={() => setCin(cin === 0 ? 1 : 0)}
                className={`px-3 py-1 rounded font-bold border transition-all ${
                  cin === 1 ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300' : 'bg-slate-800 border-slate-700 text-slate-500'
                }`}
              >
                Cin = {cin}
              </button>
            </div>
          </div>
        </div>

        {/* ALSU Core Processor Engine */}
        <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/40 space-y-3 font-mono text-center flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between text-xs">
            <span className="text-cyan-400 font-bold">ALSU Core Matrix</span>
            <span className="text-slate-400">Op: {op}</span>
          </div>

          <div className="my-auto py-2">
            <span className="text-xs text-slate-500 block mb-1">4-BIT COMPUTED RESULT</span>
            <div className="text-3xl font-extrabold text-white tracking-widest text-cyan-400">
              {binResult}
            </div>
            <span className="text-xs text-slate-400 font-bold mt-1 block">
              Decimal: {result} &bull; Hex: 0x{result.toString(16).toUpperCase()}
            </span>
          </div>

          <div className="p-2 rounded bg-black/50 border border-slate-800 text-[11px] text-slate-400">
            Operation: {op} (A={a}, B={b}, Cin={cin}) &rarr; {result}
          </div>
        </div>

        {/* Status Flags Register */}
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3 font-mono text-xs">
          <span className="font-bold text-slate-200 block text-sm">Condition Code Flags (PSW)</span>

          <div className="grid grid-cols-2 gap-2">
            <div className={`p-2.5 rounded-lg border text-center ${
              flagZ ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-600'
            }`}>
              <span className="block text-[10px]">Zero (Z)</span>
              <strong className="text-base">{flagZ}</strong>
            </div>

            <div className={`p-2.5 rounded-lg border text-center ${
              flagC ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-600'
            }`}>
              <span className="block text-[10px]">Carry (CY)</span>
              <strong className="text-base">{flagC}</strong>
            </div>

            <div className={`p-2.5 rounded-lg border text-center ${
              flagV ? 'bg-rose-500/20 border-rose-500 text-rose-300' : 'bg-slate-950 border-slate-800 text-slate-600'
            }`}>
              <span className="block text-[10px]">Overflow (V)</span>
              <strong className="text-base">{flagV}</strong>
            </div>

            <div className={`p-2.5 rounded-lg border text-center ${
              flagS ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-600'
            }`}>
              <span className="block text-[10px]">Sign (S)</span>
              <strong className="text-base">{flagS}</strong>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 text-center pt-1">
            Z: Result is Zero &bull; CY: Carry-Out &bull; V: 2&apos;s Comp Overflow &bull; S: Sign bit
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveALSUDiagram;
