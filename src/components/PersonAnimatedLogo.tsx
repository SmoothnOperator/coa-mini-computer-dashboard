import React from 'react';
import { soundFX } from '../utils/audioFX';

interface PersonAnimatedLogoProps {
  initials: string;
  name?: string;
  theme?: 'cyan' | 'pink' | 'blue' | 'amber';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const THEME_CONFIGS = {
  cyan: {
    gradientId: 'pkChipGrad',
    ringGradId: 'pkRingGrad',
    stop1: '#00d2ff',
    stop2: '#005bea',
    ringColor1: '#38bdf8',
    ringColor2: '#6366f1',
    glowColor: 'rgba(6, 182, 212, 0.4)',
    borderGlow: 'group-hover:drop-shadow-[0_0_15px_rgba(6,182,212,0.8)]',
    pulseColor: '#22d3ee',
    pinColor: '#38bdf8',
    ledColor: '#10b981'
  },
  pink: {
    gradientId: 'kjChipGrad',
    ringGradId: 'kjRingGrad',
    stop1: '#ff2a85',
    stop2: '#8b5cf6',
    ringColor1: '#f472b6',
    ringColor2: '#c084fc',
    glowColor: 'rgba(236, 72, 153, 0.4)',
    borderGlow: 'group-hover:drop-shadow-[0_0_15px_rgba(236,72,153,0.8)]',
    pulseColor: '#f43f5e',
    pinColor: '#f472b6',
    ledColor: '#38bdf8'
  },
  blue: {
    gradientId: 'nkChipGrad',
    ringGradId: 'nkRingGrad',
    stop1: '#3b82f6',
    stop2: '#06b6d4',
    ringColor1: '#60a5fa',
    ringColor2: '#2dd4bf',
    glowColor: 'rgba(59, 130, 246, 0.4)',
    borderGlow: 'group-hover:drop-shadow-[0_0_15px_rgba(59,130,246,0.8)]',
    pulseColor: '#3b82f6',
    pinColor: '#60a5fa',
    ledColor: '#34d399'
  },
  amber: {
    gradientId: 'skChipGrad',
    ringGradId: 'skRingGrad',
    stop1: '#f59e0b',
    stop2: '#f43f5e',
    ringColor1: '#fbbf24',
    ringColor2: '#fb7185',
    glowColor: 'rgba(245, 158, 11, 0.4)',
    borderGlow: 'group-hover:drop-shadow-[0_0_15px_rgba(245,158,11,0.8)]',
    pulseColor: '#f59e0b',
    pinColor: '#fbbf24',
    ledColor: '#10b981'
  }
};

export const PersonAnimatedLogo: React.FC<PersonAnimatedLogoProps> = ({
  initials,
  theme = 'cyan',
  size = 'md',
  className = ''
}) => {
  const config = THEME_CONFIGS[theme] || THEME_CONFIGS.cyan;

  const sizeMap = {
    sm: { container: 'w-10 h-10', svg: 40, text: 'text-[9px]' },
    md: { container: 'w-12 h-12', svg: 48, text: 'text-[11px]' },
    lg: { container: 'w-16 h-16', svg: 64, text: 'text-sm' }
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  return (
    <div
      onClick={() => soundFX.playClick(900)}
      className={`relative ${currentSize.container} flex items-center justify-center select-none group cursor-pointer ${className}`}
      title={`${initials} Silicon Badge • Click for sound`}
    >
      {/* 1. Ambient Radial Glow */}
      <div
        className="absolute inset-0 rounded-2xl blur-md opacity-75 group-hover:opacity-100 group-hover:blur-lg transition-all duration-500 animate-pulse-glow"
        style={{
          background: `radial-gradient(circle, ${config.glowColor} 0%, transparent 70%)`
        }}
      />

      {/* 2. Vector Animated Microchip SVG */}
      <svg
        viewBox="0 0 100 100"
        className={`w-full h-full relative z-10 overflow-visible transition-transform duration-500 group-hover:scale-110 ${config.borderGlow}`}
      >
        <defs>
          {/* Main Silicon Chip Die Gradient */}
          <linearGradient id={config.gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={config.stop1} />
            <stop offset="100%" stopColor={config.stop2} />
          </linearGradient>

          {/* Orbital Bus Ring Gradient */}
          <linearGradient id={config.ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={config.ringColor1} />
            <stop offset="100%" stopColor={config.ringColor2} />
          </linearGradient>

          {/* Glow Filter */}
          <filter id={`glow_${initials}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Rotating Orbital Circuit Ring with Data Nodes */}
        <g className="origin-center animate-spin-slow">
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke={`url(#${config.ringGradId})`}
            strokeWidth="1.6"
            strokeDasharray="12 8 4 8"
            className="opacity-70 group-hover:opacity-100 transition-opacity"
          />
          {/* Orbiting Data Packets (Dots) */}
          <circle cx="50" cy="6" r="2.8" fill={config.ringColor1} filter={`url(#glow_${initials})`} />
          <circle cx="94" cy="50" r="2.2" fill={config.ringColor2} filter={`url(#glow_${initials})`} />
          <circle cx="50" cy="94" r="2.8" fill={config.ringColor1} filter={`url(#glow_${initials})`} />
          <circle cx="6" cy="50" r="2.2" fill={config.ringColor2} filter={`url(#glow_${initials})`} />
        </g>

        {/* Counter-Rotating Inner Micro-Clock Ring */}
        <g className="origin-center animate-spin-reverse-slow">
          <circle
            cx="50"
            cy="50"
            r="37"
            fill="none"
            stroke={config.pinColor}
            strokeWidth="0.8"
            strokeDasharray="3 5"
            className="opacity-50"
          />
        </g>

        {/* External IC Bus Pins (Top, Bottom, Left, Right) */}
        <g stroke={config.pinColor} strokeWidth="1.5" strokeLinecap="round" className="opacity-90">
          {/* Top Pins */}
          <line x1="42" y1="23" x2="42" y2="17" />
          <line x1="50" y1="23" x2="50" y2="15" />
          <line x1="58" y1="23" x2="58" y2="17" />

          {/* Bottom Pins */}
          <line x1="42" y1="77" x2="42" y2="83" />
          <line x1="50" y1="77" x2="50" y2="85" />
          <line x1="58" y1="77" x2="58" y2="83" />

          {/* Left Pins */}
          <line x1="23" y1="42" x2="17" y2="42" />
          <line x1="23" y1="50" x2="15" y2="50" />
          <line x1="23" y1="58" x2="17" y2="58" />

          {/* Right Pins */}
          <line x1="77" y1="42" x2="83" y2="42" />
          <line x1="77" y1="50" x2="85" y2="50" />
          <line x1="77" y1="58" x2="83" y2="58" />
        </g>

        {/* Ceramic Microprocessor Substrate */}
        <rect
          x="23"
          y="23"
          width="54"
          height="54"
          rx="12"
          fill="#060913"
          stroke={`url(#${config.gradientId})`}
          strokeWidth="2"
          className="shadow-2xl"
        />

        {/* Golden Corner Alignment Notch (Pin 1) */}
        <circle cx="31" cy="31" r="2.2" fill={config.pinColor} />

        {/* Inner Silicon Die Layer with Breathing Pulsation */}
        <rect
          x="29"
          y="29"
          width="42"
          height="42"
          rx="8"
          fill={`url(#${config.gradientId})`}
          className="animate-chip-breathe opacity-95 group-hover:opacity-100 transition-opacity"
        />

        {/* Silicon Die Micro-Trace Details */}
        <g stroke="#ffffff" strokeWidth="1" strokeLinecap="round" fill="none" className="opacity-50">
          <line x1="33" y1="36" x2="38" y2="36" />
          <line x1="62" y1="64" x2="67" y2="64" />
        </g>

        {/* Active Heartbeat Clock LED */}
        <g transform="translate(64, 30)">
          <circle cx="0" cy="0" r="3.2" fill={config.ledColor} className="animate-ping opacity-85" />
          <circle cx="0" cy="0" r="2" fill={config.ledColor} />
        </g>

        {/* Person Initials Text Inscribed in Core */}
        <text
          x="50"
          y="54"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#ffffff"
          fontWeight="900"
          fontSize="15"
          fontFamily="monospace"
          letterSpacing="0.5"
          filter={`url(#glow_${initials})`}
          className="select-none pointer-events-none drop-shadow-md"
        >
          {initials}
        </text>
      </svg>
    </div>
  );
};
