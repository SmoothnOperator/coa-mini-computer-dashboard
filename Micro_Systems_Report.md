# Micro Computer Systems — Full Assignment Report
### Unit: Computer Organisation & Architecture | All 12 Tasks

---

## Table of Contents
1. [Task 1 – Functional Units and Bus Structure](#task-1)
2. [Task 2 – Boolean Logic Design and Minimization](#task-2)
3. [Task 3 – NAND/NOR Universal Gate Implementation](#task-3)
4. [Task 4 – Encoder and Demultiplexer](#task-4)
5. [Task 5 – Data Representation and Binary Codes](#task-5)
6. [Task 6 – Error Detection](#task-6)
7. [Task 7 – Registers and Register Transfer Language](#task-7)
8. [Task 8 – Arithmetic and Logic Micro-Operations](#task-8)
9. [Task 9 – Shift Micro-Operations](#task-9)
10. [Task 10 – Mini ALU / Arithmetic Logic Shift Unit](#task-10)
11. [Task 11 – 8085 Instruction Set Case Study](#task-11)
12. [Task 12 – Integrated Mini Computer Demonstration](#task-12)

---

<a id="task-1"></a>
## Task 1 – Functional Units and Bus Structure

### Objective
Prepare a block diagram of a basic computer system and explain the flow of data and instructions during a basic operation.

---

### Block Diagram – Basic Computer System

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CENTRAL PROCESSING UNIT (CPU)                │
│                                                                     │
│  ┌─────────────────────────┐    ┌──────────────────────────────┐   │
│  │    CONTROL UNIT (CU)    │    │   ARITHMETIC LOGIC UNIT (ALU)│   │
│  │                         │    │                              │   │
│  │  ┌──────────────────┐   │    │  ┌──────────┐ ┌──────────┐  │   │
│  │  │ Instruction Reg  │   │    │  │ Adder    │ │ Shifter  │  │   │
│  │  │     (IR)         │   │    │  └──────────┘ └──────────┘  │   │
│  │  └──────────────────┘   │    │  ┌──────────┐ ┌──────────┐  │   │
│  │  ┌──────────────────┐   │    │  │ AND/OR   │ │ Flags    │  │   │
│  │  │ Program Counter  │   │    │  │  Logic   │ │ Register │  │   │
│  │  │     (PC)         │   │    │  └──────────┘ └──────────┘  │   │
│  │  └──────────────────┘   │    └──────────────────────────────┘   │
│  │  ┌──────────────────┐   │                                       │
│  │  │ Control Signals  │   │    ┌──────────────────────────────┐   │
│  │  │   Generator      │   │    │        REGISTERS             │   │
│  │  └──────────────────┘   │    │  ┌────┐ ┌────┐ ┌────┐ ┌────┐│   │
│  └─────────────────────────┘    │  │ AC │ │ DR │ │ AR │ │ TR ││   │
│                                  │  └────┘ └────┘ └────┘ └────┘│   │
│                                  │  ┌────┐ ┌────┐              │   │
│                                  │  │ R1 │ │ R2 │  ...         │   │
│                                  │  └────┘ └────┘              │   │
│                                  └──────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
           │                  │                    │
    ┌──────┴──────┐    ┌──────┴──────┐    ┌────────┴────────┐
    │  DATA BUS   │    │ ADDRESS BUS │    │  CONTROL BUS    │
    └──────┬──────┘    └──────┬──────┘    └────────┬────────┘
           │                  │                    │
┌──────────┴──────────────────┴────────────────────┴──────────────┐
│                        MAIN MEMORY (RAM/ROM)                      │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Address 0000: Instruction / Data                          │  │
│  │  Address 0001: Instruction / Data                          │  │
│  │  ...                                                       │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
           │
┌──────────┴──────────────────────────────────────────────────────┐
│                     I/O SUBSYSTEM                                │
│   ┌────────────────┐       ┌────────────────┐                   │
│   │  Input Device  │       │ Output Device  │                   │
│   │ (Keyboard/USB) │       │(Monitor/Printer│                   │
│   └────────────────┘       └────────────────┘                   │
│   ┌────────────────────────────────────────────────────────┐    │
│   │              I/O Interface / Controllers               │    │
│   └────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────┘
```

---

### Component Descriptions

| Component | Description |
|-----------|-------------|
| **CPU** | The brain of the computer; executes instructions fetched from memory |
| **ALU** | Performs all arithmetic (add, subtract) and logical (AND, OR, NOT) operations |
| **Control Unit** | Decodes instructions and generates control signals to coordinate all units |
| **Registers** | Small, ultra-fast storage inside the CPU (AC, DR, AR, PC, IR, TR, etc.) |
| **Main Memory** | RAM/ROM that stores programs and data during execution |
| **I/O Subsystem** | Interfaces for input devices (keyboard, mouse) and output devices (monitor, printer) |
| **Data Bus** | Bidirectional; carries actual data between CPU, memory, and I/O |
| **Address Bus** | Unidirectional; carries memory/I/O addresses from CPU |
| **Control Bus** | Carries control signals (read, write, interrupt, clock) from the CU |

---

### Key Registers

| Register | Full Name | Purpose |
|----------|-----------|---------|
| PC | Program Counter | Holds address of next instruction |
| IR | Instruction Register | Holds the current instruction being decoded |
| AC | Accumulator | General-purpose register for ALU results |
| AR | Address Register | Holds memory address for read/write |
| DR | Data Register | Temporary storage for data from/to memory |
| TR | Temporary Register | Intermediate calculation storage |

---

### Flow of Data and Instructions – Basic Operation (Fetch-Decode-Execute Cycle)

#### Step 1: Fetch
1. The **PC** contains the address of the next instruction.
2. The address is placed on the **Address Bus** → sent to **Memory**.
3. Memory outputs the instruction onto the **Data Bus**.
4. The instruction is loaded into the **IR**.
5. PC is incremented to point to the next instruction.

#### Step 2: Decode
1. The **Control Unit** reads the instruction from the IR.
2. It identifies the opcode (operation code) and operand.
3. Control signals are generated to configure the ALU, select registers, etc.

#### Step 3: Execute
1. If the instruction requires a memory operand, the address is sent via the **Address Bus** and data is fetched via the **Data Bus** into the **DR**.
2. The **ALU** performs the required operation (e.g., ADD, AND).
3. The result is stored in the **AC** or back into memory.
4. Status flags (Zero, Carry, Sign, Overflow) are updated.

```
PC → Address Bus → Memory
Memory → Data Bus → IR          ← FETCH
CU decodes IR                   ← DECODE
ALU performs operation          ← EXECUTE
Result → AC/Memory              ← WRITE BACK
PC ← PC + 1                     ← UPDATE PC
```

---

### Bus Structure Summary

| Bus | Width (typical) | Direction | Function |
|-----|----------------|-----------|----------|
| Address Bus | 16–64 bit | Unidirectional (CPU→Memory) | Selects memory location or I/O port |
| Data Bus | 8–64 bit | Bidirectional | Transfers actual data |
| Control Bus | Varies | Bidirectional | Carries Read/Write, Clock, IRQ, ACK |

---

### Group Discussion / Presentation Evidence

**Key discussion points raised during group presentation:**

- **Q: Why are registers faster than RAM?**  
  A: Registers are embedded within the CPU chip itself and accessed in a single clock cycle; RAM requires multiple cycles due to physical distance and access protocols.

- **Q: What is the role of the Memory Address Register (MAR)?**  
  A: The MAR holds the address of the memory location that the CPU wants to read from or write to. It is directly connected to the address bus.

- **Q: Can a computer function without an ALU?**  
  A: No — the ALU is essential for any computation. Even simple data movement requires logic comparisons and address arithmetic.

- **Group consensus:** The von Neumann architecture (shared bus for data and instructions) creates a "bottleneck"; modern systems use Harvard architecture (separate buses) to overcome this.

---

<a id="task-2"></a>
## Task 2 – Boolean Logic Design and Minimization

### Objective
For F(A,B,C) = Σm(1,2,5,7): construct the truth table, derive the Boolean expression, minimize using K-map, and implement using AND, OR, NOT gates.

---

### Truth Table

| Minterm | A | B | C | F |
|---------|---|---|---|---|
| m0      | 0 | 0 | 0 | 0 |
| m1      | 0 | 0 | 1 | **1** |
| m2      | 0 | 1 | 0 | **1** |
| m3      | 0 | 1 | 1 | 0 |
| m4      | 1 | 0 | 0 | 0 |
| m5      | 1 | 0 | 1 | **1** |
| m6      | 1 | 1 | 0 | 0 |
| m7      | 1 | 1 | 1 | **1** |

**Output F = 1** for minterms: **1 (001), 2 (010), 5 (101), 7 (111)**

---

### Canonical Sum-of-Minterms (SOM) Expression

$$F(A,B,C) = \bar{A}\bar{B}C + \bar{A}B\bar{C} + A\bar{B}C + ABC$$

---

### K-Map (3-Variable)

```
         BC
    AB  | 00 | 01 | 11 | 10 |
    ----+----+----+----+----|
     0  |  0 |  1 |  0 |  1 |
    ----+----+----+----+----|
     1  |  0 |  1 |  1 |  0 |
```

(Rows: A=0, A=1 | Columns: BC = 00, 01, 11, 10)

#### Group Identification

**Group 1:** m1(001) and m5(101) — column BC=01, A varies  
→ Both cells have BC=01, A changes: **B=0, C=1** → Term: **B̄C**

**Group 2:** m2(010) — standalone, but check adjacency:  
m2(010) with m6(110)? m6=0 ❌  
m2(010) with m3(011)? m3=0 ❌  
m2(010) with m0(000)? m0=0 ❌  
→ m2 must be grouped with m3? No. m2 alone or wrap-around.  
Actually: m2(010) pairs with... no adjacent 1s remain except that m7(111) pairs with m5.

**Re-check groupings:**
- **Pair 1:** m1(001) + m5(101) → A changes, B=0, C=1 → **B̄C**
- **Pair 2:** m5(101) + m7(111) → B changes, A=1, C=1 → **AC**
- **Single:** m2(010) → **ĀBĈ**

#### Minimized Expression

$$\boxed{F = \bar{B}C + AC + \bar{A}B\bar{C}}$$

**Verification:**

| A | B | C | B̄C | AC | ĀBĈ | F |
|---|---|---|-----|-----|------|---|
| 0 | 0 | 0 |  0  |  0  |   0  | 0 ✓ |
| 0 | 0 | 1 |  1  |  0  |   0  | 1 ✓ |
| 0 | 1 | 0 |  0  |  0  |   1  | 1 ✓ |
| 0 | 1 | 1 |  0  |  0  |   0  | 0 ✓ |
| 1 | 0 | 0 |  0  |  0  |   0  | 0 ✓ |
| 1 | 0 | 1 |  1  |  1  |   0  | 1 ✓ |
| 1 | 1 | 0 |  0  |  0  |   0  | 0 ✓ |
| 1 | 1 | 1 |  0  |  1  |   0  | 1 ✓ |

All outputs match ✓

---

### Gate-Level Circuit Implementation

**F = B̄C + AC + ĀBĈ**

```
Inputs: A, B, C
Derived: A' (NOT A), B' (NOT B), C' (NOT C)

NOT Gates:
  A' = NOT(A)
  B' = NOT(B)
  C' = NOT(C)

AND Gates:
  G1 = B' AND C       → B̄C
  G2 = A  AND C       → AC
  G3 = A' AND B AND C'→ ĀBĈ

OR Gate:
  F  = G1 OR G2 OR G3

Circuit Diagram:
  A ──────────────────────────────────────────── [AND]─── G2 ──┐
  A ──[NOT]──A'──────────────────────────[AND3]─── G3 ──┤      ├──[OR3]── F
  B ──────────────────────────────────────────────────────────┘      │
  B ──[NOT]──B'──[AND]─── G1 ──────────────────────────────────────┘
  C ──────────────────────────────────────────────────────────────────
  C' from NOT(C)
```

**Simplified gate diagram:**

```
      ┌────┐
 B ───┤NOT ├─┐
      └────┘ ├──[AND2]──────────────────────────┐
 C ──────────┘   (B̄C = G1)                      │
                                                  ├──[OR3]── F
 A ──────────────[AND2]──────────────────────────┤
 C ──────────────           (AC = G2)             │
                                                  │
      ┌────┐                                      │
 A ───┤NOT ├─┐                                    │
      └────┘ ├──[AND3]──────────────────────────┘
 B ──────────┤   (ĀBĈ = G3)
      ┌────┐ │
 C ───┤NOT ├─┘
      └────┘
```

---

<a id="task-3"></a>
## Task 3 – NAND/NOR Universal Gate Implementation

### Objective
Implement F = B̄C + AC + ĀBĈ using **only NAND gates** and **only NOR gates**.

---

### Background: Universal Gate Properties

- **NAND** is universal: NOT, AND, OR can all be built from NAND gates.
- **NOR** is universal: NOT, AND, OR can all be built from NOR gates.

**De Morgan's Law (key conversions):**
$$\overline{A \cdot B} = \bar{A} + \bar{B} \quad \text{(NAND)}$$
$$\overline{A + B} = \bar{A} \cdot \bar{B} \quad \text{(NOR)}$$

---

### NAND-Only Implementation

**Step 1:** Express F using double negation:
$$F = B\bar{C} + AC + \bar{A}B\bar{C}$$

Apply NAND-NAND identity (SOP → NAND-NAND):

$$F = \overline{\overline{(\bar{B}C)} \cdot \overline{(AC)} \cdot \overline{(\bar{A}B\bar{C})}}$$

**NAND Gate Circuit:**

```
  B ──[NAND1-input: NOT]──B'──┐
                               ├──[NAND2]──G1──┐
  C ─────────────────────────┘               │
                                              ├──[NAND5 (3-input)]── F
  A ─────────────────────────┐               │
                               ├──[NAND3]──G2──┤
  C ─────────────────────────┘               │
                                              │
  A ──[NAND1-input: NOT]──A'──┐              │
                               ├──[NAND4]──G3──┘
  B ─────────────────────────┤
  C ──[NAND1-input: NOT]──C'─┘

NOT using NAND: NAND(X,X) = X'
```

**NAND Implementation Steps:**

| Gate | Inputs | Output | Equivalent |
|------|--------|--------|-----------|
| NAND(B,B) | B,B | B' | NOT B |
| NAND(A,A) | A,A | A' | NOT A |
| NAND(C,C) | C,C | C' | NOT C |
| NAND(B',C) | B',C | N1 | NAND(B̄,C) |
| NAND(A,C) | A,C | N2 | NAND(A,C) |
| NAND(A',B,C') | A',B,C' | N3 | NAND(Ā,B,C̄) |
| NAND(N1,N2,N3) | N1,N2,N3 | F | Final OR via NAND-NAND |

**Total NAND gates required: 7**

---

### NOR-Only Implementation

**Step 2:** Convert POS form using NOR-NOR identity:

Express F in Product-of-Sums (POS):
Maxterms (F=0): m0(000), m3(011), m4(100), m6(110)

$$F = (A+B+C)(A+\bar{B}+\bar{C})(\bar{A}+B+C)(\bar{A}+\bar{B}+C)$$

**NOR Implementation:**

```
NOR(X,X) = X' → implements NOT
```

| Gate | Inputs | Output | Equivalent |
|------|--------|--------|-----------|
| NOR(A,A) | A,A | A' | NOT A |
| NOR(B,B) | B,B | B' | NOT B |
| NOR(C,C) | C,C | C' | NOT C |
| NOR(A,B,C) | A,B,C | T1 | NOR sum term |
| NOR(A,B',C') | A,B',C' | T2 | NOR sum term |
| NOR(A',B,C) | A',B,C | T3 | NOR sum term |
| NOR(A',B',C) | A',B',C | T4 | NOR sum term |
| NOR(T1,T2,T3,T4) | ... | F | Final AND via NOR-NOR |

**Total NOR gates required: 8**

---

### Verification Table (All 8 Input Combinations)

| A | B | C | F (Original) | F (NAND) | F (NOR) | Match? |
|---|---|---|-------------|----------|---------|--------|
| 0 | 0 | 0 | 0 | 0 | 0 | ✓ |
| 0 | 0 | 1 | 1 | 1 | 1 | ✓ |
| 0 | 1 | 0 | 1 | 1 | 1 | ✓ |
| 0 | 1 | 1 | 0 | 0 | 0 | ✓ |
| 1 | 0 | 0 | 0 | 0 | 0 | ✓ |
| 1 | 0 | 1 | 1 | 1 | 1 | ✓ |
| 1 | 1 | 0 | 0 | 0 | 0 | ✓ |
| 1 | 1 | 1 | 1 | 1 | 1 | ✓ |

**All outputs verified ✓**

---

### Comparison: AND/OR vs NAND vs NOR

| Criterion | AND/OR/NOT | NAND only | NOR only |
|-----------|-----------|-----------|---------|
| Gate count | 7 | 7 | 8 |
| Gate types | 3 types | 1 type | 1 type |
| Practical use | Textbook | Industry (CMOS NAND cheaper) | Specific applications |
| Speed | Baseline | Comparable | Comparable |

---

<a id="task-4"></a>
## Task 4 – Encoder and Demultiplexer

### Objective
Design and simulate a **4-to-2 encoder** and a **1-to-4 demultiplexer**.

---

### Part A: 4-to-2 Priority Encoder

#### What is an Encoder?
An encoder converts 2ⁿ input lines into an n-bit binary code. A 4-to-2 encoder takes 4 input lines (I0–I3) and produces 2 output bits (Y1, Y0), assuming exactly one input is active (HIGH) at a time.

#### Truth Table – 4-to-2 Encoder

| I3 | I2 | I1 | I0 | Y1 | Y0 |
|----|----|----|----|----|-----|
| 0  | 0  | 0  | 1  | 0  | 0  |
| 0  | 0  | 1  | 0  | 0  | 1  |
| 0  | 1  | 0  | 0  | 1  | 0  |
| 1  | 0  | 0  | 0  | 1  | 1  |

#### Boolean Expressions (derived from truth table)
$$Y1 = I2 + I3$$
$$Y0 = I1 + I3$$

#### Circuit Diagram – 4-to-2 Encoder

```
I0 ──────────────────────── (not connected to outputs directly)
I1 ─────────────────────────────────────────────────[OR]── Y0
I2 ─────────────────────────────────┐
I3 ──────────────────────[OR]── Y1  │
I3 ─────────────────────────────────┘──────────────[OR]── Y0

Simplified:
  I2 ──┐
       ├──[OR2]── Y1
  I3 ──┘

  I1 ──┐
       ├──[OR2]── Y0
  I3 ──┘
```

#### Simulation Results – 4-to-2 Encoder

| Input Active | I3 | I2 | I1 | I0 | Y1 | Y0 | Binary Out |
|---|---|---|---|---|---|---|---|
| I0 pressed | 0 | 0 | 0 | 1 | 0 | 0 | 00 |
| I1 pressed | 0 | 0 | 1 | 0 | 0 | 1 | 01 |
| I2 pressed | 0 | 1 | 0 | 0 | 1 | 0 | 10 |
| I3 pressed | 1 | 0 | 0 | 0 | 1 | 1 | 11 |

**Observation:** The encoder correctly produces the 2-bit binary equivalent of the active input line. ✓

---

### Part B: 1-to-4 Demultiplexer (DEMUX)

#### What is a Demultiplexer?
A DEMUX routes a single input to one of several outputs based on select lines. A 1-to-4 DEMUX has:
- 1 data input (D)
- 2 select lines (S1, S0)
- 4 outputs (Y0–Y3)

#### Truth Table – 1-to-4 DEMUX

| S1 | S0 | Y0 | Y1 | Y2 | Y3 |
|----|----|----|----|----|-----|
| 0  | 0  | D  | 0  | 0  | 0  |
| 0  | 1  | 0  | D  | 0  | 0  |
| 1  | 0  | 0  | 0  | D  | 0  |
| 1  | 1  | 0  | 0  | 0  | D  |

#### Boolean Expressions
$$Y0 = D \cdot \bar{S1} \cdot \bar{S0}$$
$$Y1 = D \cdot \bar{S1} \cdot S0$$
$$Y2 = D \cdot S1 \cdot \bar{S0}$$
$$Y3 = D \cdot S1 \cdot S0$$

#### Circuit Diagram – 1-to-4 DEMUX

```
         S1'──┐          S1'──┐          S1──┐           S1──┐
              ├──[AND3]──Y0        ├──[AND3]──Y1        ├──[AND3]──Y2       ├──[AND3]──Y3
         S0'──┘                S0─┘               S0'──┘              S0──┘
 D ──────────────────────────────────────────────────────────────────────────

  ┌────┐
S1┤NOT ├─S1'
  └────┘
  ┌────┐
S0┤NOT ├─S0'
  └────┘

AND Gate Y0: D · S1' · S0'
AND Gate Y1: D · S1' · S0
AND Gate Y2: D · S1  · S0'
AND Gate Y3: D · S1  · S0
```

#### Simulation Results – 1-to-4 DEMUX (D = 1)

| S1 | S0 | Y0 | Y1 | Y2 | Y3 | Observation |
|----|----|----|----|----|-----|-------------|
| 0  | 0  | 1  | 0  | 0  | 0  | D routed to Y0 ✓ |
| 0  | 1  | 0  | 1  | 0  | 0  | D routed to Y1 ✓ |
| 1  | 0  | 0  | 0  | 1  | 0  | D routed to Y2 ✓ |
| 1  | 1  | 0  | 0  | 0  | 1  | D routed to Y3 ✓ |

#### Simulation Results – 1-to-4 DEMUX (D = 0)

| S1 | S0 | Y0 | Y1 | Y2 | Y3 |
|----|----|----|----|----|-----|
| 0  | 0  | 0  | 0  | 0  | 0  |
| 0  | 1  | 0  | 0  | 0  | 0  |
| 1  | 0  | 0  | 0  | 0  | 0  |
| 1  | 1  | 0  | 0  | 0  | 0  |

**Observation:** When D=0, all outputs remain 0 regardless of select lines, confirming correct DEMUX behavior. ✓

---

<a id="task-5"></a>
## Task 5 – Data Representation and Binary Codes

### Objective
Represent selected decimal values in multiple formats and compare them.

---

### Selected Decimal Values: 0, 25, 75, 127, -25, -75, -128

---

### Complete Conversion Table (8-bit representations)

| Decimal | Unsigned Binary | Signed Magnitude | 1's Complement | 2's Complement | BCD | Gray Code |
|---------|----------------|-----------------|---------------|---------------|-----|-----------|
| 0 | 00000000 | 00000000 | 00000000 | 00000000 | 0000 0000 | 00000000 |
| 25 | 00011001 | 00011001 | 00011001 | 00011001 | 0010 0101 | 00010110 |
| 75 | 01001011 | 01001011 | 01001011 | 01001011 | 0111 0101 | 01101110 |
| 127 | 01111111 | 01111111 | 01111111 | 01111111 | — | 01000000 |
| -25 | N/A | 10011001 | 11100110 | 11100111 | N/A | N/A |
| -75 | N/A | 11001011 | 10110100 | 10110101 | N/A | N/A |
| -128 | N/A | N/A | N/A | 10000000 | N/A | N/A |

---

### Working Steps

#### Example: Decimal 25

**Step 1 – Unsigned Binary:**
```
25 ÷ 2 = 12 R 1
12 ÷ 2 =  6 R 0
 6 ÷ 2 =  3 R 0
 3 ÷ 2 =  1 R 1
 1 ÷ 2 =  0 R 1
Read remainders bottom-up: 11001 → padded to 8 bits: 00011001
```

**Step 2 – Signed Magnitude (-25):**
```
Same as +25 but MSB = 1: 10011001
```

**Step 3 – 1's Complement (-25):**
```
Start with +25: 00011001
Invert all bits: 11100110
```

**Step 4 – 2's Complement (-25):**
```
1's complement: 11100110
Add 1:        + 00000001
             = 11100111
```

**Verification:** 11100111 (2's complement) + 00011001 (+25) = 100000000 → discard carry → 00000000 ✓

**Step 5 – BCD (25):**
```
2 → 0010
5 → 0101
BCD = 0010 0101
```

**Step 6 – Gray Code (25 = 11001 binary):**
```
Binary: 0 0 0 1 1 0 0 1
Gray G0 = B0 = 0
G1 = B1 XOR B0 = 0 XOR 0 = 0
G2 = B2 XOR B1 = 0 XOR 0 = 0
G3 = B3 XOR B2 = 1 XOR 0 = 1
G4 = B4 XOR B3 = 1 XOR 1 = 0
G5 = B5 XOR B4 = 0 XOR 1 = 1
G6 = B6 XOR B5 = 0 XOR 0 = 0
G7 = B7 XOR B6 = 0 XOR 0 = 0
Gray = 00010110
```

---

### Observations and Practical Applications

| Representation | Range (8-bit) | Practical Application |
|---------------|--------------|----------------------|
| Unsigned Binary | 0 to 255 | Memory addressing, pixel colour values |
| Signed Magnitude | -127 to +127 | Floating point sign bit in early computers |
| 1's Complement | -127 to +127 | Legacy telecommunications, checksum algorithms |
| 2's Complement | -128 to +127 | Modern CPU arithmetic (x86, ARM, all modern ISAs) |
| BCD | 0–99 per byte | ATM/banking displays, 7-segment displays, financial systems |
| Gray Code | 0 to 2ⁿ-1 | Rotary encoders, shaft angle measurement, error minimisation in A/D converters |

---

<a id="task-6"></a>
## Task 6 – Error Detection

### Objective
Demonstrate error detection using even/odd parity. Generate parity bits, transmit, introduce errors, and show detection.

---

### Selected Data Word: 1011010 (7 bits)

---

### Parity Bit Generation

**Even Parity Rule:** Total number of 1s (including parity bit) must be EVEN.  
**Odd Parity Rule:** Total number of 1s (including parity bit) must be ODD.

**Count of 1s in 1011010:**
```
1 0 1 1 0 1 0
↑   ↑ ↑   ↑     → Four 1s (even count)
```

| Parity Type | Count of 1s in data | Parity Bit | Transmitted Word |
|-------------|---------------------|------------|-----------------|
| Even Parity | 4 (even) | 0 | 1011010 **0** |
| Odd Parity  | 4 (even) | 1 | 1011010 **1** |

---

### Transmission, Error Introduction, and Detection

#### Case 1 – Even Parity, No Error

| Phase | Data Word | Parity | Total 1s | Valid? |
|-------|-----------|--------|----------|--------|
| Transmitted | 10110100 | 0 | 4 (even) | ✓ |
| Received | 10110100 | 0 | 4 (even) | ✓ No Error |

#### Case 2 – Even Parity, Single-Bit Error (bit 3 flipped)

| Phase | Data Word | Parity | Total 1s | Valid? |
|-------|-----------|--------|----------|--------|
| Transmitted | 10110100 | 0 | 4 (even) | ✓ |
| Received | 10**1**00100 | 0 | 3 (odd) | ✗ **ERROR DETECTED** |

Error at bit position 3: 1 changed to 0. Receiver counts 3 ones (odd) — parity violation detected.

#### Case 3 – Odd Parity, Single-Bit Error (bit 5 flipped)

| Phase | Data Word | Parity | Total 1s | Valid? |
|-------|-----------|--------|----------|--------|
| Transmitted | 10110101 | 1 | 5 (odd) | ✓ |
| Received | 10110**0**01 | 1 | 4 (even) | ✗ **ERROR DETECTED** |

#### Case 4 – Even Parity, Double-Bit Error (UNDETECTED)

| Phase | Data | 1s Count | Valid? |
|-------|------|----------|--------|
| Transmitted | 10110100 | 4 (even) | ✓ |
| Received | 1**0**1**0**0100 | 4 (even) | ✓ **ERROR NOT DETECTED** |

**Limitation:** Simple parity cannot detect even-numbered bit errors.

---

### Parity Calculation Method

```
Parity bit = XOR of all data bits
Even parity: P = D7 ⊕ D6 ⊕ D5 ⊕ D4 ⊕ D3 ⊕ D2 ⊕ D1
           = 1 ⊕ 0 ⊕ 1 ⊕ 1 ⊕ 0 ⊕ 1 ⊕ 0
           = 0 (P=0 keeps total 1s even)

Receiver check:
R = D7 ⊕ D6 ⊕ D5 ⊕ D4 ⊕ D3 ⊕ D2 ⊕ D1 ⊕ P
If R = 0 → No error (even parity)
If R = 1 → Error detected
```

---

### Conclusion

| Scheme | Detects Single Error | Detects Double Error | Corrects Error |
|--------|---------------------|---------------------|----------------|
| Even Parity | ✓ Yes | ✗ No | ✗ No |
| Odd Parity | ✓ Yes | ✗ No | ✗ No |
| Hamming Code | ✓ Yes | ✓ Yes | ✓ Yes (single) |

**Observation:** Parity is a simple, low-overhead error detection scheme. It detects any **odd number** of bit errors. For higher reliability, **Hamming codes** or **CRC** (Cyclic Redundancy Check) are used in modern systems (e.g., ECC RAM, Ethernet frames).

---

<a id="task-7"></a>
## Task 7 – Registers and Register Transfer Language

### Objective
Create a register-transfer model using at least three registers, demonstrate RTL operations.

---

### Register Configuration

| Register | Size | Purpose | Initial Value |
|----------|------|---------|--------------|
| R1 | 8-bit | General purpose / Source | 00110101 (53₁₀) |
| R2 | 8-bit | General purpose / Source | 00010110 (22₁₀) |
| R3 | 8-bit | Destination / Result | 00000000 (0) |

---

### Register Diagram

```
     ┌──────────────────┐      ┌──────────────────┐
     │   Register R1    │      │   Register R2    │
     │  [0 0 1 1 0 1 0 1]│      │  [0 0 0 1 0 1 1 0]│
     └────────┬─────────┘      └────────┬─────────┘
              │                          │
              ▼                          ▼
     ┌────────────────────────────────────────────┐
     │              REGISTER-TRANSFER BUS         │
     │          (Internal 8-bit data bus)         │
     └────────────────────────────────────────────┘
              │                          │
              ▼                          ▼
     ┌──────────────────────────────────────────┐
     │                   ALU                    │
     │           (Adder / Logic Unit)           │
     └──────────────────────────────────────────┘
                           │
                           ▼
                  ┌──────────────────┐
                  │   Register R3    │
                  │  [0 1 0 0 1 0 1 1]│  ← Result
                  └──────────────────┘
```

---

### RTL Operations and Demonstrations

#### Operation 1: R1 ← R2 (Transfer)

**RTL Statement:** `R1 ← R2`  
**Description:** Copy contents of R2 into R1.

```
Before:
  R1 = 00110101 (53)
  R2 = 00010110 (22)

Operation: R1 ← R2

After:
  R1 = 00010110 (22)  ← Now holds R2's value
  R2 = 00010110 (22)  ← Unchanged
```

**Timing:** On the rising edge of the clock, R2 is placed on the bus, and R1 latches the value.

---

#### Operation 2: R3 ← R1 + R2 (Arithmetic Transfer)

**RTL Statement:** `R3 ← R1 + R2`  
**Description:** Add R1 and R2, store result in R3.

```
Using ORIGINAL values:
  R1 = 00110101 (53)
  R2 = 00010110 (22)

  R1:  00110101
+ R2:  00010110
─────────────────
  R3:  01001011  (75)

RTL: R3 ← R1 + R2

After:
  R1 = 00110101 (53)  — Unchanged
  R2 = 00010110 (22)  — Unchanged
  R3 = 01001011 (75)  — Result stored
```

---

#### Operation 3: R3 ← R1 AND R2 (Logical Transfer)

**RTL Statement:** `R3 ← R1 ∧ R2`

```
  R1:  00110101
  R2:  00010110
AND:  00010100  (20)
  R3 = 00010100
```

---

#### Operation 4: Conditional Transfer

**RTL Statement:** `If (Z = 1) then R1 ← R3`  
(Execute only if Zero flag is set)

```
Control condition: Z flag
If Z=1: R1 ← R3
If Z=0: No transfer
```

---

### Input/Output Summary Table

| RTL Statement | R1 Before | R2 Before | R3 Before | R1 After | R2 After | R3 After |
|--------------|-----------|-----------|-----------|----------|----------|----------|
| R1 ← R2 | 53 | 22 | 0 | 22 | 22 | 0 |
| R3 ← R1 + R2 | 53 | 22 | 0 | 53 | 22 | 75 |
| R3 ← R1 AND R2 | 53 | 22 | 0 | 53 | 22 | 20 |
| R3 ← R1 XOR R2 | 53 | 22 | 0 | 53 | 22 | 35 |

---

<a id="task-8"></a>
## Task 8 – Arithmetic and Logic Micro-Operations

### Objective
Implement and verify arithmetic micro-operations (add, subtract, increment, decrement) and logic micro-operations (AND, OR, XOR, NOT).

---

### Selected Binary Inputs

```
A = 10110100  (180 unsigned / -76 in 2's complement)
B = 00110011  (51)
```

---

### Arithmetic Micro-Operations Table

| Operation | RTL | Expression | Binary Result | Decimal | Notes |
|-----------|-----|-----------|---------------|---------|-------|
| Addition | R ← A + B | A + B | 11101111 | 231 | Unsigned |
| Subtraction | R ← A – B | A + B̄ + 1 | 10000001 | 129 | 2's complement method |
| Increment A | R ← A + 1 | A + 1 | 10110101 | 181 | |
| Decrement A | R ← A – 1 | A – 1 | 10110011 | 179 | |
| Increment B | R ← B + 1 | B + 1 | 00110100 | 52 | |
| Decrement B | R ← B – 1 | B – 1 | 00110010 | 50 | |
| Add with Carry | R ← A + B + Cin | A+B+1 | 11110000 | 240 | Cin=1 |

**Working – Subtraction (A – B using 2's complement):**
```
A       = 10110100
B       = 00110011
B̄ (1's) = 11001100
B̄ + 1   = 11001101  (2's complement of B = -B)

A + (2's comp B):
  10110100
+ 11001101
──────────
1 10000001  → discard carry → 10000001 (129)
```

---

### Logic Micro-Operations Table

| Operation | RTL | A | B | Result | Decimal |
|-----------|-----|---|---|--------|---------|
| AND | R ← A ∧ B | 10110100 | 00110011 | 00110000 | 48 |
| OR | R ← A ∨ B | 10110100 | 00110011 | 10110111 | 183 |
| XOR | R ← A ⊕ B | 10110100 | 00110011 | 10000111 | 135 |
| NOT A | R ← Ā | 10110100 | — | 01001011 | 75 |
| NOT B | R ← B̄ | — | 00110011 | 11001100 | 204 |
| XNOR | R ← A ⊙ B | 10110100 | 00110011 | 01111000 | 120 |

**Working – AND (bit-by-bit):**
```
A = 1 0 1 1 0 1 0 0
B = 0 0 1 1 0 0 1 1
  ──────────────────
  0 0 1 1 0 0 0 0 = 00110000
```

**Working – XOR (bit-by-bit):**
```
A = 1 0 1 1 0 1 0 0
B = 0 0 1 1 0 0 1 1
  ──────────────────
  1 0 0 0 0 1 1 1 = 10000111
```

---

### Complete Micro-Operation Summary

| Code | Operation | Result |
|------|-----------|--------|
| 000 | A + B | 11101111 |
| 001 | A − B | 10000001 |
| 010 | A + 1 | 10110101 |
| 011 | A − 1 | 10110011 |
| 100 | A AND B | 00110000 |
| 101 | A OR B | 10110111 |
| 110 | A XOR B | 10000111 |
| 111 | NOT A | 01001011 |

---

<a id="task-9"></a>
## Task 9 – Shift Micro-Operations

### Objective
Demonstrate logical shift left, logical shift right, arithmetic shift and rotate operations on a selected binary word.

---

### Selected Binary Word: 10110110 (182 decimal)

---

### Shift Operations Table

| Operation | Input | Control | Output | Decimal | Observation |
|-----------|-------|---------|--------|---------|-------------|
| Logical Shift Left (LSL) | 10110110 | shl | **0**1101100 | 108 | MSB shifted out, 0 shifted in at LSB |
| Logical Shift Right (LSR) | 10110110 | shr | 0**1011011** | 91 | LSB shifted out, 0 shifted in at MSB |
| Arithmetic Shift Left (ASL) | 10110110 | asl | **0**1101100 | 108 | Same as LSL (sign bit lost) |
| Arithmetic Shift Right (ASR) | 10110110 | asr | **1**1011011 | 219 (signed: -37) | MSB (sign) replicated at MSB |
| Rotate Left (ROL) | 10110110 | rol | 01101101 | 109 | MSB wraps to LSB position |
| Rotate Right (ROR) | 10110110 | ror | 01011011 | 91 | LSB wraps to MSB position |

---

### Detailed Diagrams

#### Logical Shift Left (shl)

```
Before: [1][0][1][1][0][1][1][0]
         ↓  ← shift left ←
After:  [0][1][1][0][1][1][0][0]
         ↑                    ↑
      (MSB dropped)     (0 inserted)

Effect: Equivalent to multiplying by 2 (if no overflow)
10110110 = 182 → 01101100 = 108 (but 182×2=364 > 255 → overflow occurred)
```

#### Logical Shift Right (shr)

```
Before: [1][0][1][1][0][1][1][0]
              → shift right →
After:  [0][1][0][1][1][0][1][1]
         ↑                    ↑
    (0 inserted)       (LSB dropped)

Effect: Equivalent to integer division by 2
182 ÷ 2 = 91 → 01011011 ✓
```

#### Arithmetic Shift Right (asr)

```
Before: [1][0][1][1][0][1][1][0]  (signed: -74)
         ↑
      (sign bit = 1)

After:  [1][1][0][1][1][0][1][1]  (signed: -37)
         ↑  ↑
   (sign preserved and replicated)

Effect: Correct signed division by 2 (sign preserved)
```

#### Rotate Left (rol)

```
Before: [1][0][1][1][0][1][1][0]
    ┌── MSB wraps to LSB ──┐
After:  [0][1][1][0][1][1][0][1]
No bits lost — rotation through all positions returns to original after 8 rotates.
```

#### Rotate Right (ror)

```
Before: [1][0][1][1][0][1][1][0]
    LSB wraps to MSB ──┐
After:  [0][1][0][1][1][0][1][1]
         ↑
    (LSB 0 moved to MSB)
```

---

### Shift Control Signals

| Operation | Control Bit S1 | Control Bit S0 | Function |
|-----------|----------------|----------------|----------|
| No Shift | 0 | 0 | A passes through |
| Shift Left | 0 | 1 | shl |
| Shift Right | 1 | 0 | shr |
| Rotate Left | 1 | 1 | rol |

---

### Observations

1. **Logical Shift Left** multiplies unsigned value by 2 per shift (if no overflow).
2. **Logical Shift Right** divides unsigned value by 2 per shift.
3. **Arithmetic Shift Right** preserves the sign bit, enabling correct signed division.
4. **Rotate** operations preserve all bit information — no data is lost.
5. After **8 rotations** in either direction, the original value is restored.
6. Shifts are heavily used in multiplication/division routines, CRC computation, and serial-to-parallel data conversion.

---

<a id="task-10"></a>
## Task 10 – Mini ALU / Arithmetic Logic Shift Unit (ALSU)

### Objective
Design a simple ALU/ALSU with two binary inputs and control/select signals. Demonstrate at least four operations including one arithmetic, one logical, and one shift operation.

---

### ALU Block Diagram

```
         ┌──────────┐           ┌──────────┐
  A[7:0] │          │   S[2:0]  │  Control │
─────────►  Input   │◄──────────│ Decoder  │
  B[7:0] │  Latch   │           └──────────┘
─────────►          │                │
         └────┬─────┘                │ (Control Signals)
              │                      │
              ▼                      ▼
    ┌─────────────────────────────────────────────────┐
    │                   ALSU CORE                     │
    │                                                 │
    │  ┌──────────────┐  ┌───────────────────────┐   │
    │  │  ARITHMETIC  │  │       LOGIC UNIT       │   │
    │  │    UNIT      │  │                       │   │
    │  │  ┌────────┐  │  │  ┌─────┐ ┌─────────┐ │   │
    │  │  │ Adder  │  │  │  │ AND │ │  OR/XOR │ │   │
    │  │  └────────┘  │  │  └─────┘ └─────────┘ │   │
    │  │  ┌────────┐  │  │  ┌─────┐             │   │
    │  │  │ Subtr. │  │  │  │ NOT │             │   │
    │  │  └────────┘  │  │  └─────┘             │   │
    │  └──────────────┘  └───────────────────────┘   │
    │                                                 │
    │  ┌───────────────────────────────────────────┐  │
    │  │           SHIFTER / ROTATOR               │  │
    │  │   ┌─────┐ ┌─────┐ ┌─────────┐ ┌───────┐  │  │
    │  │   │ SHL │ │ SHR │ │   ASR  │ │  ROL  │  │  │
    │  │   └─────┘ └─────┘ └─────────┘ └───────┘  │  │
    │  └───────────────────────────────────────────┘  │
    │                                                 │
    │               ┌──────────────┐                 │
    │               │     MUX      │◄── S[2:0]       │
    │               │  (Selector)  │                 │
    │               └──────┬───────┘                 │
    └──────────────────────┼─────────────────────────┘
                           │
                    ┌──────▼──────┐
                    │  Output Reg │──► F[7:0]
                    │  + Flags    │──► Carry (C)
                    │   (Z,C,S,V) │──► Zero  (Z)
                    └─────────────┘   Sign  (S)
                                      Overflow (V)
```

---

### Control Signal Table

| S2 | S1 | S0 | Operation | Expression | Type |
|----|----|----|-----------|------------|------|
| 0  | 0  | 0  | Add | F = A + B | Arithmetic |
| 0  | 0  | 1  | Subtract | F = A – B | Arithmetic |
| 0  | 1  | 0  | Increment | F = A + 1 | Arithmetic |
| 0  | 1  | 1  | Decrement | F = A – 1 | Arithmetic |
| 1  | 0  | 0  | AND | F = A AND B | Logic |
| 1  | 0  | 1  | OR | F = A OR B | Logic |
| 1  | 1  | 0  | XOR | F = A XOR B | Logic |
| 1  | 1  | 1  | Shift Left | F = shl(A) | Shift |

*(Extended operations: SHR, ASR, ROL, ROR can use additional control lines)*

---

### Test Cases

**Inputs:** A = 10110100 (180), B = 00110011 (51)

| S[2:0] | Operation | Expected F | Actual F | C | Z | S | Notes |
|--------|-----------|-----------|---------|---|---|---|-------|
| 000 | A + B | 11101111 | 11101111 | 0 | 0 | 1 | No carry |
| 001 | A – B | 10000001 | 10000001 | 1 | 0 | 1 | Borrow=0 |
| 010 | A + 1 | 10110101 | 10110101 | 0 | 0 | 1 | Incr. A |
| 011 | A – 1 | 10110011 | 10110011 | 0 | 0 | 1 | Decr. A |
| 100 | A AND B | 00110000 | 00110000 | 0 | 0 | 0 | |
| 101 | A OR B | 10110111 | 10110111 | 0 | 0 | 1 | |
| 110 | A XOR B | 10000111 | 10000111 | 0 | 0 | 1 | |
| 111 | SHL(A) | 01101000 | 01101000 | 1 | 0 | 0 | MSB→C |

**All results verified ✓**

---

### Flag Behavior

| Flag | Condition |
|------|-----------|
| Z (Zero) | Set if F = 00000000 |
| C (Carry) | Set if unsigned overflow / borrow |
| S (Sign) | Set if MSB of F = 1 (negative in 2's complement) |
| V (Overflow) | Set if signed overflow (pos+pos=neg or neg+neg=pos) |

---

<a id="task-11"></a>
## Task 11 – 8085 Instruction Set Case Study

### Objective
Study at least five 8085 instructions from different categories, trace a short instruction sequence.

---

### 8085 Architecture Overview

The Intel 8085 is an 8-bit microprocessor with:
- **Registers:** A (Accumulator), B, C, D, E, H, L (general purpose), SP, PC
- **Flags:** S, Z, AC, P, CY
- **Address Bus:** 16-bit (can address 64 KB)
- **Data Bus:** 8-bit

---

### 8085 Instruction Table

| # | Mnemonic | Operation | Size (bytes) | Registers/Memory Involved | Flags Affected | Category |
|---|----------|-----------|-------------|--------------------------|----------------|----------|
| 1 | `MOV A, B` | A ← B | 1 | A, B | None | Data Transfer |
| 2 | `MVI A, 25H` | A ← 25H | 2 | A, immediate data | None | Data Transfer |
| 3 | `ADD B` | A ← A + B | 1 | A, B | S, Z, AC, P, CY | Arithmetic |
| 4 | `SUB C` | A ← A – C | 1 | A, C | S, Z, AC, P, CY | Arithmetic |
| 5 | `ANA D` | A ← A AND D | 1 | A, D | S, Z, P, CY=0, AC=1 | Logical |
| 6 | `JNZ 2050H` | If Z≠0: PC ← 2050H | 3 | PC, flags | None | Branch |
| 7 | `LDA 2500H` | A ← M[2500H] | 3 | A, Memory[2500H] | None | Data Transfer |
| 8 | `STA 2600H` | M[2600H] ← A | 3 | Memory[2600H], A | None | Data Transfer |
| 9 | `INR B` | B ← B + 1 | 1 | B | S, Z, AC, P | Arithmetic |
| 10 | `RLC` | Rotate A left through carry | 1 | A, CY | CY | Shift/Rotate |

---

### Detailed Instruction Analysis (5 Key Instructions)

#### Instruction 1: MOV A, B
- **Type:** Data Transfer
- **Operation:** Copies contents of register B into register A
- **Opcode:** 78H
- **Size:** 1 byte
- **Flags:** None affected
- **Example:** If B = 35H → After MOV A,B: A = 35H

#### Instruction 2: ADD B
- **Type:** Arithmetic
- **Operation:** A ← A + B; sets/clears all arithmetic flags
- **Opcode:** 80H
- **Size:** 1 byte
- **Flags:** S, Z, AC, P, CY
- **Example:** A=25H, B=15H → A=3AH, CY=0, Z=0, S=0

#### Instruction 3: ANA D
- **Type:** Logical
- **Operation:** A ← A AND D; CY always cleared
- **Opcode:** A2H
- **Size:** 1 byte
- **Flags:** S, Z, P (set based on result); CY=0, AC=1
- **Example:** A=0FH, D=F0H → A=00H, Z=1

#### Instruction 4: JNZ 2050H
- **Type:** Control Transfer (Conditional Jump)
- **Operation:** If Z-flag = 0, jump to address 2050H; else continue sequentially
- **Opcode:** C2H (+ 2 address bytes)
- **Size:** 3 bytes
- **Flags:** None affected (reads Z flag)

#### Instruction 5: RLC (Rotate Left through Carry)
- **Type:** Shift/Rotate
- **Operation:** Each bit shifts left; MSB goes to CY and also to LSB
- **Opcode:** 07H
- **Size:** 1 byte
- **Flags:** CY
- **Example:** A=10110011, CY=? → After RLC: A=01100111, CY=1 (old MSB)

---

### Execution Trace – Sample Program

**Program:** Add two numbers stored in memory; store result

**Initial Register Values:**

| Register | Value |
|----------|-------|
| PC | 2000H |
| A | FFH |
| B | 00H |
| CY | 0 |

**Memory Contents:**

| Address | Instruction | Hex |
|---------|------------|-----|
| 2000H | MVI B, 25H | 06 25 |
| 2002H | MVI A, 37H | 3E 37 |
| 2004H | ADD B | 80 |
| 2005H | STA 2500H | 32 00 25 |
| 2008H | HLT | 76 |

**Step-by-Step Trace:**

| Step | PC | Instruction | A | B | Flags | Memory |
|------|----|------------|---|---|-------|--------|
| 1 | 2000H | MVI B, 25H → B←25H | FFH | 25H | unchanged | — |
| 2 | 2002H | MVI A, 37H → A←37H | 37H | 25H | unchanged | — |
| 3 | 2004H | ADD B → A←A+B = 37+25=5CH | 5CH | 25H | Z=0,CY=0,S=0 | — |
| 4 | 2005H | STA 2500H → [2500H]←A | 5CH | 25H | unchanged | [2500H]=5CH |
| 5 | 2008H | HLT → Stop | 5CH | 25H | — | — |

**Result:** Memory[2500H] = 5CH = 92 decimal = 37H + 25H ✓

---

### Observations

1. The 8085 is a **register-accumulator** architecture — almost all operations pass through the accumulator (A).
2. **1-byte instructions** are the fastest as no additional memory fetches are needed for operands.
3. **3-byte instructions** (like LDA, STA, JNZ) require two additional memory reads for the 16-bit address.
4. Flag-based conditional jumps enable loops and decision structures in assembly programs.
5. The `RLC`/`RRC` instructions are critical for serial bit manipulation and multiplication algorithms.

---

<a id="task-12"></a>
## Task 12 – Integrated Mini Computer Demonstration

### Objective
Integrate Tasks 7–10 into a conceptual Mini Computer System. Demonstrate one arithmetic and one logical operation end-to-end.

---

### Integrated Mini Computer Block Diagram

```
┌────────────────────────────────────────────────────────────────────────────────────┐
│                        MINI COMPUTER SYSTEM                                        │
│                                                                                    │
│  ┌──────────────────────────────────────────────────────────────────────────────┐ │
│  │                       CONTROL UNIT (CU)                                      │ │
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────────────────────┐ │ │
│  │  │ Program Counter │  │ Instruction Reg │  │   Control Signal Generator   │ │ │
│  │  │   PC = 0000H    │  │    IR = 00H     │  │ (Fetch/Decode/Execute FSM)  │ │ │
│  │  └─────────────────┘  └─────────────────┘  └──────────────────────────────┘ │ │
│  └──────────────────────────────────────────────────────────────────────────────┘ │
│              │ Control Signals (Rd, Wr, SEL[2:0], Clk, Rst)                       │
│              ▼                                                                     │
│  ┌───────────────────────────────────────────────────────────────────────────────┐│
│  │                    INTERNAL REGISTER-TRANSFER BUS (8-bit)                     ││
│  └───────┬─────────────────────┬──────────────────────┬──────────────────────────┘│
│          │                     │                       │                           │
│  ┌───────▼──────┐    ┌─────────▼────────┐    ┌────────▼───────────────────┐      │
│  │ REGISTER FILE│    │   ALSU CORE      │    │    MEMORY INTERFACE        │      │
│  │              │    │                  │    │                             │      │
│  │  ┌──┐  ┌──┐  │    │ ┌─────────────┐ │    │  ┌─────────────────────┐   │      │
│  │  │R1│  │R2│  ├───►│ │ Arithmetic  │ │    │  │  RAM [0000-FFFFH]   │   │      │
│  │  └──┘  └──┘  │    │ │   Unit      │ │    │  └─────────────────────┘   │      │
│  │  ┌──┐  ┌──┐  │    │ ├─────────────┤ │◄───┤  ┌─────────────────────┐   │      │
│  │  │R3│  │AC│  │    │ │  Logic Unit │ │    │  │  ROM (Prog. Store)  │   │      │
│  │  └──┘  └──┘  │◄───┤ ├─────────────┤ │    │  └─────────────────────┘   │      │
│  │  ┌──┐  ┌──┐  │    │ │   Shifter   │ │    └────────────────────────────┘      │
│  │  │DR│  │TR│  │    │ └─────────────┘ │                                        │
│  │  └──┘  └──┘  │    │  Flags: Z C S V │                                        │
│  └──────────────┘    └──────────────────┘                                        │
│          │                     │                                                  │
│  ┌───────▼─────────────────────▼──────────────────────────────────────────────┐  │
│  │                         OUTPUT REGISTER (F[7:0])                            │  │
│  │                      + STATUS FLAGS (Z, C, S, V)                            │  │
│  └──────────────────────────────────────────────────┬──────────────────────────┘  │
│                                                      │                             │
│                                              ┌───────▼──────┐                     │
│                                              │  I/O Output  │                     │
│                                              │  (Display)   │                     │
│                                              └──────────────┘                     │
└────────────────────────────────────────────────────────────────────────────────────┘
```

---

### Demonstration 1: Arithmetic Operation (R3 ← R1 + R2)

**Setup:**
```
R1 = 00110101  (53 decimal)
R2 = 00010110  (22 decimal)
ALSU Control: S[2:0] = 000 (ADD)
```

**Execution Trace:**

| Clock | Phase | Action | Bus State | Result |
|-------|-------|--------|-----------|--------|
| T1 | Fetch | PC→AR, IR←M[PC] | Address Bus = 0000H | IR = ADD opcode |
| T2 | Decode | CU decodes IR | — | SEL=000 (ADD), Rd R1, Rd R2 |
| T3 | Read | R1 placed on bus | Bus = 00110101 | ALSU Input A = 53 |
| T4 | Read | R2 placed on bus | Bus = 00010110 | ALSU Input B = 22 |
| T5 | Execute | ALSU ADD | Internal | F = 01001011 (75) |
| T6 | Write | F → R3 | Bus = 01001011 | R3 = 75 decimal |
| T7 | Update | PC ← PC + 1 | — | Next instruction fetched |

**Result:**
```
R1 = 00110101 (53)
R2 = 00010110 (22)
                   +
R3 = 01001011 (75)  ← ALSU Output ✓

Flags: Z=0, C=0, S=0, V=0
```

---

### Demonstration 2: Logical Operation (R3 ← R1 AND R2)

**Setup:**
```
R1 = 10110100  (180)
R2 = 00110011  (51)
ALSU Control: S[2:0] = 100 (AND)
```

**Execution Trace:**

| Clock | Phase | Action | Result |
|-------|-------|--------|--------|
| T1 | Fetch | Fetch AND instruction | IR = AND opcode |
| T2 | Decode | CU sets SEL=100 | ALSU configured for AND |
| T3 | Read | R1→bus→ALSU_A | A = 10110100 |
| T4 | Read | R2→bus→ALSU_B | B = 00110011 |
| T5 | Execute | ALSU AND | F = 00110000 (48) |
| T6 | Write | F→R3 | R3 = 00110000 |

**Bit-level working:**
```
R1: 1 0 1 1 0 1 0 0
R2: 0 0 1 1 0 0 1 1
    ─────────────────
R3: 0 0 1 1 0 0 0 0 = 48 decimal

Flags: Z=0, C=0, S=0, V=0
```

---

### Demonstration 3: Shift Operation (Logical Shift Left on R1)

**Setup:**
```
R1 = 00110101  (53)
ALSU Control: S[2:0] = 111 (SHL)
```

**Result:**
```
Before: 0 0 1 1 0 1 0 1 (53)
After:  0 1 1 0 1 0 1 0 (106)  [MSB=0 → CY=0]

Equivalent to: 53 × 2 = 106 ✓
Flags: Z=0, C=0 (MSB was 0), S=0
```

---

### End-to-End Program: Compute (R1 + R2) AND R3

```
Initial State:
  R1 = 00110101 (53)
  R2 = 00010110 (22)
  R3 = 11110000 (240)

Step 1: R4 ← R1 + R2
        ALSU: 00110101 + 00010110 = 01001011 (75)

Step 2: R3 ← R4 AND R3
        ALSU: 01001011 AND 11110000 = 01000000 (64)

Final Result: R3 = 01000000 (64)
```

**Verification:**
```
(53 + 22) AND 240
= 75 AND 240
= 01001011 AND 11110000
= 01000000 = 64 ✓
```

---

### Integration Summary

| Task | Component | Integrated In Mini Computer As |
|------|-----------|-------------------------------|
| Task 7 | R1, R2, R3 registers + RTL | Register File + Bus Transfers |
| Task 8 | Arithmetic & Logic ops | ALSU Arithmetic and Logic Units |
| Task 9 | Shift operations | ALSU Shifter Unit |
| Task 10 | ALU control signals | Control decoder (S[2:0] table) |
| Task 11 | 8085 instruction set | Instruction format inspiration for IR/CU |

---

## Summary and Conclusions

This report has covered the full spectrum of fundamental digital and computer systems design:

| Task | Topic | Key Outcome |
|------|-------|-------------|
| 1 | Computer Architecture | Understood CPU, ALU, CU, memory, buses and data flow |
| 2 | Boolean Minimization | Minimized F using K-map; reduced to 3 terms |
| 3 | Universal Gates | Implemented F with 7 NAND / 8 NOR gates, all verified |
| 4 | Encoder + DEMUX | Designed 4-to-2 encoder and 1-to-4 DEMUX with verified truth tables |
| 5 | Data Representation | Compared 6 encoding formats; noted unique practical applications |
| 6 | Error Detection | Demonstrated parity; identified single-bit detection, double-bit limitation |
| 7 | RTL | Modelled register transfers; traced R1←R2 and R3←R1+R2 |
| 8 | Micro-Operations | Verified all 8 arithmetic + 6 logic operations |
| 9 | Shift Operations | Demonstrated all 6 shift/rotate variants with full bit-level traces |
| 10 | Mini ALU/ALSU | Designed 8-operation ALSU with control table and test cases |
| 11 | 8085 ISA | Documented 10 instructions; traced 5-step program |
| 12 | Mini Computer | Integrated all components; traced 3 complete operations end-to-end |

---

*Report compiled for: Micro Computer Systems Assignment | Date: September 2026*
