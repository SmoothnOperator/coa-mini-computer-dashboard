import React, { useState, useEffect } from 'react';
import { soundFX } from '../utils/audioFX';
import {
  Cpu,
  Play,
  RotateCcw,
  Activity,
  ArrowRight,
  Clock,
  Layers,
  CheckCircle2,
  Info,
  AlertTriangle,
  ChevronRight
} from 'lucide-react';

// -----------------------------------------------------------------------------
// TYPES & INTERFACES
// -----------------------------------------------------------------------------
interface InstructionMeta {
  mnemonic: string;
  category: 'Data Transfer' | 'Arithmetic' | 'Logical' | 'Branching' | 'Machine Control';
  opcode: string;
  bytes: number;
  cycles: string;
  tStates: number;
  flags: string;
  addressingMode: 'Immediate' | 'Register' | 'Direct' | 'Register Indirect' | 'Implicit';
  rtl: string;
  description: string;
  flow: string[];
}

interface ProgramStep {
  stepIndex: number;
  pc: string;
  instruction: string;
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  h: number;
  l: number;
  sp: string;
  cy: number;
  z: number;
  s: number;
  p: number;
  ac: number;
  log: string;
}

// -----------------------------------------------------------------------------
// MASTER INSTRUCTION REPOSITORY
// -----------------------------------------------------------------------------
const INSTRUCTION_DATABASE: InstructionMeta[] = [
  {
    mnemonic: 'MVI A, 15H',
    category: 'Data Transfer',
    opcode: '3E 15',
    bytes: 2,
    cycles: 'Opcode Fetch (4T) + Memory Read (3T)',
    tStates: 7,
    flags: 'None affected',
    addressingMode: 'Immediate',
    rtl: 'A \u2190 15H',
    description: 'Loads the immediate 8-bit literal byte 15H directly into the Accumulator.',
    flow: [
      'T1-T4 (Fetch): PC (2000H) \u2192 Address Bus, Opcode 3EH latched into IR, PC \u2190 2001H',
      'T5-T7 (Read): PC (2001H) \u2192 Address Bus, Byte 15H read from Memory \u2192 ACC, PC \u2190 2002H'
    ]
  },
  {
    mnemonic: 'MVI B, 23H',
    category: 'Data Transfer',
    opcode: '06 23',
    bytes: 2,
    cycles: 'Opcode Fetch (4T) + Memory Read (3T)',
    tStates: 7,
    flags: 'None affected',
    addressingMode: 'Immediate',
    rtl: 'B \u2190 23H',
    description: 'Loads the immediate 8-bit operand byte 23H into Register B.',
    flow: [
      'T1-T4 (Fetch): PC (2002H) \u2192 Address Bus, Opcode 06H latched into IR, PC \u2190 2003H',
      'T5-T7 (Read): PC (2003H) \u2192 Address Bus, Byte 23H read from Memory \u2192 Reg B, PC \u2190 2004H'
    ]
  },
  {
    mnemonic: 'MOV B, A',
    category: 'Data Transfer',
    opcode: '47',
    bytes: 1,
    cycles: 'Opcode Fetch (4T)',
    tStates: 4,
    flags: 'None affected',
    addressingMode: 'Register',
    rtl: 'B \u2190 A',
    description: 'Copies contents of Accumulator into Register B without altering source or status flags.',
    flow: [
      'T1-T3: Fetch opcode 47H into IR, increment PC',
      'T4: Internal decode: Data bus switches ACC \u2192 Reg B latch strobe'
    ]
  },
  {
    mnemonic: 'ADD B',
    category: 'Arithmetic',
    opcode: '80',
    bytes: 1,
    cycles: 'Opcode Fetch (4T)',
    tStates: 4,
    flags: 'Z, S, P, CY, AC (All modified)',
    addressingMode: 'Register',
    rtl: 'A \u2190 A + B',
    description: 'Adds Register B to Accumulator. Sets Parity P=1 if result has an even number of 1s.',
    flow: [
      'T1-T3: Fetch opcode 80H into IR, PC increments',
      'T4: ALU adds Accumulator (15H) + Reg B (23H) = 38H \u2192 ACC. Status flags evaluated (P=1 for even parity)'
    ]
  },
  {
    mnemonic: 'ORA B',
    category: 'Logical',
    opcode: 'B0',
    bytes: 1,
    cycles: 'Opcode Fetch (4T)',
    tStates: 4,
    flags: 'Z, S, P (CY=0, AC=0 cleared)',
    addressingMode: 'Register',
    rtl: 'A \u2190 A | B',
    description: 'Performs bitwise inclusive OR between Accumulator and Register B; forces Carry CY=0 and Aux Carry AC=0.',
    flow: [
      'T1-T3: Fetch opcode B0H into IR, PC increments',
      'T4: ALU performs bitwise OR (38H | 23H = 3BH) \u2192 ACC. Flags updated: P=0 (odd 1s), CY=0, AC=0'
    ]
  },
  {
    mnemonic: 'JNZ 2050H',
    category: 'Branching',
    opcode: 'C2 50 20',
    bytes: 3,
    cycles: 'Fetch (4T) + Read Low (3T) + Read High (3T)',
    tStates: 10,
    flags: 'None affected',
    addressingMode: 'Immediate',
    rtl: 'If Z == 0 then PC \u2190 2050H',
    description: 'Conditional jump: tests Zero flag. If Z=0, loads address 2050H into PC (10T); if Z=1, continues (7T).',
    flow: [
      'T1-T4 (Fetch): Opcode C2H into IR',
      'T5-T7 (Read Low): Read address byte 50H into internal register Z',
      'T8-T10 (Read High): Read address byte 20H into internal register W, WZ (2050H) \u2192 PC'
    ]
  },
  {
    mnemonic: 'STA 2050H',
    category: 'Data Transfer',
    opcode: '32 50 20',
    bytes: 3,
    cycles: 'Fetch (4T) + Read (3T) + Read (3T) + Write (3T)',
    tStates: 13,
    flags: 'None affected',
    addressingMode: 'Direct',
    rtl: '[2050H] \u2190 A',
    description: 'Stores Accumulator byte directly into memory address 2050H across 4 distinct machine cycles.',
    flow: [
      'M1 (4T): Fetch opcode 32H',
      'M2 (3T): Read low-order address byte (50H)',
      'M3 (3T): Read high-order address byte (20H)',
      'M4 (3T): Memory Write cycle - Address bus = 2050H, WR# asserts, ACC byte written to memory'
    ]
  },
  {
    mnemonic: 'LDA 2050H',
    category: 'Data Transfer',
    opcode: '3A 50 20',
    bytes: 3,
    cycles: 'Fetch (4T) + Read (3T) + Read (3T) + Memory Read (3T)',
    tStates: 13,
    flags: 'None affected',
    addressingMode: 'Direct',
    rtl: 'A \u2190 [2050H]',
    description: 'Loads Accumulator with 8-bit byte stored at memory address 2050H.',
    flow: [
      'M1 (4T): Fetch opcode 3AH',
      'M2 (3T): Read low-order address byte (50H)',
      'M3 (3T): Read high-order address byte (20H)',
      'M4 (3T): Memory Read cycle - Address bus = 2050H, RD# asserts, data byte \u2192 ACC'
    ]
  },
  {
    mnemonic: 'INR A',
    category: 'Arithmetic',
    opcode: '3C',
    bytes: 1,
    cycles: 'Opcode Fetch (4T)',
    tStates: 4,
    flags: 'Z, S, P, AC (CY UNCHANGED!)',
    addressingMode: 'Register',
    rtl: 'A \u2190 A + 1',
    description: 'Increments Accumulator by 1. Note: Unlike ADD, INR leaves the Carry Flag (CY) completely unaffected.',
    flow: [
      'T1-T3: Fetch opcode 3CH into IR',
      'T4: ALU increments ACC: A \u2190 A + 1, updates Z, S, P, AC without modifying CY'
    ]
  },
  {
    mnemonic: 'HLT',
    category: 'Machine Control',
    opcode: '76',
    bytes: 1,
    cycles: 'Opcode Fetch (5T)',
    tStates: 5,
    flags: 'None affected',
    addressingMode: 'Implicit',
    rtl: 'CPU Halt',
    description: 'Terminates program execution. CPU places Address and Data buses in High-Z state until RESET or Interrupt.',
    flow: [
      'T1-T4: Fetch opcode 76H into IR',
      'T5: Control unit asserts internal Halt flip-flop; buses float to High-Z'
    ]
  }
];

// -----------------------------------------------------------------------------
// REPORT TRACE PROGRAM STEPS (2000H - 2006H)
// -----------------------------------------------------------------------------
const REPORT_PROGRAM_TRACE: ProgramStep[] = [
  {
    stepIndex: 0,
    pc: '2000H',
    instruction: 'INITIAL RESET STATE',
    a: 0x00,
    b: 0x00,
    c: 0x00,
    d: 0x00,
    e: 0x00,
    h: 0x00,
    l: 0x00,
    sp: '27FFH',
    cy: 0,
    z: 0,
    s: 0,
    p: 0,
    ac: 0,
    log: 'Processor in clean power-on reset state. PC initialized to memory address 2000H.'
  },
  {
    stepIndex: 1,
    pc: '2002H',
    instruction: '2000H: MVI A, 15H',
    a: 0x15,
    b: 0x00,
    c: 0x00,
    d: 0x00,
    e: 0x00,
    h: 0x00,
    l: 0x00,
    sp: '27FFH',
    cy: 0,
    z: 0,
    s: 0,
    p: 0,
    ac: 0,
    log: 'Executed MVI A, 15H (2 Bytes, 7T). Immediate operand 15H loaded into Accumulator. Flags unchanged.'
  },
  {
    stepIndex: 2,
    pc: '2004H',
    instruction: '2002H: MVI B, 23H',
    a: 0x15,
    b: 0x23,
    c: 0x00,
    d: 0x00,
    e: 0x00,
    h: 0x00,
    l: 0x00,
    sp: '27FFH',
    cy: 0,
    z: 0,
    s: 0,
    p: 0,
    ac: 0,
    log: 'Executed MVI B, 23H (2 Bytes, 7T). Immediate operand 23H loaded into Register B. Flags unchanged.'
  },
  {
    stepIndex: 3,
    pc: '2005H',
    instruction: '2004H: ADD B',
    a: 0x38,
    b: 0x23,
    c: 0x00,
    d: 0x00,
    e: 0x00,
    h: 0x00,
    l: 0x00,
    sp: '27FFH',
    cy: 0,
    z: 0,
    s: 0,
    p: 1,
    ac: 0,
    log: 'Executed ADD B (1 Byte, 4T). ACC = 15H + 23H = 38H (00111000b). Result has two 1s -> EVEN PARITY (P=1)!'
  },
  {
    stepIndex: 4,
    pc: '2006H',
    instruction: '2005H: ORA B',
    a: 0x3b,
    b: 0x23,
    c: 0x00,
    d: 0x00,
    e: 0x00,
    h: 0x00,
    l: 0x00,
    sp: '27FFH',
    cy: 0,
    z: 0,
    s: 0,
    p: 0,
    ac: 0,
    log: 'Executed ORA B (1 Byte, 4T). ACC = 38H | 23H = 3BH (00111011b). Result has five 1s -> ODD PARITY (P=0). CY & AC forced to 0.'
  },
  {
    stepIndex: 5,
    pc: '2007H',
    instruction: '2006H: HLT',
    a: 0x3b,
    b: 0x23,
    c: 0x00,
    d: 0x00,
    e: 0x00,
    h: 0x00,
    l: 0x00,
    sp: '27FFH',
    cy: 0,
    z: 0,
    s: 0,
    p: 0,
    ac: 0,
    log: 'Executed HLT (1 Byte, 5T). CPU bus cycles stopped. Address and Data buses released to high impedance (High-Z).'
  }
];

// -----------------------------------------------------------------------------
// 8085 40-PIN SPECIFICATION
// -----------------------------------------------------------------------------
interface PinDef {
  pin: number;
  name: string;
  type: 'Power' | 'Address' | 'Address/Data' | 'Control' | 'Status' | 'Interrupt' | 'Serial' | 'Clock';
  direction: 'In' | 'Out' | 'In/Out' | 'Power';
  desc: string;
}

const PIN_DEFINITIONS: PinDef[] = [
  { pin: 1, name: 'X1', type: 'Clock', direction: 'In', desc: 'Crystal oscillator input 1. Operates at 6.14 MHz for 3.07 MHz CPU clock.' },
  { pin: 2, name: 'X2', type: 'Clock', direction: 'In', desc: 'Crystal oscillator input 2.' },
  { pin: 3, name: 'RESET OUT', type: 'Control', direction: 'Out', desc: 'Active-high pulse indicating CPU is being reset; syncs system peripherals.' },
  { pin: 4, name: 'SOD', type: 'Serial', direction: 'Out', desc: 'Serial Output Data line; controlled via SIM instruction.' },
  { pin: 5, name: 'SID', type: 'Serial', direction: 'In', desc: 'Serial Input Data line; read via RIM instruction.' },
  { pin: 6, name: 'TRAP', type: 'Interrupt', direction: 'In', desc: 'Highest priority non-maskable, edge-and-level sensitive interrupt (Vectored to 0024H).' },
  { pin: 7, name: 'RST 7.5', type: 'Interrupt', direction: 'In', desc: 'Maskable, rising-edge sensitive vectored interrupt (Vectored to 003CH).' },
  { pin: 8, name: 'RST 6.5', type: 'Interrupt', direction: 'In', desc: 'Maskable, level-sensitive vectored interrupt (Vectored to 0034H).' },
  { pin: 9, name: 'RST 5.5', type: 'Interrupt', direction: 'In', desc: 'Maskable, level-sensitive vectored interrupt (Vectored to 002CH).' },
  { pin: 10, name: 'INTR', type: 'Interrupt', direction: 'In', desc: 'General purpose maskable interrupt request line.' },
  { pin: 11, name: 'INTA#', type: 'Interrupt', direction: 'Out', desc: 'Interrupt Acknowledge (active low); requests vector opcode from peripheral.' },
  { pin: 12, name: 'AD0', type: 'Address/Data', direction: 'In/Out', desc: 'Multiplexed Lower Address bit 0 (T1) and Data bit 0 (T2-T3).' },
  { pin: 13, name: 'AD1', type: 'Address/Data', direction: 'In/Out', desc: 'Multiplexed Lower Address bit 1 (T1) and Data bit 1 (T2-T3).' },
  { pin: 14, name: 'AD2', type: 'Address/Data', direction: 'In/Out', desc: 'Multiplexed Lower Address bit 2 (T1) and Data bit 2 (T2-T3).' },
  { pin: 15, name: 'AD3', type: 'Address/Data', direction: 'In/Out', desc: 'Multiplexed Lower Address bit 3 (T1) and Data bit 3 (T2-T3).' },
  { pin: 16, name: 'AD4', type: 'Address/Data', direction: 'In/Out', desc: 'Multiplexed Lower Address bit 4 (T1) and Data bit 4 (T2-T3).' },
  { pin: 17, name: 'AD5', type: 'Address/Data', direction: 'In/Out', desc: 'Multiplexed Lower Address bit 5 (T1) and Data bit 5 (T2-T3).' },
  { pin: 18, name: 'AD6', type: 'Address/Data', direction: 'In/Out', desc: 'Multiplexed Lower Address bit 6 (T1) and Data bit 6 (T2-T3).' },
  { pin: 19, name: 'AD7', type: 'Address/Data', direction: 'In/Out', desc: 'Multiplexed Lower Address bit 7 (T1) and Data bit 7 (T2-T3).' },
  { pin: 20, name: 'VSS', type: 'Power', direction: 'Power', desc: 'Ground Reference (0V).' },
  { pin: 21, name: 'A8', type: 'Address', direction: 'Out', desc: 'Higher order Address Bus line bit 8 (stable throughout machine cycle).' },
  { pin: 22, name: 'A9', type: 'Address', direction: 'Out', desc: 'Higher order Address Bus line bit 9.' },
  { pin: 23, name: 'A10', type: 'Address', direction: 'Out', desc: 'Higher order Address Bus line bit 10.' },
  { pin: 24, name: 'A11', type: 'Address', direction: 'Out', desc: 'Higher order Address Bus line bit 11.' },
  { pin: 25, name: 'A12', type: 'Address', direction: 'Out', desc: 'Higher order Address Bus line bit 12.' },
  { pin: 26, name: 'A13', type: 'Address', direction: 'Out', desc: 'Higher order Address Bus line bit 13.' },
  { pin: 27, name: 'A14', type: 'Address', direction: 'Out', desc: 'Higher order Address Bus line bit 14.' },
  { pin: 28, name: 'A15', type: 'Address', direction: 'Out', desc: 'Higher order Address Bus line bit 15 (MSB of memory address).' },
  { pin: 29, name: 'S0', type: 'Status', direction: 'Out', desc: 'Status bit 0. With S1 and IO/M#, identifies machine cycle type (1,1 = Opcode Fetch).' },
  { pin: 30, name: 'ALE', type: 'Control', direction: 'Out', desc: 'Address Latch Enable (active high pulse in T1). Demultiplexes AD0-AD7 via 74LS373.' },
  { pin: 31, name: 'WR#', type: 'Control', direction: 'Out', desc: 'Write Control strobe (active low). Validates data placement on data bus.' },
  { pin: 32, name: 'RD#', type: 'Control', direction: 'Out', desc: 'Read Control strobe (active low). Enables memory/IO device to drive data bus.' },
  { pin: 33, name: 'S1', type: 'Status', direction: 'Out', desc: 'Status bit 1. High during Opcode Fetch and Memory Read cycles.' },
  { pin: 34, name: 'IO/M#', type: 'Status', direction: 'Out', desc: 'IO/Memory selector. LOW for memory operations, HIGH for IO operations.' },
  { pin: 35, name: 'READY', type: 'Control', direction: 'In', desc: 'Synchronizes CPU with slow peripherals; low level inserts Wait States (Tw).' },
  { pin: 36, name: 'RESET IN#', type: 'Control', direction: 'In', desc: 'Active-low hardware reset; clears PC, IR, and reset flip-flop.' },
  { pin: 37, name: 'CLK OUT', type: 'Clock', direction: 'Out', desc: 'System Clock Output (3.07 MHz, 50% duty cycle); clocks system controllers.' },
  { pin: 38, name: 'HLDA', type: 'Control', direction: 'Out', desc: 'Hold Acknowledge; indicates CPU has released buses for DMA transfer.' },
  { pin: 39, name: 'HOLD', type: 'Control', direction: 'In', desc: 'DMA controller bus request input; forces CPU to surrender bus control.' },
  { pin: 40, name: 'VCC', type: 'Power', direction: 'Power', desc: 'Main Positive Power Supply (+5V DC).' }
];

export const Microprocessor8085Workbench: React.FC = () => {
  // Master Workbench tabs: 'timing' | 'demux' | 'trace' | 'instructions' | 'pinout'
  const [subTab, setSubTab] = useState<'timing' | 'demux' | 'trace' | 'instructions' | 'pinout'>('timing');

  // --------------------------------------------------------------------------
  // MODULE 1: MACHINE CYCLE TIMING WAVEFORM STATE
  // --------------------------------------------------------------------------
  const [activeCycleType, setActiveCycleType] = useState<'FETCH' | 'MEM_RD' | 'MEM_WR' | 'IO_RD' | 'IO_WR'>('FETCH');
  const [currentTState, setCurrentTState] = useState<number>(1); // 1, 2, 3, 4
  const [isAutoClock, setIsAutoClock] = useState<boolean>(false);

  const maxTStates = activeCycleType === 'FETCH' ? 4 : 3;

  // Auto clock progression effect
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (isAutoClock) {
      timer = setInterval(() => {
        setCurrentTState((prev) => (prev >= maxTStates ? 1 : prev + 1));
      }, 900);
    }
    return () => clearInterval(timer);
  }, [isAutoClock, maxTStates]);

  // Timing diagram signal evaluations based on current T-State and Cycle
  const isALE = currentTState === 1;
  const isIOM = activeCycleType === 'IO_RD' || activeCycleType === 'IO_WR' ? 1 : 0;
  const isS1 = activeCycleType === 'FETCH' || activeCycleType === 'MEM_RD' || activeCycleType === 'IO_RD' ? 1 : 0;
  const isS0 = activeCycleType === 'FETCH' || activeCycleType === 'MEM_WR' || activeCycleType === 'IO_WR' ? 1 : 0;
  const isRD = (activeCycleType === 'FETCH' || activeCycleType === 'MEM_RD' || activeCycleType === 'IO_RD') && (currentTState === 2 || currentTState === 3) ? 0 : 1; // active low
  const isWR = (activeCycleType === 'MEM_WR' || activeCycleType === 'IO_WR') && (currentTState === 2 || currentTState === 3) ? 0 : 1; // active low

  const hiAddrStr = activeCycleType === 'FETCH' ? '20H (PC High)' : '20H (Addr High)';
  const adBusStr = currentTState === 1
    ? '00H (Lower Address A7-A0)'
    : currentTState === 2 || currentTState === 3
    ? activeCycleType === 'FETCH'
      ? '80H (Opcode Data from Memory)'
      : activeCycleType === 'MEM_RD'
      ? '15H (Operand Data Read)'
      : activeCycleType === 'MEM_WR'
      ? '38H (Accumulator Data Write)'
      : 'Data Byte'
    : 'Internal Decode (No Bus Transfer)';

  // --------------------------------------------------------------------------
  // MODULE 2: 74LS373 ADDRESS / DATA DEMUX CIRCUIT STATE
  // --------------------------------------------------------------------------
  const [demuxTState, setDemuxTState] = useState<'T1' | 'T2' | 'T3'>('T1');
  const [simulateMissingALE, setSimulateMissingALE] = useState<boolean>(false);

  // Address inputs applied to AD0-AD7
  const demuxLowerAddr = '50H (01010000b)';
  const demuxDataByte = '3EH (Opcode Byte)';

  // 74LS373 latch state
  const isDemuxALEActive = demuxTState === 'T1' && !simulateMissingALE;
  const adLinesValue = demuxTState === 'T1' ? demuxLowerAddr : demuxDataByte;
  const latchedAddressA7A0 = simulateMissingALE
    ? 'CORRUPTED / FLOATING (No Strobe!)'
    : demuxTState === 'T1'
    ? demuxLowerAddr + ' [Latching In Progress]'
    : demuxLowerAddr + ' [FROZEN & VALID]';

  // --------------------------------------------------------------------------
  // MODULE 3: CYCLE-BY-CYCLE PROGRAM TRACE STATE
  // --------------------------------------------------------------------------
  const [traceStepIdx, setTraceStepIdx] = useState<number>(0);
  const [isAutoPlayTrace, setIsAutoPlayTrace] = useState<boolean>(false);

  useEffect(() => {
    let t: ReturnType<typeof setInterval>;
    if (isAutoPlayTrace) {
      t = setInterval(() => {
        setTraceStepIdx((prev) => {
          if (prev >= REPORT_PROGRAM_TRACE.length - 1) {
            setIsAutoPlayTrace(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1400);
    }
    return () => clearInterval(t);
  }, [isAutoPlayTrace]);

  const activeTraceStep = REPORT_PROGRAM_TRACE[traceStepIdx];

  // --------------------------------------------------------------------------
  // MODULE 4: INSTRUCTION SET EXPLORER STATE
  // --------------------------------------------------------------------------
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [selectedInstruction, setSelectedInstruction] = useState<InstructionMeta>(INSTRUCTION_DATABASE[3]); // Default ADD B

  const filteredInstructions = categoryFilter === 'All'
    ? INSTRUCTION_DATABASE
    : INSTRUCTION_DATABASE.filter((i) => i.category === categoryFilter);

  // --------------------------------------------------------------------------
  // MODULE 5: 40-PIN DIP PINOUT STATE
  // --------------------------------------------------------------------------
  const [selectedPin, setSelectedPin] = useState<PinDef>(PIN_DEFINITIONS[29]); // Default ALE (pin 30)
  const [pinTypeFilter, setPinTypeFilter] = useState<string>('All');

  const filteredPins = pinTypeFilter === 'All'
    ? PIN_DEFINITIONS
    : PIN_DEFINITIONS.filter((p) => p.type === pinTypeFilter);

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#070b14] via-[#091122] to-[#080d1a] border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Workbench Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <h2 className="font-bold text-base sm:text-lg text-slate-100">
              Task 11: Intel 8085 Microprocessor Instruction Architecture &amp; Machine Cycle Tracing
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              COA CASE STUDY
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Comprehensive hardware emulation: T-State oscilloscope waveforms, IC 74LS373 de-multiplexing, cycle-by-cycle program tracer, 40-pin DIP architecture, and instruction set matrix.
          </p>
        </div>

        {/* Subtab Navigator */}
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1.5 rounded-xl font-mono text-xs flex-wrap">
          {[
            { id: 'timing', label: '1. Machine Cycle Waveforms' },
            { id: 'demux', label: '2. 74LS373 Demux Circuit' },
            { id: 'trace', label: '3. Program Trace Simulator' },
            { id: 'instructions', label: '4. Instruction Explorer' },
            { id: 'pinout', label: '5. 40-Pin DIP Layout' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundFX.playClick(600);
                setSubTab(tab.id as typeof subTab);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                subTab === tab.id
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────────────
          SUB-TAB 1: MACHINE CYCLE & T-STATE TIMING WAVEFORM ENGINE
      ─────────────────────────────────────────────────────────────────── */}
      {subTab === 'timing' && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-slate-400 mr-1">Machine Cycle:</span>
              {[
                { id: 'FETCH', label: 'Opcode Fetch (4T)' },
                { id: 'MEM_RD', label: 'Memory Read (3T)' },
                { id: 'MEM_WR', label: 'Memory Write (3T)' },
                { id: 'IO_RD', label: 'I/O Read (3T)' },
                { id: 'IO_WR', label: 'I/O Write (3T)' }
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    soundFX.playClick(700);
                    setActiveCycleType(c.id as typeof activeCycleType);
                    setCurrentTState(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold border transition-all ${
                    activeCycleType === c.id
                      ? 'bg-cyan-500 text-white border-cyan-400 shadow-md shadow-cyan-500/25'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick(800);
                  setIsAutoClock(!isAutoClock);
                }}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold flex items-center gap-1.5 border transition-all ${
                  isAutoClock
                    ? 'bg-amber-500 text-black border-amber-400 shadow-md shadow-amber-500/30'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{isAutoClock ? 'Pause Clock' : 'Auto Clock (1 Hz)'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFX.playClick(900);
                  setCurrentTState((prev) => (prev >= maxTStates ? 1 : prev + 1));
                }}
                className="px-3 py-1.5 rounded-lg font-mono text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-500/25 flex items-center gap-1.5"
              >
                <span>Step Next T-State</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Oscilloscope Waveform Display */}
          <div className="p-6 rounded-2xl bg-black/90 border border-cyan-500/30 font-mono space-y-5 shadow-2xl relative overflow-hidden animate-glow-border">
            {/* Header info */}
            <div className="flex flex-wrap items-center justify-between text-xs pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
                <span className="font-bold text-slate-200">
                  Logic Analyzer Waveform: <strong className="text-cyan-400">{activeCycleType} CYCLE</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Current Phase:</span>
                <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-extrabold border border-cyan-500/40">
                  STATE T{currentTState} of T{maxTStates}
                </span>
              </div>
            </div>

            {/* Timing Waveforms Grid */}
            <div className="space-y-4 pt-2">
              {/* T-State Markers Header */}
              <div className="grid grid-cols-12 text-[11px] font-bold text-slate-400 border-b border-slate-800 pb-1">
                <div className="col-span-3 text-slate-500">SIGNAL PIN</div>
                <div className="col-span-9 grid grid-cols-4 gap-2 text-center">
                  <div className={`py-1 rounded ${currentTState === 1 ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : ''}`}>T1 (Address / ALE)</div>
                  <div className={`py-1 rounded ${currentTState === 2 ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : ''}`}>T2 (Data Float / Strobe)</div>
                  <div className={`py-1 rounded ${currentTState === 3 ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : ''}`}>T3 (Data Latch)</div>
                  {maxTStates === 4 && (
                    <div className={`py-1 rounded ${currentTState === 4 ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : ''}`}>T4 (Opcode Decode)</div>
                  )}
                  {maxTStates === 3 && (
                    <div className="text-slate-600 italic py-1">N/A (3T Cycle)</div>
                  )}
                </div>
              </div>

              {/* CLK Signal */}
              <div className="grid grid-cols-12 items-center text-xs">
                <div className="col-span-3 font-bold text-cyan-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  <span>CLK (Pin 37)</span>
                </div>
                <div className="col-span-9 grid grid-cols-4 gap-2 h-8 items-center">
                  {[1, 2, 3, 4].slice(0, maxTStates).map((t) => (
                    <div
                      key={t}
                      className={`h-full border border-slate-800 rounded flex items-center justify-center font-extrabold transition-all ${
                        currentTState === t ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)]' : 'bg-slate-900/60 text-slate-600'
                      }`}
                    >
                      &#9107;&#9108; Square (High/Low)
                    </div>
                  ))}
                </div>
              </div>

              {/* ALE Signal */}
              <div className="grid grid-cols-12 items-center text-xs">
                <div className="col-span-3 font-bold text-amber-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span>ALE (Pin 30)</span>
                </div>
                <div className="col-span-9 grid grid-cols-4 gap-2 h-8 items-center">
                  {[1, 2, 3, 4].slice(0, maxTStates).map((t) => (
                    <div
                      key={t}
                      className={`h-full border rounded flex items-center justify-center font-bold text-[11px] transition-all ${
                        t === 1
                          ? 'bg-amber-500/25 border-amber-400 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                          : 'bg-slate-950 border-slate-900 text-slate-600'
                      }`}
                    >
                      {t === 1 ? 'HIGH (Active Pulse)' : 'LOW (0)'}
                    </div>
                  ))}
                </div>
              </div>

              {/* A15-A8 (Higher Order Address) */}
              <div className="grid grid-cols-12 items-center text-xs">
                <div className="col-span-3 font-bold text-indigo-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-400" />
                  <span>A15-A8 (Pins 21-28)</span>
                </div>
                <div className="col-span-9 h-8 rounded border border-indigo-500/40 bg-indigo-950/20 text-indigo-300 flex items-center justify-center font-bold text-[11px]">
                  STABLE MEMORY ADDRESS: {hiAddrStr}
                </div>
              </div>

              {/* AD7-AD0 (Multiplexed Address / Data) */}
              <div className="grid grid-cols-12 items-center text-xs">
                <div className="col-span-3 font-bold text-emerald-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>AD7-AD0 (Pins 12-19)</span>
                </div>
                <div className="col-span-9 grid grid-cols-4 gap-2 h-8 items-center">
                  <div className={`h-full rounded border flex items-center justify-center font-bold text-[10px] text-center p-1 ${
                    currentTState === 1 ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'bg-slate-900/60 border-slate-800 text-slate-400'
                  }`}>
                    Lower Addr (A7-A0)
                  </div>
                  <div className={`h-full rounded border flex items-center justify-center font-bold text-[10px] text-center p-1 ${
                    currentTState === 2 ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)]' : 'bg-slate-900/60 border-slate-800 text-slate-400'
                  }`}>
                    Bus Turnaround / Float
                  </div>
                  <div className={`h-full rounded border flex items-center justify-center font-bold text-[10px] text-center p-1 ${
                    currentTState === 3 ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'bg-slate-900/60 border-slate-800 text-slate-400'
                  }`}>
                    Valid Data (D7-D0)
                  </div>
                  {maxTStates === 4 && (
                    <div className={`h-full rounded border flex items-center justify-center font-bold text-[10px] text-center p-1 ${
                      currentTState === 4 ? 'bg-purple-500/20 border-purple-400 text-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.3)]' : 'bg-slate-900/60 border-slate-800 text-slate-400'
                    }`}>
                      Internal IR Decode
                    </div>
                  )}
                </div>
              </div>

              {/* Status Signals: IO/M#, S1, S0 */}
              <div className="grid grid-cols-12 items-center text-xs">
                <div className="col-span-3 font-bold text-sky-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sky-400" />
                  <span>Status (IO/M#, S1, S0)</span>
                </div>
                <div className="col-span-9 h-8 rounded border border-sky-500/40 bg-sky-950/20 text-sky-300 flex items-center justify-center font-bold text-[11px] gap-4">
                  <span>IO/M# = {isIOM}</span>
                  <span>S1 = {isS1}</span>
                  <span>S0 = {isS0}</span>
                  <span className="text-[10px] text-slate-400">({activeCycleType} Encoding)</span>
                </div>
              </div>

              {/* Control Signals: RD# and WR# */}
              <div className="grid grid-cols-12 items-center text-xs">
                <div className="col-span-3 font-bold text-rose-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-400" />
                  <span>Control (RD# / WR#)</span>
                </div>
                <div className="col-span-9 grid grid-cols-4 gap-2 h-8 items-center">
                  {[1, 2, 3, 4].slice(0, maxTStates).map((t) => {
                    const activeRD = (activeCycleType === 'FETCH' || activeCycleType === 'MEM_RD' || activeCycleType === 'IO_RD') && (t === 2 || t === 3);
                    const activeWR = (activeCycleType === 'MEM_WR' || activeCycleType === 'IO_WR') && (t === 2 || t === 3);
                    return (
                      <div
                        key={t}
                        className={`h-full border rounded flex items-center justify-center font-bold text-[10px] ${
                          activeRD
                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                            : activeWR
                            ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                            : 'bg-slate-950 border-slate-900 text-slate-600'
                        }`}
                      >
                        {activeRD ? 'RD# = 0 (Active)' : activeWR ? 'WR# = 0 (Active)' : 'RD#=1, WR#=1'}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Signal Telemetry Banner */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-cyan-400 font-bold">STATE T{currentTState} ACTION:</span>
                <span>
                  {currentTState === 1 && `ALE pulses HIGH (1). 8085 drives A15-A8 and puts lower address on AD7-AD0. External 74LS373 latches A7-A0.`}
                  {currentTState === 2 && `ALE goes LOW (0). Lower address remains latched in 74LS373. AD7-AD0 enters High-Z or receives data. RD#/WR# asserts.`}
                  {currentTState === 3 && `Data transfer complete. At falling edge of clock, CPU latches data from AD7-AD0 into accumulator or internal registers.`}
                  {currentTState === 4 && `CPU decodes opcode byte in Instruction Register (IR) and computes internal ALU control directives.`}
                </span>
              </div>
              <div className="font-mono text-[11px] text-cyan-400">
                Live Bus: <strong className="text-white">{adBusStr}</strong> &bull; ALE={isALE ? 1 : 0} &bull; RD#={isRD} &bull; WR#={isWR}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          SUB-TAB 2: IC 74LS373 ADDRESS / DATA DEMULTIPLEXING HARDWARE
      ─────────────────────────────────────────────────────────────────── */}
      {subTab === 'demux' && (
        <div className="space-y-6">
          {/* Hardware Explanation Banner */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/30 via-slate-900 to-indigo-950/30 border border-cyan-500/30 space-y-2">
            <h3 className="font-bold text-sm text-cyan-300 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Why Demultiplexing is Essential in the Intel 8085 Microprocessor</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              To minimize physical chip pin-count (40-pin DIP constraint), Intel multiplexed the lower 8 address lines ($A_0-A_7$) and 8 data lines ($D_0-D_7$) onto the same physical pins: <strong>$AD_0-AD_7$</strong>. An external transparent D-latch (<strong>IC 74LS373</strong>) is used with the <strong>$ALE$ (Address Latch Enable)</strong> control pulse to separate them into dedicated, static 16-bit address ($A_{15}-A_0$) and 8-bit bidirectional data ($D_7-D_0$) buses.
            </p>
          </div>

          {/* Interactive Demux Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">Simulate Clock State:</span>
              {(['T1', 'T2', 'T3'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    soundFX.playClick(650);
                    setDemuxTState(t);
                  }}
                  className={`px-3 py-1 rounded-lg font-mono text-xs font-bold border transition-all ${
                    demuxTState === t
                      ? 'bg-cyan-500 text-white border-cyan-400 shadow-md shadow-cyan-500/25'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {t} {t === 'T1' ? '(Address & ALE=1)' : '(Data Transfer & ALE=0)'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                soundFX.playClick(simulateMissingALE ? 500 : 300);
                setSimulateMissingALE(!simulateMissingALE);
              }}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold flex items-center gap-2 border transition-all ${
                simulateMissingALE
                  ? 'bg-rose-500 text-white border-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.4)] animate-pulse'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{simulateMissingALE ? 'Fault Injected: ALE Disconnected!' : 'Inject Fault: Disconnect ALE Wire'}</span>
            </button>
          </div>

          {/* Hardware Circuit Schematic Visualization */}
          <div className="p-6 rounded-2xl bg-black border border-slate-800 font-mono shadow-2xl space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Left Column: Intel 8085 CPU */}
              <div className="md:col-span-4 p-4 rounded-xl bg-slate-900 border-2 border-cyan-500/50 space-y-3 animate-glow-border transition-all">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="font-bold text-sm text-cyan-400">Intel 8085 CPU</span>
                  <span className="text-[10px] text-slate-500">40-Pin Microprocessor</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-2 rounded bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">A15 - A8:</span>
                    <strong className="text-indigo-400">20H (High Addr)</strong>
                  </div>

                  <div className={`p-2 rounded border flex items-center justify-between transition-all ${
                    demuxTState === 'T1'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 animate-electric-pulse'
                      : 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                  }`}>
                    <span>AD7 - AD0:</span>
                    <strong className="font-extrabold">{adLinesValue}</strong>
                  </div>

                  <div className={`p-2 rounded border flex items-center justify-between transition-all ${
                    isDemuxALEActive
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.3)] animate-pulse'
                      : 'bg-slate-950 border-slate-800 text-slate-600'
                  }`}>
                    <span>ALE Pulse:</span>
                    <strong className="font-extrabold">{isDemuxALEActive ? '1 (HIGH)' : '0 (LOW)'}</strong>
                  </div>
                </div>
              </div>

              {/* Middle Column: Interconnect Bus & 74LS373 Latch */}
              <div className="md:col-span-4 space-y-4">
                {/* 74LS373 IC */}
                <div className={`p-4 rounded-xl bg-slate-900 border-2 transition-all ${
                  isDemuxALEActive
                    ? 'border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.3)] animate-electric-pulse'
                    : 'border-amber-500/50'
                } space-y-3`}>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <span className="font-bold text-sm text-amber-400">IC 74LS373 Octal Latch</span>
                    <span className="text-[10px] text-slate-500">20-Pin Transparent D-Latch</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Inputs (1D - 8D):</span>
                      <strong className="text-cyan-400">{demuxTState === 'T1' ? 'Address 50H' : 'Data 3EH'}</strong>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Latch Enable (G/LE):</span>
                      <strong className={isDemuxALEActive ? 'text-amber-400 font-extrabold' : 'text-slate-500'}>
                        {isDemuxALEActive ? 'TRANSPARENT (G=1)' : 'LATCHED (G=0)'}
                      </strong>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Output Enable (OE#):</span>
                      <strong className="text-emerald-400">0 (Always Enabled)</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: De-multiplexed System Buses */}
              <div className="md:col-span-4 p-4 rounded-xl bg-slate-900 border-2 border-emerald-500/50 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="font-bold text-sm text-emerald-400">Separated System Buses</span>
                  <span className="text-[10px] text-slate-500">To Memory / ROM / RAM</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-2 rounded bg-indigo-950/30 border border-indigo-500/40">
                    <span className="text-[10px] text-slate-400 block">DEDICATED UPPER ADDRESS (A15-A8):</span>
                    <strong className="text-indigo-400 text-sm">20H</strong>
                  </div>

                  <div className={`p-2 rounded border transition-all ${
                    simulateMissingALE
                      ? 'bg-rose-950/30 border-rose-500 text-rose-400'
                      : 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                  }`}>
                    <span className="text-[10px] text-slate-400 block">LATCHED LOWER ADDRESS (A7-A0):</span>
                    <strong className="text-sm font-extrabold">{latchedAddressA7A0}</strong>
                  </div>

                  <div className="p-2 rounded bg-cyan-950/30 border border-cyan-500/40">
                    <span className="text-[10px] text-slate-400 block">BIDIRECTIONAL DATA BUS (D7-D0):</span>
                    <strong className="text-cyan-300 text-sm">
                      {demuxTState === 'T1' ? 'High-Z (Floating during T1)' : demuxDataByte + ' (Valid Data)'}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Circuit Status Diagnostics */}
            <div className={`p-3 rounded-xl border text-xs leading-relaxed ${
              simulateMissingALE
                ? 'bg-rose-950/40 border-rose-500 text-rose-300'
                : 'bg-slate-950 border-slate-800 text-slate-300'
            }`}>
              {simulateMissingALE ? (
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                  <span>
                    <strong>HARDWARE MALFUNCTION DETECTED:</strong> Because the ALE strobe signal is disconnected, the 74LS373 transparent latch never saves the lower address during T1. When the memory read/write phase places data onto AD7-AD0 during T2-T3, the memory receives the data byte as an address, causing completely corrupted memory access!
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>
                    <strong>HARDWARE WORKING NORMALLY:</strong> During T1, ALE pulses HIGH, making the 74LS373 transparent and capturing lower address 50H onto A7-A0. During T2 and T3, ALE drops LOW, holding address 2050H perfectly steady while AD7-AD0 safely carries data byte 3EH!
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          SUB-TAB 3: CYCLE-BY-CYCLE REPORT PROGRAM TRACER
      ─────────────────────────────────────────────────────────────────── */}
      {subTab === 'trace' && (
        <div className="space-y-6">
          {/* Step Timeline & Interactive Player */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {REPORT_PROGRAM_TRACE.map((st, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    soundFX.playClick(600 + idx * 50);
                    setTraceStepIdx(idx);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold border transition-all ${
                    traceStepIdx === idx
                      ? 'bg-cyan-500 text-white border-cyan-400 shadow-md shadow-cyan-500/25'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  Step {idx}: {st.instruction.split(':')[1] || st.instruction}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick(500);
                  setTraceStepIdx(0);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white text-xs font-mono font-bold flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFX.playClick(800);
                  setIsAutoPlayTrace(!isAutoPlayTrace);
                }}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold flex items-center gap-1.5 border transition-all ${
                  isAutoPlayTrace
                    ? 'bg-amber-500 text-black border-amber-400 shadow-md shadow-amber-500/30'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                }`}
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isAutoPlayTrace ? 'Pause' : 'Auto Step Trace'}</span>
              </button>

              <button
                type="button"
                disabled={traceStepIdx >= REPORT_PROGRAM_TRACE.length - 1}
                onClick={() => {
                  soundFX.playClick(850);
                  setTraceStepIdx((prev) => Math.min(REPORT_PROGRAM_TRACE.length - 1, prev + 1));
                }}
                className="px-3 py-1.5 rounded-lg font-mono text-xs font-bold bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white shadow-md shadow-cyan-500/25 flex items-center gap-1"
              >
                <span>Step Forward</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Stepped Program Log & Active Instruction Banner */}
          <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/30 font-mono space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-cyan-400 font-bold">ACTIVE STEP {traceStepIdx} OF {REPORT_PROGRAM_TRACE.length - 1}:</span>
              <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 font-bold">
                Program Counter: {activeTraceStep.pc}
              </span>
            </div>
            <div className="text-sm sm:text-base font-extrabold text-white">
              {activeTraceStep.instruction}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed pt-1 border-t border-slate-800">
              {activeTraceStep.log}
            </p>
          </div>

          {/* Live Register Array & Status Flags Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 font-mono">
            {/* General Purpose Registers */}
            <div className="md:col-span-7 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <span className="font-bold text-xs text-slate-200 block">General Purpose Register File (8-bit)</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-950 border border-cyan-500/40">
                  <span className="text-[10px] text-slate-400 block">ACCUMULATOR (A)</span>
                  <strong className="text-cyan-400 text-sm block">0x{activeTraceStep.a.toString(16).toUpperCase().padStart(2, '0')}</strong>
                  <span className="text-[10px] text-slate-500 font-mono">0b{activeTraceStep.a.toString(2).padStart(8, '0')}</span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">REGISTER B</span>
                  <strong className="text-slate-200 text-sm block">0x{activeTraceStep.b.toString(16).toUpperCase().padStart(2, '0')}</strong>
                  <span className="text-[10px] text-slate-500 font-mono">0b{activeTraceStep.b.toString(2).padStart(8, '0')}</span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">REGISTER C</span>
                  <strong className="text-slate-400 text-sm block">0x{activeTraceStep.c.toString(16).toUpperCase().padStart(2, '0')}</strong>
                  <span className="text-[10px] text-slate-500 font-mono">0b00000000</span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">PROGRAM COUNTER</span>
                  <strong className="text-purple-400 text-sm block">{activeTraceStep.pc}</strong>
                  <span className="text-[10px] text-slate-500 font-mono">16-bit Ptr</span>
                </div>
              </div>

              {/* Special Pointers */}
              <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                <div className="p-2 rounded bg-black/40 border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-400 text-[11px]">Stack Pointer (SP):</span>
                  <strong className="text-indigo-400">{activeTraceStep.sp}</strong>
                </div>
                <div className="p-2 rounded bg-black/40 border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-400 text-[11px]">Memory Address (MAR):</span>
                  <strong className="text-emerald-400">{activeTraceStep.pc}</strong>
                </div>
              </div>
            </div>

            {/* 8085 Flag Register Byte (PSW) */}
            <div className="md:col-span-5 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-200">8085 Flag Register (PSW)</span>
                <span className="text-[10px] text-slate-500">[S Z X AC X P X CY]</span>
              </div>

              <div className="grid grid-cols-5 gap-1.5 text-center text-xs">
                <div className={`p-1.5 rounded border ${
                  activeTraceStep.s ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-600'
                }`}>
                  <span className="block text-[9px]">S (Sign)</span>
                  <strong className="text-sm">{activeTraceStep.s}</strong>
                </div>

                <div className={`p-1.5 rounded border ${
                  activeTraceStep.z ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-600'
                }`}>
                  <span className="block text-[9px]">Z (Zero)</span>
                  <strong className="text-sm">{activeTraceStep.z}</strong>
                </div>

                <div className={`p-1.5 rounded border ${
                  activeTraceStep.ac ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-600'
                }`}>
                  <span className="block text-[9px]">AC (Aux)</span>
                  <strong className="text-sm">{activeTraceStep.ac}</strong>
                </div>

                <div className={`p-1.5 rounded border ${
                  activeTraceStep.p ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-600'
                }`}>
                  <span className="block text-[9px]">P (Parity)</span>
                  <strong className="text-sm">{activeTraceStep.p}</strong>
                </div>

                <div className={`p-1.5 rounded border ${
                  activeTraceStep.cy ? 'bg-rose-500/20 border-rose-500 text-rose-300' : 'bg-slate-950 border-slate-800 text-slate-600'
                }`}>
                  <span className="block text-[9px]">CY (Carry)</span>
                  <strong className="text-sm">{activeTraceStep.cy}</strong>
                </div>
              </div>

              {/* Parity Explanation Card */}
              <div className="p-2.5 rounded-lg bg-black/50 border border-slate-800 text-[11px] text-slate-300 leading-snug">
                <span className="text-amber-400 font-bold block mb-0.5">Parity Bit (P) Evaluation:</span>
                {activeTraceStep.p === 1 ? (
                  <span>
                    Accumulator = <strong>0x{activeTraceStep.a.toString(16).toUpperCase()}</strong> ({activeTraceStep.a.toString(2).padStart(8, '0')}b) contains an <strong>EVEN</strong> number of 1s (two 1s) \u2192 <strong>P = 1</strong>.
                  </span>
                ) : (
                  <span>
                    Accumulator = <strong>0x{activeTraceStep.a.toString(16).toUpperCase()}</strong> ({activeTraceStep.a.toString(2).padStart(8, '0')}b) contains an <strong>ODD</strong> number of 1s (five 1s) \u2192 <strong>P = 0</strong>.
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Program Memory Mapping Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800 font-mono text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">Memory Address</th>
                  <th className="p-3">Hex Opcode / Byte</th>
                  <th className="p-3">Assembly Mnemonic</th>
                  <th className="p-3">Machine Cycles</th>
                  <th className="p-3">RTL Action</th>
                  <th className="p-3">Execution Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {[
                  { addr: '2000H - 2001H', hex: '3E 15', asm: 'MVI A, 15H', cycles: 'Fetch (4T) + Read (3T) = 7T', rtl: 'A \u2190 15H', step: 1 },
                  { addr: '2002H - 2003H', hex: '06 23', asm: 'MVI B, 23H', cycles: 'Fetch (4T) + Read (3T) = 7T', rtl: 'B \u2190 23H', step: 2 },
                  { addr: '2004H', hex: '80', asm: 'ADD B', cycles: 'Opcode Fetch (4T)', rtl: 'A \u2190 A + B (38H)', step: 3 },
                  { addr: '2005H', hex: 'B0', asm: 'ORA B', cycles: 'Opcode Fetch (4T)', rtl: 'A \u2190 A | B (3BH)', step: 4 },
                  { addr: '2006H', hex: '76', asm: 'HLT', cycles: 'Opcode Fetch (5T)', rtl: 'Halt CPU Execution', step: 5 }
                ].map((row) => {
                  const isActive = traceStepIdx === row.step;
                  const isDone = traceStepIdx > row.step;
                  return (
                    <tr
                      key={row.addr}
                      className={isActive ? 'bg-cyan-500/15 text-white font-bold' : isDone ? 'text-slate-300' : 'text-slate-500'}
                    >
                      <td className="p-3 text-cyan-400">{row.addr}</td>
                      <td className="p-3 font-bold text-amber-300">{row.hex}</td>
                      <td className="p-3 text-white font-extrabold">{row.asm}</td>
                      <td className="p-3 text-slate-400">{row.cycles}</td>
                      <td className="p-3 text-slate-300">{row.rtl}</td>
                      <td className="p-3">
                        {isActive && <span className="px-2 py-0.5 rounded bg-cyan-500 text-white font-bold text-[10px] animate-pulse">EXECUTING NOW</span>}
                        {isDone && <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">COMPLETED</span>}
                        {!isActive && !isDone && <span className="text-slate-600 text-[10px]">PENDING</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          SUB-TAB 4: EXPANDED 8085 INSTRUCTION SET EXPLORER
      ─────────────────────────────────────────────────────────────────── */}
      {subTab === 'instructions' && (
        <div className="space-y-6">
          {/* Category Filters */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
              <span className="text-slate-400 mr-1">Filter Functional Group:</span>
              {['All', 'Data Transfer', 'Arithmetic', 'Logical', 'Branching', 'Machine Control'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    soundFX.playClick(650);
                    setCategoryFilter(cat);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold transition-all ${
                    categoryFilter === cat
                      ? 'bg-cyan-500 text-white border-cyan-400 shadow-md shadow-cyan-500/25'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="text-xs text-slate-400 font-mono">
              Showing <strong className="text-cyan-400">{filteredInstructions.length}</strong> instruction architectures
            </div>
          </div>

          {/* Grid Layout: Instruction List + Inspector Card */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 font-mono">
            {/* List */}
            <div className="md:col-span-5 space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {filteredInstructions.map((inst) => {
                const isSelected = selectedInstruction.mnemonic === inst.mnemonic;
                return (
                  <button
                    key={inst.mnemonic}
                    type="button"
                    onClick={() => {
                      soundFX.playClick(750);
                      setSelectedInstruction(inst);
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between text-xs ${
                      isSelected
                        ? 'bg-gradient-to-r from-cyan-950/60 to-slate-900 border-cyan-400 text-white shadow-lg shadow-cyan-500/20'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    <div>
                      <strong className={`text-sm block ${isSelected ? 'text-cyan-400' : 'text-slate-200'}`}>
                        {inst.mnemonic}
                      </strong>
                      <span className="text-[10px] text-slate-500">{inst.category} &bull; {inst.addressingMode}</span>
                    </div>
                    <div className="text-right">
                      <span className="px-2 py-0.5 rounded bg-black/60 border border-slate-800 font-bold text-amber-300 text-[11px] block">
                        {inst.opcode}
                      </span>
                      <span className="text-[10px] text-slate-500">{inst.tStates} T-States</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Inspector Details Card */}
            <div className="md:col-span-7 p-6 rounded-2xl bg-slate-950 border border-cyan-500/40 space-y-5 shadow-2xl flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                  <div>
                    <h3 className="text-lg font-black text-white text-cyan-400">
                      {selectedInstruction.mnemonic}
                    </h3>
                    <span className="text-xs text-slate-400">
                      {selectedInstruction.category} Group &bull; {selectedInstruction.addressingMode} Addressing
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 font-extrabold text-sm border border-cyan-500/40">
                      Opcode: {selectedInstruction.opcode}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">BYTE SIZE</span>
                    <strong className="text-white text-sm">{selectedInstruction.bytes} Byte(s)</strong>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">MACHINE CYCLES</span>
                    <strong className="text-amber-400 text-sm">{selectedInstruction.tStates} T-States</strong>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 col-span-2">
                    <span className="text-[10px] text-slate-400 block">FLAGS MODIFIED</span>
                    <strong className="text-emerald-400 text-xs">{selectedInstruction.flags}</strong>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold block">RTL TRANSFER STATEMENT:</span>
                  <code className="text-cyan-300 font-bold text-sm block">{selectedInstruction.rtl}</code>
                  <p className="text-slate-300 text-xs pt-1 leading-relaxed">
                    {selectedInstruction.description}
                  </p>
                </div>
              </div>

              {/* Micro-operation step trace */}
              <div className="p-4 rounded-xl bg-black/60 border border-slate-800 space-y-2">
                <span className="text-[10px] text-slate-400 font-bold block uppercase">
                  Hardware Micro-Operation Signal Sequencing:
                </span>
                <div className="space-y-1.5">
                  {selectedInstruction.flow.map((fl, i) => (
                    <div key={i} className="text-xs text-slate-300 flex items-start gap-2 p-1.5 rounded bg-slate-900/40 border border-slate-850">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 flex-shrink-0" />
                      <span>{fl}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          SUB-TAB 5: INTEL 8085 40-PIN DIP ARCHITECTURE LAYOUT
      ─────────────────────────────────────────────────────────────────── */}
      {subTab === 'pinout' && (
        <div className="space-y-6 font-mono">
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-slate-400 mr-1">Pin Group:</span>
              {['All', 'Address/Data', 'Address', 'Control', 'Status', 'Interrupt', 'Clock', 'Serial', 'Power'].map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => {
                    soundFX.playClick(650);
                    setPinTypeFilter(grp);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold transition-all ${
                    pinTypeFilter === grp
                      ? 'bg-cyan-500 text-white border-cyan-400 shadow-md shadow-cyan-500/25'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>

            <span className="text-slate-400 text-[11px]">
              Showing <strong className="text-cyan-400">{filteredPins.length}</strong> pins matching filter &bull; Click pin to inspect
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Visual 40-Pin DIP Package */}
            <div className="md:col-span-7 p-6 rounded-2xl bg-black border border-slate-800 shadow-2xl relative">
              <div className="text-center pb-4 border-b border-slate-800">
                <span className="text-xs text-slate-400 font-bold block">INTEL 8085AH 8-BIT MICROPROCESSOR</span>
                <span className="text-[10px] text-slate-600">40-PIN DUAL IN-LINE PACKAGE (DIP)</span>
              </div>

              {/* Chip Notch */}
              <div className="w-10 h-3 rounded-b-full bg-slate-800 mx-auto -mt-1 mb-4 border border-t-0 border-slate-700" />

              {/* Pins Layout: Left (1-20) and Right (40-21) */}
              <div className="grid grid-cols-2 gap-8 text-xs">
                {/* Left Pins (1 to 20) */}
                <div className="space-y-1">
                  {PIN_DEFINITIONS.slice(0, 20).map((p) => {
                    const isSelected = selectedPin.pin === p.pin;
                    const matchesFilter = pinTypeFilter === 'All' || p.type === pinTypeFilter;
                    return (
                      <button
                        key={p.pin}
                        type="button"
                        onClick={() => {
                          soundFX.playClick(700 + p.pin * 5);
                          setSelectedPin(p);
                        }}
                        className={`w-full text-left px-2.5 py-1 rounded border transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-cyan-500 text-white border-cyan-400 font-bold shadow-md shadow-cyan-500/30'
                            : matchesFilter
                            ? 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800'
                            : 'opacity-30 border-transparent text-slate-600'
                        }`}
                      >
                        <span className="text-[10px] text-slate-500">{p.pin}</span>
                        <strong className="text-xs">{p.name}</strong>
                        <span className="text-[9px] text-slate-500">{p.direction}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Right Pins (40 down to 21) */}
                <div className="space-y-1">
                  {PIN_DEFINITIONS.slice(20, 40).reverse().map((p) => {
                    const isSelected = selectedPin.pin === p.pin;
                    const matchesFilter = pinTypeFilter === 'All' || p.type === pinTypeFilter;
                    return (
                      <button
                        key={p.pin}
                        type="button"
                        onClick={() => {
                          soundFX.playClick(700 + p.pin * 5);
                          setSelectedPin(p);
                        }}
                        className={`w-full text-left px-2.5 py-1 rounded border transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-cyan-500 text-white border-cyan-400 font-bold shadow-md shadow-cyan-500/30'
                            : matchesFilter
                            ? 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800'
                            : 'opacity-30 border-transparent text-slate-600'
                        }`}
                      >
                        <span className="text-[9px] text-slate-500">{p.direction}</span>
                        <strong className="text-xs">{p.name}</strong>
                        <span className="text-[10px] text-slate-500">{p.pin}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Selected Pin Inspector Card */}
            <div className="md:col-span-5 p-6 rounded-2xl bg-slate-950 border border-cyan-500/40 space-y-5 shadow-2xl flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div>
                    <span className="text-xs text-slate-400 block font-bold">PIN {selectedPin.pin} SPECIFICATION</span>
                    <h3 className="text-xl font-extrabold text-white text-cyan-400">{selectedPin.name}</h3>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 font-bold text-xs border border-cyan-500/40">
                    {selectedPin.type}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">SIGNAL DIRECTION</span>
                    <strong className="text-white text-sm">{selectedPin.direction}</strong>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">PIN NUMBER</span>
                    <strong className="text-amber-400 text-sm">Pin #{selectedPin.pin} of 40</strong>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <span className="text-slate-400 text-[10px] font-bold block uppercase flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Functional Description &amp; Micro-Architecture Role:</span>
                  </span>
                  <p className="text-slate-200 text-xs leading-relaxed">
                    {selectedPin.desc}
                  </p>
                </div>
              </div>

              {/* Pin Highlights summary */}
              <div className="p-3 rounded-xl bg-black/60 border border-slate-800 text-[11px] text-slate-400 leading-snug">
                Total Pins: <strong>40</strong> &bull; Multiplexed Address/Data: <strong>8 pins (AD0-AD7)</strong> &bull; Pure Address: <strong>8 pins (A8-A15)</strong> &bull; Hardware Interrupts: <strong>5 (TRAP, 7.5, 6.5, 5.5, INTR)</strong>.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Microprocessor8085Workbench;
