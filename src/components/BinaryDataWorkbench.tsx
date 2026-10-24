import React, { useState } from 'react';
import { soundFX } from '../utils/audioFX';
import {
  Binary,
  Calculator,
  AlertTriangle,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';

export const BinaryDataWorkbench: React.FC = () => {
  // Mode: Converter vs 2's Complement Adder/Subtractor
  const [activeMode, setActiveMode] = useState<'converter' | 'arithmetic'>('converter');

  // --------------------------------------------------------------------------
  // 1. DATA CONVERTER STATE (-128 to +127)
  // --------------------------------------------------------------------------
  const [decInput, setDecInput] = useState<number>(45);

  const clampedDec = Math.max(-128, Math.min(127, decInput || 0));
  const absVal = Math.abs(clampedDec);

  // Sign bit
  const signBit = clampedDec < 0 ? '1' : '0';

  // Sign-Magnitude: Sign bit + 7-bit magnitude
  const signMagMagnitude = (absVal & 0x7f).toString(2).padStart(7, '0');
  const signMag = `${signBit} ${signMagMagnitude}`;

  // 1's Complement: If positive, standard binary. If negative, invert all 8 bits of absolute value
  const c1 =
    clampedDec >= 0
      ? (clampedDec & 0xff).toString(2).padStart(8, '0')
      : (~absVal & 0xff).toString(2).padStart(8, '0');

  // 2's Complement: 1's comp + 1 (or 256 + dec for negative)
  const c2Val = clampedDec >= 0 ? clampedDec : 256 + clampedDec;
  const c2 = (c2Val & 0xff).toString(2).padStart(8, '0');
  const c2Hex = '0x' + (c2Val & 0xff).toString(16).toUpperCase().padStart(2, '0');

  // BCD (8421): Binary Coded Decimal (positive values 0..99)
  let bcdStr = '';
  let bcdValid = true;
  if (clampedDec >= 0 && clampedDec <= 99) {
    const tens = Math.floor(clampedDec / 10);
    const units = clampedDec % 10;
    bcdStr = `${tens.toString(2).padStart(4, '0')} ${units.toString(2).padStart(4, '0')}`;
  } else if (clampedDec > 99) {
    const hundreds = Math.floor(clampedDec / 100);
    const tens = Math.floor((clampedDec % 100) / 10);
    const units = clampedDec % 10;
    bcdStr = `${hundreds.toString(2).padStart(4, '0')} ${tens.toString(2).padStart(4, '0')} ${units.toString(2).padStart(4, '0')}`;
  } else {
    bcdStr = 'Requires Signed BCD (10-Complement)';
    bcdValid = false;
  }

  // Excess-3 (XS-3): BCD + 3 per digit (self-complementing)
  let xs3Str = '';
  if (clampedDec >= 0 && clampedDec <= 99) {
    const tens = Math.floor(clampedDec / 10) + 3;
    const units = (clampedDec % 10) + 3;
    xs3Str = `${tens.toString(2).padStart(4, '0')} ${units.toString(2).padStart(4, '0')}`;
  } else {
    xs3Str = 'Defined for BCD range 0..99';
  }

  // Gray Code: G_i = B_i XOR B_{i+1} -> G = B XOR (B >> 1)
  const grayVal = (c2Val & 0xff) ^ ((c2Val & 0xff) >> 1);
  const grayStr = grayVal.toString(2).padStart(8, '0');

  // --------------------------------------------------------------------------
  // 2. 2'S COMPLEMENT ARITHMETIC SANDBOX (A +/- B)
  // --------------------------------------------------------------------------
  const [opA, setOpA] = useState<number>(45);
  const [opB, setOpB] = useState<number>(-20);
  const [arithOp, setArithOp] = useState<'ADD' | 'SUB'>('ADD');

  const clampedA = Math.max(-128, Math.min(127, opA || 0));
  const clampedB = Math.max(-128, Math.min(127, opB || 0));

  // Effective second operand for 2's complement adder
  // If SUB: A - B = A + (~B + 1)
  const effectiveB = arithOp === 'ADD' ? clampedB : -clampedB;

  // 8-bit 2's complement bitstrings
  const binA = ((clampedA >= 0 ? clampedA : 256 + clampedA) & 0xff)
    .toString(2)
    .padStart(8, '0')
    .split('')
    .map(Number);

  const binB = ((effectiveB >= 0 ? effectiveB : 256 + effectiveB) & 0xff)
    .toString(2)
    .padStart(8, '0')
    .split('')
    .map(Number);

  // Bit-by-bit full adder simulation
  const carries: number[] = new Array(9).fill(0);
  const sumBits: number[] = new Array(8).fill(0);

  // Carry-in is 0 for ADD, 1 for SUB
  carries[0] = 0; // bit 0 carry-in

  for (let i = 7; i >= 0; i--) {
    const bitPos = 7 - i;
    const bitA = binA[i];
    const bitB = binB[i];
    const cin = carries[bitPos];
    const s = bitA ^ bitB ^ cin;
    const cout = (bitA & bitB) | (cin & (bitA ^ bitB));
    sumBits[i] = s;
    carries[bitPos + 1] = cout;
  }

  // Result in decimal
  const trueMathResult = arithOp === 'ADD' ? clampedA + clampedB : clampedA - clampedB;
  const raw8BitResult = (sumBits.join(''));
  let signed8BitResult = parseInt(raw8BitResult, 2);
  if (sumBits[0] === 1) signed8BitResult -= 256;

  // Signed Overflow Detection Rule:
  // Overflow V = Carry into MSB (carries[7]) XOR Carry out of MSB (carries[8])
  const carryIntoMSB = carries[7];
  const carryOutOfMSB = carries[8];
  const overflowFlag = carryIntoMSB !== carryOutOfMSB;

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Binary className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-base sm:text-lg text-slate-100">
              Task 5: Binary Data Forms &amp; 2&apos;s Complement ALU Arithmetic
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              MODULE 5
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Compare 8-bit sign representations, BCD, Excess-3, Gray code, and test 2&apos;s complement hardware arithmetic with overflow detection ($V = C_6 \oplus C_7$).
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-mono">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick(700);
              setActiveMode('converter');
            }}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeMode === 'converter'
                ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Universal Code Converter
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.playClick(700);
              setActiveMode('arithmetic');
            }}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeMode === 'arithmetic'
                ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            2&apos;s Comp ALU Adder/Subtractor
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          MODE 1: UNIVERSAL CODE CONVERTER
      ───────────────────────────────────────────────────────────── */}
      {activeMode === 'converter' && (
        <div className="space-y-6">
          {/* Decimal Input Bar & Presets */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
            <div className="flex items-center gap-3">
              <label className="text-slate-400 font-bold">Decimal Integer (-128 to +127):</label>
              <input
                type="number"
                min="-128"
                max="127"
                value={decInput}
                onChange={(e) => setDecInput(Number(e.target.value))}
                className="bg-black text-cyan-400 border border-cyan-500/40 px-3 py-1.5 rounded-lg font-mono text-base font-extrabold w-28 text-center"
              />
            </div>

            {/* Quick Test Vectors */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-slate-500 text-[11px]">Presets:</span>
              {[
                { label: '+45', val: 45 },
                { label: '-45', val: -45 },
                { label: '+127 (Max)', val: 127 },
                { label: '-128 (Min)', val: -128 },
                { label: '0', val: 0 },
                { label: '-1', val: -1 }
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    soundFX.playClick(800);
                    setDecInput(p.val);
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all ${
                    decInput === p.val
                      ? 'bg-cyan-500 text-white border-cyan-400 shadow-md shadow-cyan-500/30'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white hover:border-cyan-400'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Formats Comparison Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60 font-mono text-xs">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-900/90 text-slate-400 border-b border-slate-800 text-[11px]">
                  <th className="py-3 px-4">Encoding Format</th>
                  <th className="py-3 px-4">Binary Bitstring</th>
                  <th className="py-3 px-4 text-center">Hex</th>
                  <th className="py-3 px-4">Architecture Application &amp; Axiom</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {/* 1. Signed Magnitude */}
                <tr className="hover:bg-slate-900/50 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-200">
                    Signed Magnitude (S + Mag)
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className="inline-flex items-center gap-1 bg-black/60 px-2.5 py-1 rounded-lg border border-slate-800"
                      title={`Sign-Magnitude: ${signMag}`}
                    >
                      <span className="text-rose-400 font-extrabold" title="Sign Bit (0=+, 1=-)">
                        {signBit}
                      </span>
                      <span className="text-slate-500">|</span>
                      <span className="text-cyan-400 font-bold">{signMagMagnitude}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center text-slate-400">
                    0x{parseInt(signBit + signMagMagnitude, 2).toString(16).toUpperCase().padStart(2, '0')}
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-[11px]">
                    Sign bit isolated. Suffers from dual zero ($+0 = 00000000_2$, $-0 = 10000000_2$). Used in IEEE 754 Floating-Point mantissas.
                  </td>
                </tr>

                {/* 2. 1's Complement */}
                <tr className="hover:bg-slate-900/50 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-200">
                    1&apos;s Complement (Diminished Radix)
                  </td>
                  <td className="py-3 px-4">
                    <code className="text-indigo-400 font-bold bg-black/60 px-2.5 py-1 rounded-lg border border-slate-800">
                      {c1}
                    </code>
                  </td>
                  <td className="py-3 px-4 text-center text-slate-400">
                    0x{parseInt(c1, 2).toString(16).toUpperCase().padStart(2, '0')}
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-[11px]">
                    Bitwise inversion ($A&apos; = \sim A$). Requires end-around carry in addition. Used in Internet IPv4 checksum algorithms.
                  </td>
                </tr>

                {/* 3. 2's Complement */}
                <tr className="bg-emerald-500/10 hover:bg-emerald-500/15 transition-colors border-l-4 border-l-emerald-400">
                  <td className="py-3 px-4 font-bold text-emerald-300 flex items-center gap-1.5">
                    <span>2&apos;s Complement (Standard ALU)</span>
                    <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30">
                      OPTIMAL
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <code className="text-emerald-400 font-extrabold bg-black/80 px-2.5 py-1 rounded-lg border border-emerald-500/40 text-sm shadow-[0_0_10px_rgba(16,185,129,0.25)]">
                      {c2}
                    </code>
                  </td>
                  <td className="py-3 px-4 text-center text-emerald-400 font-bold">
                    {c2Hex}
                  </td>
                  <td className="py-3 px-4 text-slate-300 text-[11px]">
                    Calculated as 1&apos;s comp + 1. Unique zero (00000000), allows unified adder hardware for both addition and subtraction.
                  </td>
                </tr>

                {/* 4. BCD (8421) */}
                <tr className="hover:bg-slate-900/50 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-200">
                    BCD (8421 Binary-Coded Decimal)
                  </td>
                  <td className="py-3 px-4">
                    <code className={`px-2.5 py-1 rounded-lg border bg-black/60 font-bold ${
                      bcdValid ? 'text-amber-400 border-amber-500/30' : 'text-slate-500 border-slate-800'
                    }`}>
                      {bcdStr}
                    </code>
                  </td>
                  <td className="py-3 px-4 text-center text-slate-400">
                    {clampedDec >= 0 ? `0x${clampedDec.toString(16).toUpperCase()}` : 'N/A'}
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-[11px]">
                    Encodes decimal digits 0–9 into 4-bit nibbles. Values $1010_2$–$1111_2$ are invalid. 8085 instruction <code className="text-amber-300">DAA</code> adjusts BCD.
                  </td>
                </tr>

                {/* 5. Excess-3 (XS-3) */}
                <tr className="hover:bg-slate-900/50 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-200">
                    Excess-3 Code (XS-3)
                  </td>
                  <td className="py-3 px-4">
                    <code className="text-purple-400 font-bold bg-black/60 px-2.5 py-1 rounded-lg border border-purple-500/30">
                      {xs3Str}
                    </code>
                  </td>
                  <td className="py-3 px-4 text-center text-slate-400">
                    XS-3
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-[11px]">
                    Self-complementing unweighted code ($XS3 + 0011_2$). The 1&apos;s complement of an Excess-3 number equals the 9&apos;s complement of the decimal digit.
                  </td>
                </tr>

                {/* 6. Gray Code */}
                <tr className="hover:bg-slate-900/50 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-200">
                    Reflected Binary Gray Code
                  </td>
                  <td className="py-3 px-4">
                    <code className="text-cyan-400 font-bold bg-black/60 px-2.5 py-1 rounded-lg border border-cyan-500/30">
                      {grayStr}
                    </code>
                  </td>
                  <td className="py-3 px-4 text-center text-slate-400">
                    0x{grayVal.toString(16).toUpperCase().padStart(2, '0')}
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-[11px]">
                    Unit-distance code: adjacent values differ by exactly 1 bit. Prevents spurious switching glitches in optical encoders and FIFO pointers.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODE 2: 2'S COMPLEMENT ALU ARITHMETIC SANDBOX
      ───────────────────────────────────────────────────────────── */}
      {activeMode === 'arithmetic' && (
        <div className="space-y-5 font-mono text-xs">
          {/* Controls: Operand A, Operation (ADD/SUB), Operand B */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <label className="text-slate-400 block mb-1 text-[11px]">Operand A (Signed):</label>
                <input
                  type="number"
                  min="-128"
                  max="127"
                  value={opA}
                  onChange={(e) => setOpA(Number(e.target.value))}
                  className="bg-black text-cyan-400 border border-cyan-500/40 px-3 py-1.5 rounded-lg text-base font-extrabold w-24 text-center"
                />
              </div>

              {/* Operator Toggle */}
              <div>
                <label className="text-slate-400 block mb-1 text-[11px]">Operation:</label>
                <div className="flex items-center bg-slate-900 p-1 rounded-lg border border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick(650);
                      setArithOp('ADD');
                    }}
                    className={`px-3 py-1 rounded font-bold transition-all ${
                      arithOp === 'ADD'
                        ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    ADD (+)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick(650);
                      setArithOp('SUB');
                    }}
                    className={`px-3 py-1 rounded font-bold transition-all ${
                      arithOp === 'SUB'
                        ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    SUB (&minus;)
                  </button>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 text-[11px]">Operand B (Signed):</label>
                <input
                  type="number"
                  min="-128"
                  max="127"
                  value={opB}
                  onChange={(e) => setOpB(Number(e.target.value))}
                  className="bg-black text-indigo-400 border border-indigo-500/40 px-3 py-1.5 rounded-lg text-base font-extrabold w-24 text-center"
                />
              </div>
            </div>

            {/* Quick Presets for Overflow Demos */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-slate-500 text-[11px]">Test Cases:</span>
              {[
                { label: 'Normal: 45 + (-20)', a: 45, b: -20, op: 'ADD' as const },
                { label: 'Overflow: 70 + 80', a: 70, b: 80, op: 'ADD' as const },
                { label: 'Underflow: -70 + (-80)', a: -70, b: -80, op: 'ADD' as const },
                { label: 'Subtract: 50 - 20', a: 50, b: 20, op: 'SUB' as const }
              ].map((tc) => (
                <button
                  key={tc.label}
                  type="button"
                  onClick={() => {
                    soundFX.playClick(800);
                    setOpA(tc.a);
                    setOpB(tc.b);
                    setArithOp(tc.op);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:border-cyan-400 hover:text-white text-[11px]"
                >
                  {tc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Full Adder Bit-Slice Carry Chain Visualization */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-sm text-cyan-400 flex items-center gap-2">
                <Calculator className="w-4 h-4 text-cyan-400" />
                <span>8-Bit Full Adder Bit-Slice Pipeline &amp; Carry Chain</span>
              </span>
              <span className="text-[10px] text-slate-500">
                {arithOp === 'SUB' ? 'SUBTRACTION: B INVERTED + 1' : 'ADDITION: DIRECT SUM'}
              </span>
            </div>

            {/* Arithmetic Stack */}
            <div className="flex justify-center overflow-x-auto py-2">
              <div className="space-y-1 font-mono text-sm inline-block">
                {/* Carry Row */}
                <div className="flex items-center gap-3 text-amber-400 text-xs pb-1 border-b border-slate-800">
                  <span className="w-20 text-slate-500 text-right text-[10px]">Carry In:</span>
                  <div className="flex gap-2">
                    {carries.slice(1).reverse().map((c, i) => (
                      <span
                        key={i}
                        className={`w-6 text-center font-bold ${c === 1 ? 'text-amber-400' : 'text-slate-700'}`}
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Operand A */}
                <div className="flex items-center gap-3 text-cyan-300">
                  <span className="w-20 text-slate-400 text-right text-xs">A ({clampedA}):</span>
                  <div className="flex gap-2">
                    {binA.map((b, i) => (
                      <span key={i} className="w-6 text-center font-extrabold">{b}</span>
                    ))}
                  </div>
                </div>

                {/* Operand B */}
                <div className="flex items-center gap-3 text-indigo-300">
                  <span className="w-20 text-slate-400 text-right text-xs">
                    {arithOp === 'SUB' ? `~B+1 (${effectiveB}):` : `B (${clampedB}):`}
                  </span>
                  <div className="flex gap-2">
                    {binB.map((b, i) => (
                      <span key={i} className="w-6 text-center font-extrabold">{b}</span>
                    ))}
                  </div>
                </div>

                {/* Horizontal Divider */}
                <div className="border-t-2 border-slate-600 my-1" />

                {/* Sum Result */}
                <div className="flex items-center gap-3 text-emerald-400 text-base font-extrabold">
                  <span className="w-20 text-slate-400 text-right text-xs font-normal">Sum (S):</span>
                  <div className="flex gap-2">
                    {sumBits.map((b, i) => (
                      <span key={i} className="w-6 text-center">{b}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Hardware Status Flags Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800">
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">EXPECTED MATH RESULT</span>
                <strong className="text-white text-base">{trueMathResult}</strong>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">ALU 8-BIT OUTPUT</span>
                <strong className={`text-base ${overflowFlag ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {signed8BitResult} (0x{raw8BitResult ? parseInt(raw8BitResult, 2).toString(16).toUpperCase() : '00'})
                </strong>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">CARRY OUT (CY / C8)</span>
                <strong className={carryOutOfMSB ? 'text-amber-400 text-base' : 'text-slate-600 text-base'}>
                  {carryOutOfMSB}
                </strong>
              </div>

              {/* OVERFLOW FLAG V */}
              <div className={`p-3 rounded-lg border ${
                overflowFlag
                  ? 'bg-rose-500/20 border-rose-500 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.3)] animate-pulse'
                  : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
              }`}>
                <span className="text-[10px] block opacity-80">OVERFLOW FLAG (V)</span>
                <div className="flex items-center gap-1.5 text-base font-extrabold">
                  {overflowFlag ? (
                    <>
                      <AlertTriangle className="w-4 h-4 text-rose-400" />
                      <span>V = 1 (OVERFLOW!)</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>V = 0 (VALID)</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Overflow Rule Explanation */}
            <div className="p-3 rounded-lg bg-black/60 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
              <HelpCircle className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-200">Hardware Overflow Rule:</strong> An overflow occurs when the carry into the sign bit ($C_6 = {carryIntoMSB}$) does not equal the carry out of the sign bit ($C_7 = {carryOutOfMSB}$). Formula: <code className="text-cyan-300">V = C_6 &oplus; C_7 = {overflowFlag ? '1' : '0'}</code>. When $V=1$, the signed capacity $[-128, +127]$ has been exceeded.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BinaryDataWorkbench;
