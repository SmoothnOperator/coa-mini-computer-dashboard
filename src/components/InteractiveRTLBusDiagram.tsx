import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Zap, RotateCcw } from 'lucide-react';

export const InteractiveRTLBusDiagram: React.FC = () => {
  const [r1, setR1] = useState<number>(0x45);
  const [r2, setR2] = useState<number>(0x8F);
  const [r3, setR3] = useState<number>(0x12);

  // Active buffer driving the bus ('none' | 'r1' | 'r2' | 'r3')
  const [driver, setDriver] = useState<'none' | 'r1' | 'r2' | 'r3'>('r1');
  const [lastActionLog, setLastActionLog] = useState<string>('R1 output buffer enabled: Bus driven to 0x45');

  // Compute live Bus value
  let busVal = 0;
  let isFloating = false;
  if (driver === 'r1') busVal = r1;
  else if (driver === 'r2') busVal = r2;
  else if (driver === 'r3') busVal = r3;
  else isFloating = true;

  const busHex = isFloating ? 'HIGH-Z' : '0x' + (busVal & 0xff).toString(16).toUpperCase().padStart(2, '0');

  const transferTo = (target: 'r1' | 'r2' | 'r3') => {
    if (isFloating) {
      setLastActionLog('Warning: Cannot latch into register while bus is floating (High-Z)!');
      return;
    }
    if (target === 'r1') {
      setR1(busVal);
      setLastActionLog(`Latched Bus (${busHex}) into R1. R1 is now ${busHex}.`);
    } else if (target === 'r2') {
      setR2(busVal);
      setLastActionLog(`Latched Bus (${busHex}) into R2. R2 is now ${busHex}.`);
    } else {
      setR3(busVal);
      setLastActionLog(`Latched Bus (${busHex}) into R3. R3 is now ${busHex}.`);
    }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h3 className="font-bold text-sm sm:text-base text-slate-100 flex items-center gap-2">
            <span>3-Register Common Bus Interconnection Architecture</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              3-STATE BUFFER CONTROL
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Select which register drives the shared bus, then latch into target registers to observe RTL transfer operations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setR1(0x45);
            setR2(0x8F);
            setR3(0x12);
            setDriver('r1');
            setLastActionLog('Registers reset to default.');
          }}
          className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-white"
          title="Reset"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          COMMON INTERNAL BUS (Shared 8-Bit Highway)
      ───────────────────────────────────────────────────────────── */}
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="text-slate-400">COMMON 8-BIT INTERNAL DATA BUS:</span>
          <span className={`px-3 py-1 rounded-lg font-bold ${
            isFloating
              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
              : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-md shadow-cyan-500/20'
          }`}>
            BUS STATE: {busHex} {isFloating ? '(FLOATING)' : '(ACTIVE)'}
          </span>
        </div>

        {/* Animated Bus Wire */}
        <div className="h-3 rounded-full bg-slate-950 border border-slate-800 relative overflow-hidden flex items-center">
          {!isFloating && (
            <div className="w-full h-full bg-gradient-to-r from-cyan-500 via-sky-300 to-indigo-500 animate-circuit-dash opacity-75" />
          )}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3 REGISTER STATIONS
      ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { id: 'r1', label: 'Register R1', val: r1, setter: setR1, color: 'border-cyan-500/40 text-cyan-400' },
          { id: 'r2', label: 'Register R2', val: r2, setter: setR2, color: 'border-emerald-500/40 text-emerald-400' },
          { id: 'r3', label: 'Register R3', val: r3, setter: setR3, color: 'border-purple-500/40 text-purple-400' }
        ].map((reg) => {
          const isDriving = driver === reg.id;
          const hex = '0x' + (reg.val & 0xff).toString(16).toUpperCase().padStart(2, '0');

          return (
            <div
              key={reg.id}
              className={`p-4 rounded-xl bg-slate-900/70 border space-y-3 transition-all ${
                isDriving ? 'border-cyan-500 shadow-lg shadow-cyan-500/10' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between font-mono">
                <span className="font-bold text-xs text-slate-200">{reg.label}</span>
                <span className="text-sm font-extrabold text-white px-2 py-0.5 rounded bg-black/50 border border-slate-700">
                  {hex}
                </span>
              </div>

              {/* Edit register value */}
              <div className="flex items-center gap-2">
                <label className="text-[11px] font-mono text-slate-400">Byte (0-255):</label>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={reg.val}
                  onChange={(e) => reg.setter(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-700 px-2 py-1 rounded font-mono text-xs text-white w-20"
                />
              </div>

              {/* 3-State Controls */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    if (isDriving) {
                      setDriver('none');
                      setLastActionLog(`Disabled ${reg.label} buffer. Bus is now Floating (High-Z).`);
                    } else {
                      setDriver(reg.id as any);
                      setLastActionLog(`Enabled ${reg.label} output buffer onto Common Bus.`);
                    }
                  }}
                  className={`px-2 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center justify-center gap-1 ${
                    isDriving
                      ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/25'
                      : 'bg-slate-800 text-slate-300 border border-slate-700 hover:text-white'
                  }`}
                >
                  <ArrowUp className="w-3 h-3" />
                  <span>{isDriving ? 'Driving Bus' : 'Drive Bus'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => transferTo(reg.id as any)}
                  className="px-2 py-1.5 rounded-lg text-xs font-mono font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all flex items-center justify-center gap-1"
                >
                  <ArrowDown className="w-3 h-3" />
                  <span>Latch Bus</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Log Banner */}
      <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 flex items-center gap-2">
        <Zap className="w-4 h-4 text-cyan-400 shrink-0" />
        <span>RTL Action: <strong>{lastActionLog}</strong></span>
      </div>
    </div>
  );
};

export default InteractiveRTLBusDiagram;
