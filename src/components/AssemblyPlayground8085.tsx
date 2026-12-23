import React, { useState, useEffect, useRef } from 'react';
import { soundFX } from '../utils/audioFX';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Cpu,
  Terminal,
  Database,
  Code2,
  FileCode,
  Gauge,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface Registers {
  A: number;
  B: number;
  C: number;
  D: number;
  E: number;
  H: number;
  L: number;
  PC: number;
  SP: number;
}

interface Flags {
  S: boolean;   // Sign
  Z: boolean;   // Zero
  AC: boolean;  // Auxiliary Carry
  P: boolean;   // Parity (even parity)
  CY: boolean;  // Carry
}

const PRESET_PROGRAMS = [
  {
    name: '1. 8-Bit Addition with Memory Store',
    code: `; Course 25ESCS04 - Experiment 1
; Addition of Two 8-bit Numbers (Sum & Memory Write)
MVI A, 38H      ; Load 1st operand (56 decimal)
MVI B, 47H      ; Load 2nd operand (71 decimal)
ADD B           ; A = A + B (38H + 47H = 7FH)
OUT 01H         ; Send result to 7-Segment Output
STA 2050H       ; Store Sum at RAM memory 2050H
HLT             ; Terminate execution`
  },
  {
    name: '2. Multiplication by Repeated Addition',
    code: `; Course 25ESCS04 - Multiply 6 x 4
; Multiplicand in B, Counter in C
MVI A, 00H      ; Initialize Product ACC = 0
MVI B, 06H      ; Multiplicand = 6
MVI C, 04H      ; Multiplier (Counter) = 4
MULT_LOOP:
ADD B           ; ACC = ACC + 6
DCR C           ; Decrement counter
JNZ MULT_LOOP   ; Loop until C == 0
OUT 01H         ; Output 24 (18H) to 7-Segment
STA 2060H       ; Store product at 2060H
HLT`
  },
  {
    name: '3. Find Maximum of Two Numbers (CMP & Branch)',
    code: `; Course 25ESCS04 - Compare & Branching
; Find the larger between 52H and 89H
MVI A, 52H      ; First number
MVI B, 89H      ; Second number
SUB B           ; Compare A - B to set flags
JC B_IS_BIGGER  ; If CY=1, A < B
MVI A, 52H      ; A is greater
JMP STORE_MAX
B_IS_BIGGER:
MOV A, B        ; B is greater -> copy into A
STORE_MAX:
OUT 01H         ; Output maximum to Port 01H
STA 2070H       ; Store max in memory 2070H
HLT`
  },
  {
    name: '4. Bitwise Logic XOR & Masking',
    code: `; Course 25ESCS04 - Bitwise Logic Operations
MVI A, 0FFH     ; Load all 1s (11111111b)
MVI B, 0AAH     ; Load alternating mask (10101010b)
XRA B           ; A = A XOR B (Result 01010101b = 55H)
OUT 01H         ; Output to 7-Segment
INR A           ; Increment A to 56H
STA 2080H       ; Save at memory 2080H
HLT`
  }
];

export const AssemblyPlayground8085: React.FC = () => {
  const [code, setCode] = useState<string>(PRESET_PROGRAMS[0].code);
  const [selectedPreset, setSelectedPreset] = useState<number>(0);
  const [registers, setRegisters] = useState<Registers>({
    A: 0,
    B: 0,
    C: 0,
    D: 0,
    E: 0,
    H: 0x20,
    L: 0x50,
    PC: 0x2000,
    SP: 0x27ff
  });

  const [flags, setFlags] = useState<Flags>({
    S: false,
    Z: false,
    AC: false,
    P: false,
    CY: false
  });

  const [ram, setRam] = useState<{ [addr: number]: number }>({
    0x2050: 0x00,
    0x2051: 0x00,
    0x2060: 0x00,
    0x2070: 0x00,
    0x2080: 0x00
  });

  const [outPort, setOutPort] = useState<number>(0);
  const [currentLineIndex, setCurrentLineIndex] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isHalted, setIsHalted] = useState<boolean>(false);
  const [executionSpeed, setExecutionSpeed] = useState<number>(400); // ms per step
  const [executionLog, setExecutionLog] = useState<string[]>(['Ready. Press Step (F8) or Run to start 8085 simulation.']);
  const [tStates, setTStates] = useState<number>(0);
  const [assemblyError, setAssemblyError] = useState<string | null>(null);

  const MAX_EXECUTION_STEPS = 10000;
  const stepCountRef = useRef<number>(0);
  const runTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Helper: calculate parity (true if even number of set bits)
  const calcParity = (val: number): boolean => {
    let count = 0;
    let temp = val & 0xff;
    while (temp) {
      count += temp & 1;
      temp >>= 1;
    }
    return count % 2 === 0;
  };

  // Helper: parse numbers from string (hex e.g. 38H or 0x38, or decimal)
  const parseVal = (str?: string): number => {
    if (!str || !str.trim()) {
      throw new Error('Missing numeric operand');
    }
    const normalized = str.trim().toUpperCase();
    if (normalized.endsWith('H')) {
      const hexPart = normalized.slice(0, -1);
      if (!/^[0-9A-F]+$/.test(hexPart)) {
        throw new Error(`Invalid hexadecimal operand '${str}'`);
      }
      return parseInt(hexPart, 16);
    }
    if (normalized.startsWith('0X')) {
      const hexPart = normalized.slice(2);
      if (!/^[0-9A-F]+$/.test(hexPart)) {
        throw new Error(`Invalid hexadecimal operand '${str}'`);
      }
      return parseInt(hexPart, 16);
    }
    if (!/^[0-9]+$/.test(normalized)) {
      throw new Error(`Invalid numeric operand '${str}'`);
    }
    return parseInt(normalized, 10);
  };

  // Helper: parse lines and labels
  const getExecutableLines = (src: string) => {
    const rawLines = src.split('\n');
    const labelMap: { [label: string]: number } = {};
    const lines: { text: string; originalIndex: number; tokens: string[] }[] = [];

    rawLines.forEach((raw, idx) => {
      // Strip comments
      let clean = raw.split(';')[0].trim();
      if (!clean) return;

      // Check for labels (e.g., "LOOP:" or "B_IS_BIGGER:")
      if (clean.includes(':')) {
        const parts = clean.split(':');
        const label = parts[0].trim().toUpperCase();
        labelMap[label] = lines.length; // points to current executable index
        clean = parts[1] ? parts[1].trim() : '';
      }

      if (clean) {
        const parts = clean.replace(/,/g, ' ').split(/\s+/).filter(Boolean);
        lines.push({
          text: clean,
          originalIndex: idx,
          tokens: parts
        });
      }
    });

    return { lines, labelMap, rawLines };
  };

  // Reset CPU and Memory
  const handleReset = () => {
    if (runTimerRef.current) clearInterval(runTimerRef.current);
    stepCountRef.current = 0;
    setIsRunning(false);
    setIsHalted(false);
    setAssemblyError(null);
    setCurrentLineIndex(0);
    setTStates(0);
    setOutPort(0);
    setRegisters({
      A: 0,
      B: 0,
      C: 0,
      D: 0,
      E: 0,
      H: 0x20,
      L: 0x50,
      PC: 0x2000,
      SP: 0x27ff
    });
    setFlags({
      S: false,
      Z: false,
      AC: false,
      P: false,
      CY: false
    });
    setRam({
      0x2050: 0x00,
      0x2051: 0x00,
      0x2060: 0x00,
      0x2070: 0x00,
      0x2080: 0x00
    });
    setExecutionLog(['CPU Registers & RAM reset to Initial State. Ready to execute.']);
    soundFX.playClick(400);
  };

  // Single Step Execution
  const stepInstruction = (): boolean => {
    if (stepCountRef.current >= MAX_EXECUTION_STEPS) {
      const capMsg = `Execution stopped: max step limit (${MAX_EXECUTION_STEPS}) reached (possible infinite loop).`;
      setIsRunning(false);
      setIsHalted(true);
      setAssemblyError(capMsg);
      setExecutionLog((prev) => [`[ERROR] ${capMsg}`, ...prev.slice(0, 9)]);
      return false;
    }

    const { lines, labelMap } = getExecutableLines(code);

    if (currentLineIndex >= lines.length) {
      setIsHalted(true);
      setIsRunning(false);
      setExecutionLog((prev) => ['[HALT] End of program instructions reached.', ...prev.slice(0, 8)]);
      soundFX.playBoot();
      return false;
    }

    const currentInst = lines[currentLineIndex];
    const tokens = currentInst.tokens;
    const op = tokens[0].toUpperCase();

    let nextIndex = currentLineIndex + 1;
    let cyclesAdded = 4;
    let logMessage = '';
    let haltedNow = false;

    const newRegs = { ...registers };
    const newFlags = { ...flags };
    const newRam = { ...ram };

    const requireReg = (token?: string): string => {
      if (!token) throw new Error(`Missing register operand for ${op}`);
      const r = token.toUpperCase();
      if (!['A', 'B', 'C', 'D', 'E', 'H', 'L', 'M'].includes(r)) {
        throw new Error(`Invalid register '${token}' for ${op}`);
      }
      return r;
    };

    const getReg = (r: string): number => {
      r = requireReg(r);
      if (r === 'A') return newRegs.A;
      if (r === 'B') return newRegs.B;
      if (r === 'C') return newRegs.C;
      if (r === 'D') return newRegs.D;
      if (r === 'E') return newRegs.E;
      if (r === 'H') return newRegs.H;
      if (r === 'L') return newRegs.L;
      const addr = (newRegs.H << 8) | newRegs.L;
      return newRam[addr] || 0;
    };

    const setReg = (r: string, val: number) => {
      r = requireReg(r);
      val = val & 0xff;
      if (r === 'A') newRegs.A = val;
      else if (r === 'B') newRegs.B = val;
      else if (r === 'C') newRegs.C = val;
      else if (r === 'D') newRegs.D = val;
      else if (r === 'E') newRegs.E = val;
      else if (r === 'H') newRegs.H = val;
      else if (r === 'L') newRegs.L = val;
      else {
        const addr = (newRegs.H << 8) | newRegs.L;
        newRam[addr] = val;
      }
    };

    const updateArithFlags = (res: number, isSub: boolean = false) => {
      newFlags.CY = isSub ? res < 0 : res > 0xff;
      const res8 = res & 0xff;
      newFlags.Z = res8 === 0;
      newFlags.S = (res8 & 0x80) !== 0;
      newFlags.P = calcParity(res8);
      newFlags.AC = false;
    };

    const resolveJumpTarget = (token?: string): string => {
      if (!token || !token.trim()) {
        throw new Error(`Missing jump label for ${op}`);
      }
      const target = token.trim().toUpperCase();
      if (labelMap[target] === undefined) {
        throw new Error(`Undefined jump label '${target}' in ${op}`);
      }
      return target;
    };

    try {
      switch (op) {
        case 'MVI': {
          const target = requireReg(tokens[1]);
          const imm = parseVal(tokens[2]);
          setReg(target, imm);
          cyclesAdded = target === 'M' ? 10 : 7;
          logMessage = `MVI ${target}, ${imm.toString(16).toUpperCase().padStart(2, '0')}H -> ${target} = 0x${imm.toString(16).toUpperCase().padStart(2, '0')}`;
          soundFX.playClick(600);
          break;
        }

        case 'MOV': {
          const dst = requireReg(tokens[1]);
          const src = requireReg(tokens[2]);
          const val = getReg(src);
          setReg(dst, val);
          cyclesAdded = (dst === 'M' || src === 'M') ? 7 : 4;
          logMessage = `MOV ${dst}, ${src} -> ${dst} latched 0x${val.toString(16).toUpperCase().padStart(2, '0')}`;
          soundFX.playClick(700);
          break;
        }

        case 'LXI': {
          if (!tokens[1]) throw new Error('Missing register pair for LXI');
          const pair = tokens[1].toUpperCase();
          if (!['B', 'D', 'H', 'SP'].includes(pair)) {
            throw new Error(`Invalid register pair '${tokens[1]}' for LXI`);
          }
          const val16 = parseVal(tokens[2]);
          cyclesAdded = 10;
          if (pair === 'H') {
            newRegs.H = (val16 >> 8) & 0xff;
            newRegs.L = val16 & 0xff;
          } else if (pair === 'B') {
            newRegs.B = (val16 >> 8) & 0xff;
            newRegs.C = val16 & 0xff;
          } else if (pair === 'D') {
            newRegs.D = (val16 >> 8) & 0xff;
            newRegs.E = val16 & 0xff;
          } else if (pair === 'SP') {
            newRegs.SP = val16 & 0xffff;
          }
          logMessage = `LXI ${pair}, 0x${val16.toString(16).toUpperCase().padStart(4, '0')}`;
          soundFX.playClick(650);
          break;
        }

        case 'LDA': {
          const addr = parseVal(tokens[1]);
          const val = newRam[addr] || 0;
          newRegs.A = val;
          cyclesAdded = 13;
          logMessage = `LDA [0x${addr.toString(16).toUpperCase().padStart(4, '0')}] -> ACC = 0x${val.toString(16).toUpperCase().padStart(2, '0')}`;
          soundFX.playBusTransfer();
          break;
        }

        case 'STA': {
          const addr = parseVal(tokens[1]);
          newRam[addr] = newRegs.A;
          cyclesAdded = 13;
          logMessage = `STA [0x${addr.toString(16).toUpperCase().padStart(4, '0')}] <- ACC (0x${newRegs.A.toString(16).toUpperCase().padStart(2, '0')})`;
          soundFX.playBusTransfer();
          break;
        }

        case 'ADD': {
          const src = tokens[1].toUpperCase();
          const val = getReg(src);
          const raw = newRegs.A + val;
          updateArithFlags(raw, false);
          newRegs.A = raw & 0xff;
          cyclesAdded = src === 'M' ? 7 : 4;
          logMessage = `ADD ${src} -> ACC = 0x${newRegs.A.toString(16).toUpperCase().padStart(2, '0')} (CY=${newFlags.CY ? 1 : 0}, Z=${newFlags.Z ? 1 : 0})`;
          soundFX.playClockPulse();
          break;
        }

        case 'ADI': {
          const imm = parseVal(tokens[1]);
          const raw = newRegs.A + imm;
          updateArithFlags(raw, false);
          newRegs.A = raw & 0xff;
          cyclesAdded = 7;
          logMessage = `ADI 0x${imm.toString(16).toUpperCase()} -> ACC = 0x${newRegs.A.toString(16).toUpperCase().padStart(2, '0')}`;
          soundFX.playClockPulse();
          break;
        }

        case 'SUB': {
          const src = tokens[1].toUpperCase();
          const val = getReg(src);
          const raw = newRegs.A - val;
          updateArithFlags(raw, true);
          newRegs.A = (raw + 256) & 0xff;
          cyclesAdded = src === 'M' ? 7 : 4;
          logMessage = `SUB ${src} -> ACC = 0x${newRegs.A.toString(16).toUpperCase().padStart(2, '0')} (CY=${newFlags.CY ? 1 : 0}, S=${newFlags.S ? 1 : 0})`;
          soundFX.playClockPulse();
          break;
        }

        case 'INR': {
          const r = tokens[1].toUpperCase();
          const val = getReg(r);
          const res = (val + 1) & 0xff;
          setReg(r, res);
          newFlags.Z = res === 0;
          newFlags.S = (res & 0x80) !== 0;
          newFlags.P = calcParity(res);
          cyclesAdded = r === 'M' ? 10 : 4;
          logMessage = `INR ${r} -> ${r} = 0x${res.toString(16).toUpperCase().padStart(2, '0')}`;
          soundFX.playClockPulse();
          break;
        }

        case 'DCR': {
          const r = tokens[1].toUpperCase();
          const val = getReg(r);
          const res = (val - 1 + 256) & 0xff;
          setReg(r, res);
          newFlags.Z = res === 0;
          newFlags.S = (res & 0x80) !== 0;
          newFlags.P = calcParity(res);
          cyclesAdded = r === 'M' ? 10 : 4;
          logMessage = `DCR ${r} -> ${r} = 0x${res.toString(16).toUpperCase().padStart(2, '0')} (Z=${newFlags.Z ? 1 : 0})`;
          soundFX.playClockPulse();
          break;
        }

        case 'ANA': {
          const r = tokens[1].toUpperCase();
          const val = getReg(r);
          newRegs.A = (newRegs.A & val) & 0xff;
          newFlags.CY = false;
          newFlags.AC = true;
          newFlags.Z = newRegs.A === 0;
          newFlags.S = (newRegs.A & 0x80) !== 0;
          newFlags.P = calcParity(newRegs.A);
          cyclesAdded = r === 'M' ? 7 : 4;
          logMessage = `ANA ${r} -> ACC = 0x${newRegs.A.toString(16).toUpperCase().padStart(2, '0')}`;
          soundFX.playClockPulse();
          break;
        }

        case 'ORA': {
          const r = tokens[1].toUpperCase();
          const val = getReg(r);
          newRegs.A = (newRegs.A | val) & 0xff;
          newFlags.CY = false;
          newFlags.AC = false;
          newFlags.Z = newRegs.A === 0;
          newFlags.S = (newRegs.A & 0x80) !== 0;
          newFlags.P = calcParity(newRegs.A);
          cyclesAdded = r === 'M' ? 7 : 4;
          logMessage = `ORA ${r} -> ACC = 0x${newRegs.A.toString(16).toUpperCase().padStart(2, '0')}`;
          soundFX.playClockPulse();
          break;
        }

        case 'XRA': {
          const r = tokens[1].toUpperCase();
          const val = getReg(r);
          newRegs.A = (newRegs.A ^ val) & 0xff;
          newFlags.CY = false;
          newFlags.AC = false;
          newFlags.Z = newRegs.A === 0;
          newFlags.S = (newRegs.A & 0x80) !== 0;
          newFlags.P = calcParity(newRegs.A);
          cyclesAdded = r === 'M' ? 7 : 4;
          logMessage = `XRA ${r} -> ACC = 0x${newRegs.A.toString(16).toUpperCase().padStart(2, '0')}`;
          soundFX.playClockPulse();
          break;
        }

        case 'CMA': {
          newRegs.A = (~newRegs.A) & 0xff;
          cyclesAdded = 4;
          logMessage = `CMA -> 1's Complement ACC = 0x${newRegs.A.toString(16).toUpperCase().padStart(2, '0')}`;
          soundFX.playClockPulse();
          break;
        }

        case 'JMP': {
          const target = resolveJumpTarget(tokens[1]);
          nextIndex = labelMap[target];
          cyclesAdded = 10;
          logMessage = `JMP ${target} (Jump taken to instruction ${nextIndex + 1})`;
          soundFX.playClick(850);
          break;
        }

        case 'JNZ': {
          const target = resolveJumpTarget(tokens[1]);
          if (!newFlags.Z) {
            nextIndex = labelMap[target];
            cyclesAdded = 10;
            logMessage = `JNZ ${target} -> Branch TAKEN (Zero=0)`;
          } else {
            cyclesAdded = 7;
            logMessage = `JNZ ${target} -> Branch NOT TAKEN (Zero=1)`;
          }
          soundFX.playClick(850);
          break;
        }

        case 'JZ': {
          const target = resolveJumpTarget(tokens[1]);
          if (newFlags.Z) {
            nextIndex = labelMap[target];
            cyclesAdded = 10;
            logMessage = `JZ ${target} -> Branch TAKEN (Zero=1)`;
          } else {
            cyclesAdded = 7;
            logMessage = `JZ ${target} -> Branch NOT TAKEN (Zero=0)`;
          }
          soundFX.playClick(850);
          break;
        }

        case 'JC': {
          const target = resolveJumpTarget(tokens[1]);
          if (newFlags.CY) {
            nextIndex = labelMap[target];
            cyclesAdded = 10;
            logMessage = `JC ${target} -> Branch TAKEN (Carry=1)`;
          } else {
            cyclesAdded = 7;
            logMessage = `JC ${target} -> Branch NOT TAKEN (Carry=0)`;
          }
          soundFX.playClick(850);
          break;
        }

        case 'JNC': {
          const target = resolveJumpTarget(tokens[1]);
          if (!newFlags.CY) {
            nextIndex = labelMap[target];
            cyclesAdded = 10;
            logMessage = `JNC ${target} -> Branch TAKEN (Carry=0)`;
          } else {
            cyclesAdded = 7;
            logMessage = `JNC ${target} -> Branch NOT TAKEN (Carry=1)`;
          }
          soundFX.playClick(850);
          break;
        }

        case 'OUT': {
          const port = parseVal(tokens[1]);
          setOutPort(newRegs.A);
          cyclesAdded = 10;
          logMessage = `OUT Port 0x${port.toString(16).padStart(2, '0')} <- 0x${newRegs.A.toString(16).toUpperCase().padStart(2, '0')} (${newRegs.A} dec)`;
          soundFX.playBusTransfer();
          break;
        }

        case 'NOP': {
          cyclesAdded = 4;
          logMessage = 'NOP -> No Operation';
          break;
        }

        case 'HLT': {
          cyclesAdded = 5;
          haltedNow = true;
          setIsHalted(true);
          setIsRunning(false);
          logMessage = `HLT -> CPU Halted. All operations locked until reset.`;
          soundFX.playBoot();
          break;
        }

        default:
          throw new Error(`Unknown opcode '${op}'`);
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : `Error parsing instruction: ${currentInst.text}`;
      const lineNum = currentInst.originalIndex + 1;
      const fullErr = `Line ${lineNum}: ${errMsg}`;
      setIsRunning(false);
      setIsHalted(true);
      setAssemblyError(fullErr);
      setExecutionLog((prev) => [`[ERROR] ${fullErr}`, ...prev.slice(0, 9)]);
      return false;
    }

    stepCountRef.current += 1;
    setAssemblyError(null);
    newRegs.PC = 0x2000 + nextIndex * 2;
    setRegisters(newRegs);
    setFlags(newFlags);
    setRam(newRam);
    setCurrentLineIndex(nextIndex);
    setTStates((t) => t + cyclesAdded);
    setExecutionLog((prev) => [`[${tStates + cyclesAdded}T] ${logMessage}`, ...prev.slice(0, 9)]);

    return !haltedNow && nextIndex < lines.length;
  };

  // Run / Auto-step Loop
  useEffect(() => {
    if (isRunning && !isHalted) {
      runTimerRef.current = setInterval(() => {
        const canContinue = stepInstruction();
        if (!canContinue) {
          setIsRunning(false);
          if (runTimerRef.current) clearInterval(runTimerRef.current);
        }
      }, executionSpeed);
    } else {
      if (runTimerRef.current) clearInterval(runTimerRef.current);
    }
    return () => {
      if (runTimerRef.current) clearInterval(runTimerRef.current);
    };
  }, [isRunning, isHalted, currentLineIndex, executionSpeed, code]);

  // Load a preset program
  const loadPreset = (index: number) => {
    handleReset();
    setSelectedPreset(index);
    setCode(PRESET_PROGRAMS[index].code);
  };

  // Keyboard shortcut for Step (F8)
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'F8') {
        e.preventDefault();
        stepInstruction();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [currentLineIndex, code, isHalted]);

  const { lines } = getExecutableLines(code);
  const activeOriginalLine = lines[currentLineIndex]?.originalIndex ?? -1;

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#060a14] via-[#091122] to-[#050810] border border-cyan-500/25 p-4 sm:p-6 shadow-2xl space-y-6">
      {/* 1. Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <Code2 className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-base sm:text-lg text-white tracking-tight">
                8085 In-Browser Assembly Playground & Stepper
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                LIVE VIRTUAL CPU
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Write, edit, step, and analyze real Intel 8085 assembly instructions with interactive register HUD and flags.
            </p>
          </div>
        </div>

        {/* Preset Selector Dropdown */}
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 text-cyan-400" />
          <select
            value={selectedPreset}
            onChange={(e) => loadPreset(Number(e.target.value))}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono font-semibold text-cyan-300 focus:outline-none focus:border-cyan-400"
          >
            {PRESET_PROGRAMS.map((preset, idx) => (
              <option key={idx} value={idx}>
                {preset.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. Interactive Execution Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-950/70 rounded-xl border border-slate-800 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Step Button */}
          <button
            type="button"
            onClick={() => stepInstruction()}
            disabled={isHalted}
            className="px-3.5 py-1.5 rounded-lg font-bold bg-cyan-600 hover:bg-cyan-500 text-slate-950 disabled:opacity-40 disabled:hover:bg-cyan-600 transition-all shadow-[0_0_12px_rgba(6,182,212,0.3)] flex items-center gap-1.5 cursor-pointer active:scale-95"
            title="Step next instruction (or press F8)"
          >
            <StepForward className="w-4 h-4" />
            <span>STEP (F8)</span>
          </button>

          {/* Run / Pause Toggle */}
          <button
            type="button"
            onClick={() => setIsRunning(!isRunning)}
            disabled={isHalted}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 ${
              isRunning
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.3)]'
            } disabled:opacity-40`}
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4" />
                <span>PAUSE</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>RUN ALL</span>
              </>
            )}
          </button>

          {/* Reset */}
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all flex items-center gap-1.5 border border-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>RESET</span>
          </button>
        </div>

        {/* Speed Slider & T-States Counter */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Gauge className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400 text-[11px]">SPEED:</span>
            <input
              type="range"
              min="50"
              max="1000"
              step="50"
              value={1050 - executionSpeed}
              onChange={(e) => setExecutionSpeed(1050 - Number(e.target.value))}
              className="w-20 accent-cyan-400 cursor-pointer"
              title={`${executionSpeed} ms per cycle`}
            />
          </div>

          <div className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] text-cyan-400 font-bold">
            T-STATES: <span className="text-white">{tStates}</span>
          </div>

          {isHalted && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/40 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              CPU HALTED
            </span>
          )}
        </div>
      </div>

      {/* 3. Main Split View: Code Editor (Left) & Micro-Architecture HUD (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Code Editor with Active Highlight (5 Cols) */}
        <div className="lg:col-span-6 flex flex-col space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1.5 text-cyan-400 font-semibold">
              <Terminal className="w-3.5 h-3.5" />
              8085 ASSEMBLY SOURCE CODE
            </span>
            <span>Line {activeOriginalLine + 1} of {code.split('\n').length}</span>
          </div>

          {/* Interactive Code Editor Box */}
          <div className="relative rounded-xl border border-cyan-500/30 bg-[#040711] overflow-hidden shadow-inner font-mono text-xs flex">
            {/* Line Numbers & Step Indicator Gutter */}
            <div className="w-12 bg-slate-950/80 border-r border-slate-800/80 py-3 select-none flex flex-col text-slate-600 text-right pr-2 space-y-[2px]">
              {code.split('\n').map((_, i) => (
                <div key={i} className="flex items-center justify-end gap-1 h-5">
                  {i === activeOriginalLine && (
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#22d3ee] animate-ping" />
                  )}
                  <span className={`${i === activeOriginalLine ? 'text-cyan-400 font-bold' : ''}`}>
                    {i + 1}
                  </span>
                </div>
              ))}
            </div>

            {/* Editable Textarea with Active Line Highlighting Layer */}
            <div className="relative flex-1">
              <textarea
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (assemblyError) setAssemblyError(null);
                }}
                rows={16}
                spellCheck={false}
                className="w-full h-full bg-transparent text-slate-200 p-3 leading-5 resize-none focus:outline-none focus:ring-0 font-mono text-xs"
                placeholder="Enter 8085 assembly instructions..."
              />
            </div>
          </div>

          {assemblyError && (
            <div role="alert" className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 font-mono text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{assemblyError}</span>
            </div>
          )}

          {/* Execution Log Readout Console */}
          <div className="p-3 bg-slate-950/90 rounded-xl border border-slate-800 font-mono text-[11px] space-y-1">
            <div className="flex items-center justify-between text-slate-400 pb-1 border-b border-slate-800">
              <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                EXECUTION STEP TRACE LOG
              </span>
              <span className="text-slate-500">M-CYCLE MONITOR</span>
            </div>
            <div className="max-h-24 overflow-y-auto space-y-0.5 scrollbar-thin">
              {executionLog.map((log, idx) => (
                <div
                  key={idx}
                  className={`truncate ${idx === 0 ? 'text-cyan-300 font-semibold' : 'text-slate-500'}`}
                >
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Registers Bank, Flags, Virtual LED Port, RAM (6 Cols) */}
        <div className="lg:col-span-6 space-y-4 font-mono">
          {/* A. Register Bank HUD */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-500/25 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800">
              <span className="flex items-center gap-1.5 text-cyan-400 font-bold">
                <Cpu className="w-4 h-4" />
                INTERNAL REGISTER BANK (HEX & BINARY)
              </span>
              <span className="text-[10px] text-slate-500">8085 ARCHITECTURE</span>
            </div>

            {/* Accumulator Featured Card */}
            <div className="p-3 rounded-lg bg-cyan-950/30 border border-cyan-500/40 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">
                  ACCUMULATOR (REG A)
                </span>
                <span className="text-2xl font-extrabold text-cyan-300 tracking-wider">
                  0x{registers.A.toString(16).toUpperCase().padStart(2, '0')}
                </span>
                <span className="text-xs text-slate-400 ml-2">({registers.A} decimal)</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block">BINARY (8-BIT)</span>
                <span className="text-xs font-bold text-cyan-400 tracking-widest">
                  {registers.A.toString(2).padStart(8, '0')}
                </span>
              </div>
            </div>

            {/* General Purpose Register Pairs: BC, DE, HL */}
            <div className="grid grid-cols-3 gap-2 text-xs">
              {/* Pair BC */}
              <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1">
                <div className="text-[10px] text-slate-400 font-bold">PAIR B-C</div>
                <div className="flex justify-between">
                  <span className="text-slate-400">B: <strong className="text-indigo-300">0x{registers.B.toString(16).toUpperCase().padStart(2, '0')}</strong></span>
                  <span className="text-slate-400">C: <strong className="text-indigo-300">0x{registers.C.toString(16).toUpperCase().padStart(2, '0')}</strong></span>
                </div>
              </div>

              {/* Pair DE */}
              <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1">
                <div className="text-[10px] text-slate-400 font-bold">PAIR D-E</div>
                <div className="flex justify-between">
                  <span className="text-slate-400">D: <strong className="text-indigo-300">0x{registers.D.toString(16).toUpperCase().padStart(2, '0')}</strong></span>
                  <span className="text-slate-400">E: <strong className="text-indigo-300">0x{registers.E.toString(16).toUpperCase().padStart(2, '0')}</strong></span>
                </div>
              </div>

              {/* Pair HL (Memory Pointer) */}
              <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1">
                <div className="text-[10px] text-slate-400 font-bold">PAIR H-L [PTR]</div>
                <div className="flex justify-between">
                  <span className="text-slate-400">H: <strong className="text-emerald-300">0x{registers.H.toString(16).toUpperCase().padStart(2, '0')}</strong></span>
                  <span className="text-slate-400">L: <strong className="text-emerald-300">0x{registers.L.toString(16).toUpperCase().padStart(2, '0')}</strong></span>
                </div>
              </div>
            </div>

            {/* Special 16-Bit Registers: PC and SP */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 rounded-lg bg-slate-900/70 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">PC (Program Counter):</span>
                <span className="font-bold text-sky-400">0x{registers.PC.toString(16).toUpperCase().padStart(4, '0')}</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/70 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">SP (Stack Pointer):</span>
                <span className="font-bold text-slate-300">0x{registers.SP.toString(16).toUpperCase().padStart(4, '0')}</span>
              </div>
            </div>
          </div>

          {/* B. Status Flags Register (FL) */}
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="text-cyan-400 font-bold">STATUS FLAGS REGISTER (FL)</span>
              <span className="text-[10px] text-slate-500">ALU STATUS BITS</span>
            </div>

            <div className="grid grid-cols-5 gap-2 text-center text-xs">
              {[
                { name: 'S', label: 'Sign', val: flags.S },
                { name: 'Z', label: 'Zero', val: flags.Z },
                { name: 'AC', label: 'Aux Carry', val: flags.AC },
                { name: 'P', label: 'Parity', val: flags.P },
                { name: 'CY', label: 'Carry', val: flags.CY }
              ].map((flag) => (
                <div
                  key={flag.name}
                  className={`p-2 rounded-lg border transition-all ${
                    flag.val
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                      : 'bg-slate-900/60 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="font-extrabold text-sm">{flag.name}</div>
                  <div className="text-[10px]">{flag.label}</div>
                  <div className="text-xs font-bold mt-0.5">{flag.val ? '1' : '0'}</div>
                </div>
              ))}
            </div>
          </div>

          {/* C. Virtual 7-Segment Output Port 01H & RAM Table */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* 7-Segment Output */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col items-center justify-center text-center space-y-1">
              <span className="text-[10px] text-slate-400 font-bold">
                VIRTUAL PORT 01H (7-SEGMENT DISPLAY)
              </span>
              <div className="text-3xl font-extrabold font-mono text-emerald-400 drop-shadow-[0_0_12px_rgba(16,185,129,0.8)] py-1 tracking-widest">
                {outPort.toString(16).toUpperCase().padStart(2, '0')}
              </div>
              <span className="text-[11px] text-slate-500 font-mono">
                Dec: {outPort} &bull; Bin: {outPort.toString(2).padStart(8, '0')}
              </span>
            </div>

            {/* RAM Inspector Preview */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-cyan-400 font-bold flex items-center gap-1">
                  <Database className="w-3 h-3" />
                  RAM DATA TABLE
                </span>
                <span className="text-[10px] text-slate-500">2050H - 2080H</span>
              </div>

              <div className="space-y-1 text-[11px]">
                {Object.entries(ram).map(([addrStr, val]) => {
                  const addrHex = '0x' + Number(addrStr).toString(16).toUpperCase();
                  const valHex = '0x' + val.toString(16).toUpperCase().padStart(2, '0');
                  const isCurrentHL = ((registers.H << 8) | registers.L) === Number(addrStr);
                  return (
                    <div
                      key={addrStr}
                      className={`flex justify-between px-2 py-0.5 rounded ${
                        isCurrentHL ? 'bg-cyan-500/15 border border-cyan-500/30 text-cyan-300' : 'bg-slate-900/60 text-slate-400'
                      }`}
                    >
                      <span>{addrHex}:</span>
                      <span className="font-bold text-slate-200">{valHex} ({val})</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
