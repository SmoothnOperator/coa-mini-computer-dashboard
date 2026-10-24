import React from 'react';

interface AnimatedLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
  className?: string;
}

export const AnimatedLogo: React.FC<AnimatedLogoProps> = ({
  size = 'md',
  showLabel = false,
  className = ''
}) => {
  const sizeMap = {
    sm: { container: 'w-8 h-8', svg: 32 },
    md: { container: 'w-10 h-10', svg: 40 },
    lg: { container: 'w-14 h-14', svg: 56 },
    xl: { container: 'w-20 h-20', svg: 80 }
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  return (
    <div className={`flex items-center gap-3 select-none group ${className}`}>
      <div className={`relative ${currentSize.container} flex items-center justify-center`}>
        {/* Ambient Radial Glow */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-cyan-500/30 via-indigo-500/20 to-teal-400/30 blur-md group-hover:blur-lg group-hover:from-cyan-400/50 group-hover:to-indigo-500/40 transition-all duration-500 animate-pulse-glow" />

        {/* Vector SVG Animated Microprocessor */}
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full relative z-10 overflow-visible transition-transform duration-500 group-hover:scale-105"
        >
          <defs>
            {/* Linear Gradients */}
            <linearGradient id="chipGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0ea5e9" />
              <stop offset="50%" stopColor="#4f46e5" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>

            <linearGradient id="goldPinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>

            <linearGradient id="orbitalRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#6366f1" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.8" />
            </linearGradient>

            {/* Filter for glowing elements */}
            <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* 1. Outer Rotating Bus Orbit with Segmented Dashes */}
          <g className="origin-center animate-spin-slow">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="url(#orbitalRingGrad)"
              strokeWidth="1.5"
              strokeDasharray="14 10 6 10"
              className="opacity-70 group-hover:opacity-100 transition-opacity"
            />
            {/* Orbiting Bus Data Packets (Dots) */}
            <circle cx="50" cy="5" r="2.5" fill="#38bdf8" filter="url(#glowFilter)" />
            <circle cx="95" cy="50" r="2" fill="#818cf8" filter="url(#glowFilter)" />
            <circle cx="50" cy="95" r="2.5" fill="#22d3ee" filter="url(#glowFilter)" />
            <circle cx="5" cy="50" r="2" fill="#a5b4fc" filter="url(#glowFilter)" />
          </g>

          {/* 2. Inner Counter-Rotating Ring with Clock Pulse Ticks */}
          <g className="origin-center animate-spin-reverse-slow">
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#0ea5e9"
              strokeWidth="1"
              strokeDasharray="4 6"
              className="opacity-50 animate-circuit-dash"
            />
            {/* Tri-state Bus Node Markers */}
            <rect x="49" y="10" width="2" height="4" fill="#38bdf8" rx="1" />
            <rect x="49" y="86" width="2" height="4" fill="#38bdf8" rx="1" />
            <rect x="10" y="49" width="4" height="2" fill="#818cf8" rx="1" />
            <rect x="86" y="49" width="4" height="2" fill="#818cf8" rx="1" />
          </g>

          {/* 3. Microprocessor Package IC Pins (LGA / QFP Bus leads) */}
          {/* Top Pins */}
          <g stroke="url(#goldPinGrad)" strokeWidth="1.5" strokeLinecap="round">
            <line x1="38" y1="26" x2="38" y2="20" />
            <line x1="44" y1="26" x2="44" y2="18" />
            <line x1="50" y1="26" x2="50" y2="16" />
            <line x1="56" y1="26" x2="56" y2="18" />
            <line x1="62" y1="26" x2="62" y2="20" />

            {/* Bottom Pins */}
            <line x1="38" y1="74" x2="38" y2="80" />
            <line x1="44" y1="74" x2="44" y2="82" />
            <line x1="50" y1="74" x2="50" y2="84" />
            <line x1="56" y1="74" x2="56" y2="82" />
            <line x1="62" y1="74" x2="62" y2="80" />

            {/* Left Pins */}
            <line x1="26" y1="38" x2="20" y2="38" />
            <line x1="26" y1="44" x2="18" y2="44" />
            <line x1="26" y1="50" x2="16" y2="50" />
            <line x1="26" y1="56" x2="18" y2="56" />
            <line x1="26" y1="62" x2="20" y2="62" />

            {/* Right Pins */}
            <line x1="74" y1="38" x2="80" y2="38" />
            <line x1="74" y1="44" x2="82" y2="44" />
            <line x1="74" y1="50" x2="84" y2="50" />
            <line x1="74" y1="56" x2="82" y2="56" />
            <line x1="74" y1="62" x2="80" y2="62" />
          </g>

          {/* 4. Ceramic Silicon IC Body (Microprocessor Substrate) */}
          <rect
            x="26"
            y="26"
            width="48"
            height="48"
            rx="10"
            fill="#090d16"
            stroke="url(#chipGrad)"
            strokeWidth="2"
            className="shadow-2xl"
          />

          {/* Golden Corner Alignment Notch */}
          <circle cx="32" cy="32" r="2" fill="#38bdf8" />

          {/* 5. Inner Silicon Core Die (Breathing Microchip) */}
          <rect
            x="34"
            y="34"
            width="32"
            height="32"
            rx="6"
            fill="url(#chipGrad)"
            className="animate-chip-breathe opacity-90 group-hover:opacity-100 transition-opacity"
          />

          {/* Internal CPU Die Circuit Micro-Traces */}
          <path
            d="M 38 42 L 44 42 L 44 46 M 62 42 L 56 42 L 56 46 M 38 58 L 44 58 L 44 54 M 62 58 L 56 58 L 56 54"
            stroke="#ffffff"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            className="opacity-70"
          />

          {/* Central Microprocessor Core (ALSU / Registers) Symbol */}
          <rect
            x="45"
            y="45"
            width="10"
            height="10"
            rx="2"
            fill="#ffffff"
            className="shadow-sm"
          />
          <circle cx="50" cy="50" r="2.5" fill="#0284c7" />

          {/* Active Clock Heartbeat LED Pulse */}
          <g transform="translate(62, 33)">
            <circle cx="0" cy="0" r="3.5" fill="#10b981" className="animate-ping opacity-75" />
            <circle cx="0" cy="0" r="2" fill="#34d399" />
          </g>
        </svg>
      </div>

      {showLabel && (
        <div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-base lg:text-lg tracking-tight bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
              Mini Computer System // COA
            </span>
            <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
              25ESCS04
            </span>
          </div>
          <p className="text-xs text-slate-400 hidden sm:block">
            Experiential Learning Activity Simulation Suite &bull; B.Tech CSE (Blockchain Tech)
          </p>
        </div>
      )}
    </div>
  );
};

export default AnimatedLogo;
