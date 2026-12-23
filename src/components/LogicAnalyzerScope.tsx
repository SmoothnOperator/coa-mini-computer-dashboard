import React, { useState, useEffect, useRef } from 'react';
import { Activity, Play, Pause, X } from 'lucide-react';
import { soundFX } from '../utils/audioFX';

interface LogicAnalyzerScopeProps {
  isOpen: boolean;
  onClose: () => void;
  busCycleOp?: string;
  addr?: number;
  data?: number;
}

export const LogicAnalyzerScope: React.FC<LogicAnalyzerScopeProps> = ({
  isOpen,
  onClose,
  busCycleOp = 'fetch',
  addr = 16,
  data = 66
}) => {
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [timebase, setTimebase] = useState<number>(50); // ns per div
  const [scopeColor, setScopeColor] = useState<'phosphor' | 'cyan' | 'amber'>('cyan');
  const [channelMute, setChannelMute] = useState<{ [ch: string]: boolean }>({
    clk: true,
    memr: true,
    memw: true,
    ale: true,
    data: true
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sampleOffsetRef = useRef<number>(0);

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const w = (canvas.width = 680);
    const h = (canvas.height = 240);

    const render = () => {
      if (isRunning) {
        sampleOffsetRef.current = (sampleOffsetRef.current + 2.4) % 360;
      }
      const offset = sampleOffsetRef.current;

      // Dark CRT backdrop
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, w, h);

      // CRT phosphor grid lines
      const gridColor =
        scopeColor === 'phosphor'
          ? 'rgba(34, 197, 94, 0.14)'
          : scopeColor === 'cyan'
          ? 'rgba(6, 182, 212, 0.14)'
          : 'rgba(245, 158, 11, 0.14)';
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      const gridSize = 34;

      ctx.beginPath();
      for (let x = 0; x < w; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y < h; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Electron Beam Sweep Trail (Oscilloscope CRT Phosphor Scan)
      if (isRunning) {
        const sweepX = 85 + ((offset * 2.8) % (w - 85));
        const trailWidth = 48;
        const sweepGrad = ctx.createLinearGradient(sweepX - trailWidth, 0, sweepX, 0);
        const beamRgb =
          scopeColor === 'phosphor' ? '34, 197, 94' : scopeColor === 'cyan' ? '6, 182, 212' : '245, 158, 11';
        sweepGrad.addColorStop(0, `rgba(${beamRgb}, 0)`);
        sweepGrad.addColorStop(0.7, `rgba(${beamRgb}, 0.08)`);
        sweepGrad.addColorStop(1, `rgba(${beamRgb}, 0.28)`);
        ctx.fillStyle = sweepGrad;
        ctx.fillRect(Math.max(85, sweepX - trailWidth), 0, Math.min(trailWidth, sweepX - 85), h);

        // Leading phosphor beam line
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.shadowColor = `rgb(${beamRgb})`;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(sweepX, 0);
        ctx.lineTo(sweepX, h);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Channels setup: y-positions
      const channels = [
        { id: 'clk', name: 'SYS_CLK', y: 35, high: 20, color: '#38bdf8' },
        { id: 'ale', name: 'ALE (Latch)', y: 80, high: 20, color: '#a78bfa' },
        { id: 'memr', name: '/MEMR (Read)', y: 125, high: 20, color: '#34d399' },
        { id: 'memw', name: '/MEMW (Write)', y: 170, high: 20, color: '#f87171' },
        { id: 'data', name: 'DATA BUS', y: 215, high: 16, color: '#fbbf24' }
      ];

      channels.forEach((ch) => {
        if (!channelMute[ch.id]) return;

        ctx.strokeStyle = ch.color;
        ctx.lineWidth = 2;
        ctx.shadowColor = ch.color;
        ctx.shadowBlur = 5;
        ctx.beginPath();

        const period = Math.max(20, Math.floor(timebase * 0.8));
        let prevYPos = -1;
        let instantValue = 0;

        for (let x = 85; x < w; x++) {
          const t = x + offset;
          let isHigh = false;

          if (ch.id === 'clk') {
            isHigh = (t % period) < period / 2;
          } else if (ch.id === 'ale') {
            isHigh = (t % (period * 4)) < period * 0.8;
          } else if (ch.id === 'memr') {
            const phase = t % (period * 4);
            isHigh = busCycleOp === 'fetch' || busCycleOp === 'read' ? !(phase > period && phase < period * 3) : true;
          } else if (ch.id === 'memw') {
            const phase = t % (period * 4);
            isHigh = busCycleOp === 'write' ? !(phase > period && phase < period * 3) : true;
          } else {
            const phase = t % (period * 4);
            isHigh = phase > period * 1.2 && phase < period * 3.2;
          }

          const yPos = isHigh ? ch.y - ch.high : ch.y;

          if (x === 85) {
            instantValue = isHigh ? 1 : 0;
            ctx.moveTo(x, yPos);
          } else {
            ctx.lineTo(x, yPos);
            // Draw edge sparkle on state transitions
            if (prevYPos !== -1 && prevYPos !== yPos && x % 4 === 0) {
              ctx.save();
              ctx.fillStyle = '#ffffff';
              ctx.shadowColor = '#ffffff';
              ctx.shadowBlur = 6;
              ctx.fillRect(x - 1, Math.min(yPos, prevYPos), 2, Math.abs(yPos - prevYPos));
              ctx.restore();
            }
          }
          prevYPos = yPos;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Channel Label & Instantaneous Bit Value Readout
        ctx.fillStyle = ch.color;
        ctx.font = 'bold 9.5px monospace';
        ctx.fillText(ch.name, 8, ch.y - 4);

        // Logic Level Badge [1] or [0]
        ctx.fillStyle = instantValue === 1 ? '#34d399' : '#64748b';
        ctx.font = 'bold 9px monospace';
        ctx.fillText(instantValue === 1 ? 'HI:1' : 'LO:0', 58, ch.y - 4);
      });

      // Sweep Trigger Line at x = 85
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(85, 0);
      ctx.lineTo(85, h);
      ctx.stroke();
      ctx.setLineDash([]);

      animId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animId);
  }, [isOpen, isRunning, timebase, scopeColor, channelMute, busCycleOp]);

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 w-full max-w-2xl bg-[#060b17]/95 backdrop-blur-2xl border-2 border-cyan-500/60 rounded-2xl shadow-[0_0_60px_rgba(6,182,212,0.4)] overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300">
      {/* Top Scope Frame Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-cyan-500/20 text-xs font-mono">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span className="font-bold text-slate-100 tracking-wider">TEK-4000 LOGIC ANALYZER // DIGITAL STORAGE SCOPE</span>
          
          {/* Animated Trigger LED */}
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span>TRIG&apos;D</span>
          </span>

          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
            100 MSa/s
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setIsRunning(!isRunning);
            }}
            className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all flex items-center gap-1 ${
              isRunning ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
            }`}
          >
            {isRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isRunning ? 'HOLD' : 'RUN'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onClose();
            }}
            className="p-1 rounded bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
            aria-label="Close logic analyzer scope"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scope Canvas Area with CRT Scanline Overlay */}
      <div className="relative p-2 bg-black flex justify-center">
        <canvas ref={canvasRef} className="w-full h-auto rounded-lg border border-slate-800/80" />

        {/* CRT Scanlines Overlay */}
        <div
          className="absolute inset-2 pointer-events-none rounded-lg opacity-[0.08]"
          style={{
            backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.4) 50%)',
            backgroundSize: '100% 4px'
          }}
        />

        {/* Live HUD telemetry overlaid on scope */}
        <div className="absolute top-4 right-4 bg-slate-950/85 border border-slate-800/90 p-2.5 rounded-lg text-[10px] font-mono text-slate-300 space-y-0.5 pointer-events-none shadow-xl backdrop-blur-md">
          <div className="text-cyan-400 font-bold border-b border-slate-800 pb-0.5 mb-1 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span>BUS STATE: {busCycleOp.toUpperCase()}</span>
          </div>
          <div>ADDR: <strong className="text-white">0x{(addr & 0xff).toString(16).toUpperCase().padStart(4, '0')}</strong></div>
          <div>DATA: <strong className="text-emerald-400">0x{(data & 0xff).toString(16).toUpperCase().padStart(2, '0')}</strong></div>
          <div>CLK: <strong className="text-purple-400">3.072 MHz (8085)</strong></div>
          <div>SWEEP: <strong className="text-amber-400">{timebase} ns/div</strong></div>
        </div>
      </div>

      {/* Scope Control Knobs Footer */}
      <div className="px-4 py-2.5 bg-slate-900/90 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        {/* Timebase buttons */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-[11px]">TIMEBASE:</span>
          {[25, 50, 100].map((tb) => (
            <button
              key={tb}
              type="button"
              onClick={() => {
                soundFX.playClick();
                setTimebase(tb);
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-all ${
                timebase === tb
                  ? 'bg-cyan-500 text-white border-cyan-400'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
              }`}
            >
              {tb}ns/div
            </button>
          ))}
        </div>

        {/* Color theme */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-[11px]">PHOSPHOR:</span>
          {[
            { id: 'cyan', label: 'Cyan CRT', color: 'bg-cyan-400' },
            { id: 'phosphor', label: 'Green P31', color: 'bg-emerald-400' },
            { id: 'amber', label: 'Amber P12', color: 'bg-amber-400' }
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                soundFX.playClick();
                setScopeColor(c.id as any);
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-all ${
                scopeColor === c.id
                  ? 'bg-slate-700 text-white border-slate-500'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Channel Toggles */}
        <div className="flex items-center gap-1.5">
          {['clk', 'ale', 'memr', 'memw', 'data'].map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => {
                soundFX.playClick();
                setChannelMute((prev) => ({ ...prev, [ch]: !prev[ch] }));
              }}
              className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase transition-all ${
                channelMute[ch]
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-800 text-slate-600 border border-slate-800'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LogicAnalyzerScope;
