import React, { useState } from 'react';
import { soundFX } from '../utils/audioFX';
import {
  Sliders,
  ArrowDown,
  Zap,
  RotateCcw,
  ShieldAlert,
  Play
} from 'lucide-react';

export const RTLAndALSUWorkbench: React.FC = () => {
  // Navigation tabs: bus, microOps, shifter, alsu
  const [activeTab, setActiveTab] = useState<'bus' | 'microOps' | 'shifter' | 'alsu'>('bus');

  // --------------------------------------------------------------------------
  // TASK 7: 8-REGISTER COMMON BUS ARCHITECTURE STATE
  // --------------------------------------------------------------------------
  const [ar, setAr] = useState<number>(0x0250); // Address Register (12-bit)
  const [pc, setPc] = useState<number>(0x0100); // Program Counter (12-bit)
  const [dr, setDr] = useState<number>(0x3E15); // Data Register (16-bit)
  const [ac, setAc] = useState<number>(0x0045); // Accumulator (16-bit)
  const [ir, setIr] = useState<number>(0x7000); // Instruction Register (16-bit)
  const [tr, setTr] = useState<number>(0x0000); // Temporary Register (16-bit)
  const [inpr, setInpr] = useState<number>(0x41); // Input Register (8-bit)
  const [outr, setOutr] = useState<number>(0x00); // Output Register (8-bit)

  // MUX Select code S2, S1, S0: 0=None, 1=AR, 2=PC, 3=DR, 4=AC, 5=IR, 6=TR, 7=INPR
  const [busSource, setBusSource] = useState<number>(2); // Default PC driving bus

  // Tri-State contention simulation
  const [isTriStateContentionMode, setIsTriStateContentionMode] = useState<boolean>(false);
  const [contentionDrivers, setContentionDrivers] = useState<string[]>(['PC', 'DR']);
  const [busActionLog, setBusActionLog] = useState<string>('PC (0x0100) placed onto Common Bus via MUX (S2S1S0 = 010).');

  // Compute active bus value
  let activeBusValue = 0;
  let isFloating = false;
  let hasContention = false;

  if (isTriStateContentionMode) {
    if (contentionDrivers.length > 1) {
      hasContention = true;
      activeBusValue = 0xffff; // corrupted contention state
    } else if (contentionDrivers.length === 1) {
      const drv = contentionDrivers[0];
      if (drv === 'AR') activeBusValue = ar;
      else if (drv === 'PC') activeBusValue = pc;
      else if (drv === 'DR') activeBusValue = dr;
      else if (drv === 'AC') activeBusValue = ac;
      else if (drv === 'IR') activeBusValue = ir;
    } else {
      isFloating = true;
    }
  } else if (busSource === 0) {
    isFloating = true;
  } else if (busSource === 1) activeBusValue = ar;
  else if (busSource === 2) activeBusValue = pc;
  else if (busSource === 3) activeBusValue = dr;
  else if (busSource === 4) activeBusValue = ac;
  else if (busSource === 5) activeBusValue = ir;
  else if (busSource === 6) activeBusValue = tr;
  else if (busSource === 7) activeBusValue = inpr;

  const busHex = hasContention
    ? 'BUS CONTENTION (COLLISION!)'
    : isFloating
    ? 'HIGH-Z (FLOATING)'
    : '0x' + (activeBusValue & 0xffff).toString(16).toUpperCase().padStart(4, '0');

  // Latch bus into target register
  const latchInto = (regName: string) => {
    if (isFloating) {
      soundFX.playClick(400);
      setBusActionLog('Error: Cannot latch while bus is in high-impedance floating state (High-Z).');
      return;
    }
    if (hasContention) {
      soundFX.playClick(300);
      setBusActionLog('Error: Bus contention active! Data lines corrupted, unable to latch reliable byte.');
      return;
    }

    soundFX.playClick(850);
    const hex = '0x' + (activeBusValue & 0xffff).toString(16).toUpperCase().padStart(4, '0');

    if (regName === 'AR') {
      setAr(activeBusValue & 0x0fff);
      setBusActionLog(`Latched Bus (${hex}) into Address Register (AR). AR <- ${hex}.`);
    } else if (regName === 'PC') {
      setPc(activeBusValue & 0x0fff);
      setBusActionLog(`Latched Bus (${hex}) into Program Counter (PC). PC <- ${hex}.`);
    } else if (regName === 'DR') {
      setDr(activeBusValue);
      setBusActionLog(`Latched Bus (${hex}) into Data Register (DR). DR <- ${hex}.`);
    } else if (regName === 'AC') {
      setAc(activeBusValue);
      setBusActionLog(`Latched Bus (${hex}) into Accumulator (AC). AC <- ${hex}.`);
    } else if (regName === 'IR') {
      setIr(activeBusValue);
      setBusActionLog(`Latched Bus (${hex}) into Instruction Register (IR). IR <- ${hex}.`);
    } else if (regName === 'TR') {
      setTr(activeBusValue);
      setBusActionLog(`Latched Bus (${hex}) into Temporary Register (TR). TR <- ${hex}.`);
    } else if (regName === 'OUTR') {
      setOutr(activeBusValue & 0xff);
      setBusActionLog(`Latched Bus (${hex}) into Output Register (OUTR). OUTR <- 0x${(activeBusValue & 0xff).toString(16).toUpperCase()}.`);
    }
  };

  // --------------------------------------------------------------------------
  // TASK 8: MICRO-OPERATIONS CLASSIFICATION STATE
  // --------------------------------------------------------------------------
  const [microOpLog, setMicroOpLog] = useState<string>('Select any micro-operation to execute on the CPU registers.');

  const executeMicroOp = (category: string, title: string, rtl: string, action: () => void) => {
    soundFX.playClick(900);
    action();
    setMicroOpLog(`[${category.toUpperCase()}] Executed: ${title} | RTL: ${rtl}`);
  };

  // --------------------------------------------------------------------------
  // TASK 9: 4-BIT COMBINATIONAL LOGIC SHIFTER STATE
  // --------------------------------------------------------------------------
  const [shifterA, setShifterA] = useState<number>(0b1100); // Default 12 (or -4 in 2's comp)
  const [shifterOp, setShifterOp] = useState<'NONE' | 'SHL' | 'SHR' | 'ASR' | 'ROL' | 'ROR'>('SHR');
  const [il, setIl] = useState<number>(0); // Serial In Left
  const [irIn, setIrIn] = useState<number>(0); // Serial In Right

  const aBits = [(shifterA >> 3) & 1, (shifterA >> 2) & 1, (shifterA >> 1) & 1, shifterA & 1];
  let hBits = [...aBits];

  if (shifterOp === 'NONE') {
    hBits = [...aBits];
  } else if (shifterOp === 'SHL') {
    hBits = [aBits[1], aBits[2], aBits[3], il];
  } else if (shifterOp === 'SHR') {
    hBits = [irIn, aBits[0], aBits[1], aBits[2]];
  } else if (shifterOp === 'ASR') {
    // Arithmetic Shift Right: preserve MSB sign bit
    hBits = [aBits[0], aBits[0], aBits[1], aBits[2]];
  } else if (shifterOp === 'ROL') {
    // Rotate Left
    hBits = [aBits[1], aBits[2], aBits[3], aBits[0]];
  } else if (shifterOp === 'ROR') {
    // Rotate Right
    hBits = [aBits[3], aBits[0], aBits[1], aBits[2]];
  }

  const shifterH = (hBits[0] << 3) | (hBits[1] << 2) | (hBits[2] << 1) | hBits[3];

  // --------------------------------------------------------------------------
  // TASK 10: 4-BIT MULTI-FUNCTION ALSU CORE STATE
  // --------------------------------------------------------------------------
  const [alsuInA, setAlsuInA] = useState<number>(5);
  const [alsuInB, setAlsuInB] = useState<number>(3);
  const [alsuCin, setAlsuCin] = useState<number>(0);
  const [alsuOp, setAlsuOp] = useState<string>('ADD');
  const [accumulatorAC, setAccumulatorAC] = useState<number>(0);

  let alsuRes = 0;
  let flagCY = 0;
  let flagV = 0;
  let flagAC = 0;

  if (alsuOp === 'TRANSFER_A') {
    alsuRes = alsuInA & 0xf;
  } else if (alsuOp === 'INC_A') {
    const sum = alsuInA + 1;
    alsuRes = sum & 0xf;
    flagCY = sum > 15 ? 1 : 0;
  } else if (alsuOp === 'ADD') {
    const sum = alsuInA + alsuInB + alsuCin;
    alsuRes = sum & 0xf;
    flagCY = sum > 15 ? 1 : 0;
    // Overflow: (A3 == B3) and (A3 != F3)
    const a3 = (alsuInA >> 3) & 1;
    const b3 = (alsuInB >> 3) & 1;
    const r3 = (alsuRes >> 3) & 1;
    flagV = a3 === b3 && a3 !== r3 ? 1 : 0;
    flagAC = ((alsuInA & 0x3) + (alsuInB & 0x3) + alsuCin) > 3 ? 1 : 0;
  } else if (alsuOp === 'SUB') {
    const diff = alsuInA - alsuInB - alsuCin;
    alsuRes = diff & 0xf;
    flagCY = alsuInA < alsuInB + alsuCin ? 1 : 0;
    const a3 = (alsuInA >> 3) & 1;
    const b3 = (alsuInB >> 3) & 1;
    const r3 = (alsuRes >> 3) & 1;
    flagV = a3 !== b3 && a3 !== r3 ? 1 : 0;
  } else if (alsuOp === 'DEC_A') {
    const diff = alsuInA - 1;
    alsuRes = diff & 0xf;
    flagCY = alsuInA === 0 ? 1 : 0;
  } else if (alsuOp === 'AND') {
    alsuRes = (alsuInA & alsuInB) & 0xf;
  } else if (alsuOp === 'OR') {
    alsuRes = (alsuInA | alsuInB) & 0xf;
  } else if (alsuOp === 'XOR') {
    alsuRes = (alsuInA ^ alsuInB) & 0xf;
  } else if (alsuOp === 'NOT_A') {
    alsuRes = (~alsuInA) & 0xf;
  } else if (alsuOp === 'SHL_A') {
    const sh = alsuInA << 1;
    alsuRes = sh & 0xf;
    flagCY = (alsuInA >> 3) & 1;
  } else if (alsuOp === 'SHR_A') {
    alsuRes = (alsuInA >> 1) & 0xf;
    flagCY = alsuInA & 1;
  } else if (alsuOp === 'ASR_A') {
    const msb = alsuInA & 0x8;
    alsuRes = (msb | (alsuInA >> 1)) & 0xf;
    flagCY = alsuInA & 1;
  }

  const flagZ = alsuRes === 0 ? 1 : 0;
  const flagS = (alsuRes >> 3) & 1;

  // Latch into AC loopback
  const latchIntoAC = () => {
    soundFX.playClick(950);
    setAccumulatorAC(alsuRes);
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Workbench Navigation Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-base sm:text-lg text-slate-100">
              Tasks 7–10: RTL Common Bus &amp; Multi-Function 4-Bit ALSU Core
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              HARDWARE ARCHITECTURE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Multiplexed common bus, micro-operations classification, 4-bit MUX logic shifter, and 16-operation ALSU with condition code flags.
          </p>
        </div>

        {/* Sub-tab Navigation */}
        <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-mono flex-wrap">
          {[
            { id: 'bus', label: '7. Common Bus System' },
            { id: 'microOps', label: '8. Micro-Operations' },
            { id: 'shifter', label: '9. 4-Bit Logic Shifter' },
            { id: 'alsu', label: '10. 4-Bit ALSU Core' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundFX.playClick(650);
                setActiveTab(tab.id as any);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          TAB 1: TASK 7 - 8-REGISTER COMMON BUS SYSTEM
      ───────────────────────────────────────────────────────────── */}
      {activeTab === 'bus' && (
        <div className="space-y-5 font-mono text-xs">
          {/* Shared 16-Bit Highway Status Bar */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-slate-400 text-xs font-bold block">
                  SHARED 16-BIT COMMON PROCESSOR DATA BUS:
                </span>
                <span className="text-[11px] text-slate-500">
                  Multiplexer Select Code: <strong className="text-cyan-400">S2 S1 S0 = {busSource.toString(2).padStart(3, '0')}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-3 py-1.5 rounded-xl font-extrabold text-sm border ${
                  hasContention
                    ? 'bg-rose-500/20 border-rose-500 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.4)] animate-pulse'
                    : isFloating
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                    : 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                }`}>
                  BUS: {busHex}
                </span>

                <button
                  type="button"
                  onClick={() => setIsTriStateContentionMode(!isTriStateContentionMode)}
                  className={`px-3 py-1.5 rounded-xl border font-bold transition-all text-xs flex items-center gap-1.5 ${
                    isTriStateContentionMode
                      ? 'bg-rose-500 text-white border-rose-400 shadow-md'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>{isTriStateContentionMode ? 'Tri-State Mode ON' : 'MUX Safe Mode'}</span>
                </button>
              </div>
            </div>

            {/* Visual Animated Bus Wire */}
            <div className="h-3 rounded-full bg-black/60 border border-slate-800 relative overflow-hidden flex items-center">
              {!isFloating && !hasContention && (
                <div className="w-full h-full bg-gradient-to-r from-cyan-500 via-sky-300 to-indigo-500 animate-circuit-dash opacity-80" />
              )}
              {hasContention && (
                <div className="w-full h-full bg-gradient-to-r from-rose-500 via-amber-400 to-rose-600 animate-pulse" />
              )}
            </div>

            {/* MUX Driver Selector */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-slate-400 text-[11px] mr-1">Drive Bus via MUX:</span>
              {[
                { id: 0, label: '000: None (High-Z)' },
                { id: 1, label: '001: AR' },
                { id: 2, label: '010: PC' },
                { id: 3, label: '011: DR' },
                { id: 4, label: '100: AC' },
                { id: 5, label: '101: IR' },
                { id: 6, label: '110: TR' },
                { id: 7, label: '111: INPR' }
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    soundFX.playClick(600 + s.id * 40);
                    setBusSource(s.id);
                    setBusActionLog(`MUX switched to S2S1S0 = ${s.label}.`);
                  }}
                  className={`px-2.5 py-1 rounded-lg border transition-all text-[11px] font-bold ${
                    busSource === s.id
                      ? 'bg-cyan-500 text-white border-cyan-400 shadow-md shadow-cyan-500/30'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Tri-State Contention Buffer Drivers (Interactive Toggles) */}
            {isTriStateContentionMode && (
              <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/30 space-y-2 mt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-rose-400 font-bold flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                    <span>Tri-State Active Output Enable (OE) Drivers:</span>
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Select &gt;1 to trigger Bus Contention
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {['AR', 'PC', 'DR', 'AC', 'IR'].map((drv) => {
                    const isSelected = contentionDrivers.includes(drv);
                    return (
                      <button
                        key={drv}
                        type="button"
                        onClick={() => {
                          const updated = isSelected
                            ? contentionDrivers.filter((d) => d !== drv)
                            : [...contentionDrivers, drv];
                          setContentionDrivers(updated);
                          setBusActionLog(
                            updated.length > 1
                              ? `CONTENTION HAZARD: Multiple tri-state buffers (${updated.join(', ')}) driven onto Common Bus simultaneously!`
                              : updated.length === 1
                              ? `Tri-State buffer ${updated[0]} exclusively driving Common Bus.`
                              : 'All tri-state output buffers High-Z (floating).'
                          );
                        }}
                        className={`px-2.5 py-1 rounded-lg border font-mono text-xs font-bold transition-all ${
                          isSelected
                            ? 'bg-rose-500 text-white border-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.4)]'
                            : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
                        }`}
                      >
                        {drv} OE Buffer {isSelected ? '●' : '○'}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 8 Registers Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { name: 'AR', bits: 12, label: 'Address Register', val: ar, setter: setAr, isDriver: busSource === 1 },
              { name: 'PC', bits: 12, label: 'Program Counter', val: pc, setter: setPc, isDriver: busSource === 2 },
              { name: 'DR', bits: 16, label: 'Data Register', val: dr, setter: setDr, isDriver: busSource === 3 },
              { name: 'AC', bits: 16, label: 'Accumulator', val: ac, setter: setAc, isDriver: busSource === 4 },
              { name: 'IR', bits: 16, label: 'Instruction Register', val: ir, setter: setIr, isDriver: busSource === 5 },
              { name: 'TR', bits: 16, label: 'Temporary Register', val: tr, setter: setTr, isDriver: busSource === 6 },
              { name: 'INPR', bits: 8, label: 'Input Register', val: inpr, setter: setInpr, isDriver: busSource === 7 },
              { name: 'OUTR', bits: 8, label: 'Output Register', val: outr, setter: setOutr, isDriver: false }
            ].map((reg) => {
              const hex = '0x' + (reg.val & (reg.bits === 12 ? 0xfff : reg.bits === 8 ? 0xff : 0xffff))
                .toString(16)
                .toUpperCase()
                .padStart(reg.bits === 8 ? 2 : 4, '0');

              return (
                <div
                  key={reg.name}
                  className={`p-3.5 rounded-xl bg-slate-950 border transition-all duration-300 space-y-2.5 ${
                    reg.isDriver
                      ? 'border-cyan-400 shadow-xl shadow-cyan-500/25 bg-cyan-950/20 scale-[1.02] animate-electric-pulse'
                      : 'border-slate-800 hover:border-slate-700 hover:scale-[1.01]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-extrabold text-sm text-white">{reg.name}</span>
                      <span className="text-[10px] text-slate-500 block">{reg.bits}-Bit &bull; {reg.label}</span>
                    </div>
                    <span className="text-xs font-extrabold text-cyan-400 px-2 py-0.5 rounded bg-black/60 border border-slate-700">
                      {hex}
                    </span>
                  </div>

                  {/* Register controls: LD (Load from bus), INR (Increment), CLR (Clear) */}
                  <div className="grid grid-cols-3 gap-1 pt-1 border-t border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => latchInto(reg.name)}
                      className="px-2 py-1 rounded bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-bold text-[10px] flex items-center justify-center gap-0.5"
                      title="Load from Common Bus (LD)"
                    >
                      <ArrowDown className="w-2.5 h-2.5" />
                      <span>LD</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playClick(750);
                        const max = reg.bits === 12 ? 0xfff : reg.bits === 8 ? 0xff : 0xffff;
                        reg.setter((reg.val + 1) & max);
                        setBusActionLog(`Incremented ${reg.name}: ${hex} -> 0x${((reg.val + 1) & max).toString(16).toUpperCase()}`);
                      }}
                      className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold text-[10px]"
                      title="Increment Register (INR)"
                    >
                      +1 (INR)
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playClick(500);
                        reg.setter(0);
                        setBusActionLog(`Cleared ${reg.name} to 0x0000.`);
                      }}
                      className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-rose-400 font-bold text-[10px]"
                      title="Clear to Zero (CLR)"
                    >
                      CLR
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Log HUD */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>RTL Event: <strong>{busActionLog}</strong></span>
            </div>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick(500);
                setAr(0x0250);
                setPc(0x0100);
                setDr(0x3E15);
                setAc(0x0045);
                setIr(0x7000);
                setTr(0x0000);
                setInpr(0x41);
                setOutr(0x00);
                setBusSource(2);
                setIsTriStateContentionMode(false);
                setBusActionLog('Reset all registers to default state.');
              }}
              className="text-slate-500 hover:text-white flex items-center gap-1 text-[11px]"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Registers</span>
            </button>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB 2: TASK 8 - MICRO-OPERATIONS CLASSIFICATION
      ───────────────────────────────────────────────────────────── */}
      {activeTab === 'microOps' && (
        <div className="space-y-5 font-mono text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div>
              <span className="font-bold text-sm text-cyan-400 block">
                Task 8: CPU Micro-Operations Classification &amp; Execution Matrix
              </span>
              <span className="text-[11px] text-slate-400">
                Categorized into Arithmetic, Logic, and Shift micro-operations with live register execution.
              </span>
            </div>
            <div className="flex items-center gap-2 bg-slate-900 px-3 py-1 rounded-xl border border-slate-800 text-[11px]">
              <span className="text-slate-400">Current AC:</span>
              <strong className="text-cyan-400">0x{(ac & 0xffff).toString(16).toUpperCase().padStart(4, '0')}</strong>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">Current DR:</span>
              <strong className="text-indigo-400">0x{(dr & 0xffff).toString(16).toUpperCase().padStart(4, '0')}</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Category A: Arithmetic */}
            <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/30 space-y-3">
              <span className="font-bold text-xs text-cyan-400 uppercase tracking-wider block pb-1 border-b border-slate-800">
                1. Arithmetic Micro-Ops
              </span>
              <div className="space-y-1.5">
                {[
                  {
                    title: 'Add',
                    rtl: 'AC <- AC + DR',
                    action: () => setAc((ac + dr) & 0xffff)
                  },
                  {
                    title: 'Subtract',
                    rtl: 'AC <- AC - DR',
                    action: () => setAc((ac - dr + 0x10000) & 0xffff)
                  },
                  {
                    title: 'Increment AC',
                    rtl: 'AC <- AC + 1',
                    action: () => setAc((ac + 1) & 0xffff)
                  },
                  {
                    title: 'Increment PC',
                    rtl: 'PC <- PC + 1',
                    action: () => setPc((pc + 1) & 0x0fff)
                  },
                  {
                    title: "2's Complement DR",
                    rtl: 'DR <- ~DR + 1',
                    action: () => setDr((~dr + 1) & 0xffff)
                  }
                ].map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => executeMicroOp('Arithmetic', item.title, item.rtl, item.action)}
                    className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-cyan-500/20 hover:border-cyan-500/40 border border-slate-800 transition-all flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-slate-200 block text-[11px]">{item.title}</span>
                      <code className="text-[10px] text-cyan-400">{item.rtl}</code>
                    </div>
                    <Play className="w-3 h-3 text-cyan-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            {/* Category B: Logic */}
            <div className="p-4 rounded-xl bg-slate-950 border border-indigo-500/30 space-y-3">
              <span className="font-bold text-xs text-indigo-400 uppercase tracking-wider block pb-1 border-b border-slate-800">
                2. Logic Micro-Ops
              </span>
              <div className="space-y-1.5">
                {[
                  {
                    title: 'Bitwise AND',
                    rtl: 'AC <- AC & DR',
                    action: () => setAc(ac & dr)
                  },
                  {
                    title: 'Bitwise OR',
                    rtl: 'AC <- AC | DR',
                    action: () => setAc(ac | dr)
                  },
                  {
                    title: 'Bitwise XOR',
                    rtl: 'AC <- AC ^ DR',
                    action: () => setAc((ac ^ dr) & 0xffff)
                  },
                  {
                    title: 'Complement AC',
                    rtl: 'AC <- ~AC',
                    action: () => setAc((~ac) & 0xffff)
                  },
                  {
                    title: 'Clear AC',
                    rtl: 'AC <- 0',
                    action: () => setAc(0)
                  }
                ].map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => executeMicroOp('Logic', item.title, item.rtl, item.action)}
                    className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-indigo-500/20 hover:border-indigo-500/40 border border-slate-800 transition-all flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-slate-200 block text-[11px]">{item.title}</span>
                      <code className="text-[10px] text-indigo-400">{item.rtl}</code>
                    </div>
                    <Play className="w-3 h-3 text-indigo-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            {/* Category C: Shift */}
            <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-3">
              <span className="font-bold text-xs text-emerald-400 uppercase tracking-wider block pb-1 border-b border-slate-800">
                3. Shift Micro-Ops
              </span>
              <div className="space-y-1.5">
                {[
                  {
                    title: 'Shift Left',
                    rtl: 'AC <- shl AC',
                    action: () => setAc((ac << 1) & 0xffff)
                  },
                  {
                    title: 'Shift Right',
                    rtl: 'AC <- shr AC',
                    action: () => setAc((ac >> 1) & 0xffff)
                  },
                  {
                    title: 'Arithmetic Shift Right',
                    rtl: 'AC <- asr AC (preserve MSB)',
                    action: () => {
                      const msb = ac & 0x8000;
                      setAc((msb | (ac >> 1)) & 0xffff);
                    }
                  },
                  {
                    title: 'Circular Rotate Left',
                    rtl: 'AC <- rol AC',
                    action: () => {
                      const msb = (ac >> 15) & 1;
                      setAc(((ac << 1) | msb) & 0xffff);
                    }
                  },
                  {
                    title: 'Circular Rotate Right',
                    rtl: 'AC <- ror AC',
                    action: () => {
                      const lsb = ac & 1;
                      setAc(((lsb << 15) | (ac >> 1)) & 0xffff);
                    }
                  }
                ].map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => executeMicroOp('Shift', item.title, item.rtl, item.action)}
                    className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-emerald-500/20 hover:border-emerald-500/40 border border-slate-800 transition-all flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-slate-200 block text-[11px]">{item.title}</span>
                      <code className="text-[10px] text-emerald-400">{item.rtl}</code>
                    </div>
                    <Play className="w-3 h-3 text-emerald-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Micro-Op Feedback Banner */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Telemetry: <strong>{microOpLog}</strong></span>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB 3: TASK 9 - 4-BIT COMBINATIONAL LOGIC SHIFTER
      ───────────────────────────────────────────────────────────── */}
      {activeTab === 'shifter' && (
        <div className="space-y-5 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-800">
            <div>
              <span className="font-bold text-sm text-cyan-400 block">
                Task 9: 4-Bit Combinational Logic Shifter (4&times; 4-to-1 MUX Array)
              </span>
              <span className="text-[11px] text-slate-400">
                Pure combinational shifting using four 4:1 multiplexers without flip-flop clock latency.
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              ZERO-CYCLE PROPAGATION
            </span>
          </div>

          {/* Controls: Input Word A, Shift Mode, Serial In (IL, IR) */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            {/* Input Word A */}
            <div>
              <label className="text-slate-400 block mb-1 text-[11px]">4-Bit Input Word A [A3..A0]:</label>
              <div className="flex items-center gap-1">
                {[3, 2, 1, 0].map((bitIdx) => {
                  const bitVal = (shifterA >> bitIdx) & 1;
                  return (
                    <button
                      key={bitIdx}
                      type="button"
                      onClick={() => {
                        soundFX.playClick(700 + bitIdx * 60);
                        setShifterA(shifterA ^ (1 << bitIdx));
                      }}
                      className={`w-9 h-9 rounded-lg border text-sm font-extrabold transition-all flex flex-col items-center justify-center ${
                        bitVal === 1
                          ? 'bg-cyan-500 text-white border-cyan-400 shadow-md shadow-cyan-500/25'
                          : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-white'
                      }`}
                    >
                      <span className="text-[8px] text-slate-400 font-normal">A{bitIdx}</span>
                      <span>{bitVal}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shift Mode Buttons */}
            <div>
              <label className="text-slate-400 block mb-1 text-[11px]">MUX Shift Function:</label>
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 flex-wrap">
                {[
                  { id: 'NONE', label: 'Pass (No Shift)' },
                  { id: 'SHL', label: 'SHL (Left)' },
                  { id: 'SHR', label: 'SHR (Right)' },
                  { id: 'ASR', label: 'ASR (Arithmetic)' },
                  { id: 'ROL', label: 'ROL (Rotate L)' },
                  { id: 'ROR', label: 'ROR (Rotate R)' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      soundFX.playClick(800);
                      setShifterOp(m.id as any);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all text-[11px] ${
                      shifterOp === m.id
                        ? 'bg-cyan-500 text-white border-cyan-400 shadow-md'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Serial Inputs IL, IR */}
            <div className="flex items-center gap-3">
              <div>
                <label className="text-slate-400 block mb-1 text-[11px]">Serial In Left (IL):</label>
                <button
                  type="button"
                  onClick={() => setIl(il === 1 ? 0 : 1)}
                  className={`px-3 py-1 rounded-lg border font-bold text-xs ${
                    il === 1 ? 'bg-cyan-500 text-white border-cyan-400' : 'bg-slate-900 text-slate-500 border-slate-800'
                  }`}
                >
                  IL = {il}
                </button>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 text-[11px]">Serial In Right (IR):</label>
                <button
                  type="button"
                  onClick={() => setIrIn(irIn === 1 ? 0 : 1)}
                  className={`px-3 py-1 rounded-lg border font-bold text-xs ${
                    irIn === 1 ? 'bg-cyan-500 text-white border-cyan-400' : 'bg-slate-900 text-slate-500 border-slate-800'
                  }`}
                >
                  IR = {irIn}
                </button>
              </div>
            </div>
          </div>

          {/* Graphical 4-MUX Bit Flight Pipeline */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
            <span className="text-slate-400 text-xs block">Bit-Slice Multiplexer Interconnect Routing:</span>

            <div className="grid grid-cols-4 gap-3 text-center">
              {[3, 2, 1, 0].map((idx) => {
                const outBit = hBits[3 - idx];
                return (
                  <div key={idx} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                    <span className="text-[10px] text-slate-500 block font-bold">MUX {idx} (Bit {idx})</span>
                    <div className="text-xs text-slate-300">
                      Input Pin: <strong className="text-cyan-400">A{idx} = {aBits[3 - idx]}</strong>
                    </div>
                    <ArrowDown className="w-4 h-4 text-cyan-400 mx-auto animate-bounce" />
                    <div className="p-2.5 rounded-lg bg-black/60 border border-cyan-500/30">
                      <span className="text-[10px] text-slate-400 block">Shifted Output H{idx}</span>
                      <strong className="text-xl text-emerald-400 font-extrabold">{outBit}</strong>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Arithmetic Comparison Banner: SHR vs ASR */}
            <div className="p-3 rounded-lg bg-black/50 border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div className="flex items-center justify-between text-slate-200 font-bold">
                <span>Output Word H: {hBits.join('')} (Decimal: {shifterH})</span>
                <span className="text-cyan-400">Mode: {shifterOp}</span>
              </div>
              <p>
                <strong>Arithmetic Insight:</strong> In <code className="text-cyan-300">ASR</code> (Arithmetic Shift Right), the sign bit $A_3$ ({aBits[0]}) is replicated into $H_3$, dividing signed numbers by 2 while preserving sign. In contrast, <code className="text-cyan-300">SHR</code> shifts in a static 0 ($I_R = {irIn}$), corrupting negative 2&apos;s complement representations.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB 4: TASK 10 - 4-BIT MULTI-FUNCTION ALSU CORE
      ───────────────────────────────────────────────────────────── */}
      {activeTab === 'alsu' && (
        <div className="space-y-5 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-800">
            <div>
              <span className="font-bold text-sm text-cyan-400 block">
                Task 10: 4-Bit Multi-Function ALSU Core with Processor Status Word (PSW)
              </span>
              <span className="text-[11px] text-slate-400">
                16-function arithmetic, logic, and shift execution engine with real-time condition flags and Accumulator loopback.
              </span>
            </div>
            <button
              type="button"
              onClick={latchIntoAC}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-600 text-white font-bold text-xs shadow-md shadow-emerald-500/20 flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clock Edge: Latch into AC (AC &larr; F)</span>
            </button>
          </div>

          {/* Operation Selector Chips */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap gap-1.5">
            {[
              { id: 'TRANSFER_A', label: 'F = A (Transfer)' },
              { id: 'INC_A', label: 'F = A + 1 (Increment)' },
              { id: 'ADD', label: 'F = A + B + Cin (Add)' },
              { id: 'SUB', label: 'F = A - B - Cin (Subtract)' },
              { id: 'DEC_A', label: 'F = A - 1 (Decrement)' },
              { id: 'AND', label: 'F = A & B (AND)' },
              { id: 'OR', label: 'F = A | B (OR)' },
              { id: 'XOR', label: 'F = A ^ B (XOR)' },
              { id: 'NOT_A', label: 'F = ~A (NOT)' },
              { id: 'SHL_A', label: 'F = SHL A (Shift L)' },
              { id: 'SHR_A', label: 'F = SHR A (Shift R)' },
              { id: 'ASR_A', label: 'F = ASR A (Arith Shift R)' }
            ].map((op) => (
              <button
                key={op.id}
                type="button"
                onClick={() => {
                  soundFX.playClick(750);
                  setAlsuOp(op.id);
                }}
                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all ${
                  alsuOp === op.id
                    ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/30'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {op.label}
              </button>
            ))}
          </div>

          {/* Operands & Core Stage */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Input Operands */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <span className="font-bold text-slate-200 block text-xs">Input Bus Operands</span>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Operand A (0-15):</span>
                  <input
                    type="number"
                    min="0"
                    max="15"
                    value={alsuInA}
                    onChange={(e) => setAlsuInA(Math.max(0, Math.min(15, Number(e.target.value))))}
                    className="bg-black text-cyan-400 border border-cyan-500/40 px-2 py-1 rounded text-center w-16 font-extrabold"
                  />
                </div>
                <div className="text-[10px] text-slate-500 text-right">
                  Binary: {alsuInA.toString(2).padStart(4, '0')}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Operand B (0-15):</span>
                  <input
                    type="number"
                    min="0"
                    max="15"
                    value={alsuInB}
                    onChange={(e) => setAlsuInB(Math.max(0, Math.min(15, Number(e.target.value))))}
                    className="bg-black text-indigo-400 border border-indigo-500/40 px-2 py-1 rounded text-center w-16 font-extrabold"
                  />
                </div>
                <div className="text-[10px] text-slate-500 text-right">
                  Binary: {alsuInB.toString(2).padStart(4, '0')}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-slate-400">Carry In (Cin):</span>
                  <button
                    type="button"
                    onClick={() => setAlsuCin(alsuCin === 1 ? 0 : 1)}
                    className={`px-3 py-1 rounded-lg border font-bold text-xs ${
                      alsuCin === 1
                        ? 'bg-amber-500 text-white border-amber-400'
                        : 'bg-slate-900 border-slate-800 text-slate-500'
                    }`}
                  >
                    Cin = {alsuCin}
                  </button>
                </div>
              </div>
            </div>

            {/* ALSU Core Result & Loopback Accumulator */}
            <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/40 text-center flex flex-col justify-between shadow-xl">
              <span className="text-xs text-slate-400 font-bold">ALSU 4-Bit Result (F)</span>

              <div className="py-2">
                <div className="text-3xl font-extrabold text-cyan-400 tracking-widest drop-shadow-[0_0_12px_rgba(6,182,212,0.8)] animate-pulse">
                  {alsuRes.toString(2).padStart(4, '0')}
                </div>
                <div className="text-xs text-slate-400 font-bold mt-1">
                  Decimal: {alsuRes} &bull; Hex: 0x{alsuRes.toString(16).toUpperCase()}
                </div>
              </div>

              {/* Loopback Accumulator Register */}
              <div className="p-2.5 rounded-lg bg-black/60 border border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">Latched AC Register:</span>
                <strong className="text-emerald-400 font-extrabold text-sm drop-shadow-[0_0_6px_rgba(16,185,129,0.6)]">
                  0x{accumulatorAC.toString(16).toUpperCase()} ({accumulatorAC.toString(2).padStart(4, '0')})
                </strong>
              </div>
            </div>

            {/* Condition Code Flags (PSW) */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <span className="font-bold text-slate-200 block text-xs">Condition Flags (PSW)</span>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <div className={`p-2 rounded-lg border text-center transition-all ${
                  flagZ ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.4)] scale-105 animate-pulse' : 'bg-slate-900 border-slate-800 text-slate-600'
                }`}>
                  <span className="block text-[9px]">ZERO (Z)</span>
                  <strong className="text-base">{flagZ}</strong>
                </div>

                <div className={`p-2 rounded-lg border text-center transition-all ${
                  flagCY ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.4)] scale-105 animate-pulse' : 'bg-slate-900 border-slate-800 text-slate-600'
                }`}>
                  <span className="block text-[9px]">CARRY (CY)</span>
                  <strong className="text-base">{flagCY}</strong>
                </div>

                <div className={`p-2 rounded-lg border text-center transition-all ${
                  flagV ? 'bg-rose-500/20 border-rose-500 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.4)] scale-105 animate-pulse' : 'bg-slate-900 border-slate-800 text-slate-600'
                }`}>
                  <span className="block text-[9px]">OVERFLOW (V)</span>
                  <strong className="text-base">{flagV}</strong>
                </div>

                <div className={`p-2 rounded-lg border text-center transition-all ${
                  flagS ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300 shadow-[0_0_12px_rgba(99,102,241,0.4)] scale-105 animate-pulse' : 'bg-slate-900 border-slate-800 text-slate-600'
                }`}>
                  <span className="block text-[9px]">SIGN (S)</span>
                  <strong className="text-base">{flagS}</strong>
                </div>

                <div className={`p-2 rounded-lg border text-center col-span-2 sm:col-span-1 ${
                  flagAC ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300' : 'bg-slate-900 border-slate-800 text-slate-600'
                }`}>
                  <span className="block text-[9px]">AUX CARRY (AC)</span>
                  <strong className="text-base">{flagAC}</strong>
                </div>
              </div>

              <div className="text-[10px] text-slate-500 text-center">
                Flags dynamically updated based on ALU micro-operation result.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RTLAndALSUWorkbench;
