# COA Mini-Computer Dashboard & Micro-Systems Architecture

An interactive simulation platform, educational visualizer, and experiential learning laboratory for **Computer Organization and Architecture (COA)**.

This repository integrates an interactive **React + TypeScript + Vite** web dashboard, circuit designs in **HNeemann Digital** and **Logisim**, Python hardware simulation scripts, and detailed architectural technical documentation across 12 foundational tasks.

---

## 🌟 Key Features

### 🖥️ Interactive Web Dashboard
- **8085 Microprocessor Workbench**: Interactive assembly playground, register tracking (`A`, `B`, `C`, `D`, `E`, `H`, `L`, `PC`, `SP`), flag inspection (`S`, `Z`, `AC`, `P`, `CY`), and step-by-step trace visualization.
- **ALSU & RTL Workbench**: Interactive 4-Bit Arithmetic Logic Shift Unit (ALSU) demonstration with micro-operation selection and status flags.
- **Integrated Mini-Computer Simulation**: Cycle-accurate visualization of fetch, decode, execute stages, common bus transactions, accumulator, and memory buffers.
- **Digital Logic & K-Map Visualizer**: Karnaugh map minimization, truth table visualizers, NAND/NOR universal gate conversions, and logic analyzer scope.
- **Binary Data & Error Detection**: 2's complement arithmetic, IEEE 754 floating-point breakdown, BCD encodings, and parity generator/checker.

### 🔌 Digital Logic Circuits (.dig & .circ)
- **Task 1**: System Bus Structure & Functional Units (`Task1_System_Bus_Digital.dig`)
- **Task 2**: Boolean Logic & Minimization (`Task2_Boolean_Digital.dig`)
- **Task 3**: NAND & NOR Universal Gate Implementations (`Task3_NAND_Only_Digital.dig`, `Task3_NOR_Only_Digital.dig`)
- **Task 4**: Priority Encoder & Demultiplexer (`Task4_Priority_Encoder_Digital.dig`, `Task4_Demultiplexer_Digital.dig`)
- **Task 6**: Parity Generator and Checker (`Task6_Parity_Generator_Checker_Digital.dig`)
- **Task 7**: Common Register Bus (`Task7_Common_Bus_Digital.dig`)
- **Task 8**: Arithmetic and Logic Micro-Operations (`Task8_Arithmetic_Logic_Digital.dig`)
- **Task 10**: 4-Bit ALSU (`Task10_4Bit_ALSU_Digital.dig`)
- **Task 12**: Integrated Mini-Computer (`Task12_Mini_Computer_Digital.dig`, `mini_computer_circuits.circ`)

### 🐍 Simulation & Tools
- `mini_computer_simulation.py`: Command-line Python simulation modeling memory, CPU registers, ALU operations, and program execution.
- `generate_diagrams.py`: Automated schematic diagram generator.
- `generate_docx_report.py`: Automated documentation and academic report generator.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+) & npm
- [Python 3.8+](https://www.python.org/)
- Java Runtime Environment (JRE 8+) for Logisim and Digital simulator

### 1. Web Dashboard

Install dependencies and start the local development server:

```bash
# Install dependencies
npm install

# Start Vite development server
npm run dev
```

Navigate to `http://localhost:5173` to explore the interactive visualizers.

To build for production or run the companion Node server:
```bash
npm run build
npm start
```

### 2. Python Mini-Computer Simulation

Run the CLI-based cycle simulation:
```bash
python mini_computer_simulation.py
```

### 3. Digital Logic Simulator

To open and simulate the `.dig` circuit files:
- Run `Launch_Digital.bat` (Windows) or execute `Digital/Digital.jar` with Java:
  ```bash
  java -jar Digital/Digital.jar
  ```
- Open any of the `Task*.dig` files located in the project root.

---

## 📂 Project Structure

```
.
├── Digital/                  # HNeemann Digital circuit simulator distribution
├── figures/                  # Architectural diagrams & schematics
├── public/                   # Static assets for the web dashboard
├── src/                      # React + TypeScript frontend source code
│   ├── components/           # Interactive workbenches, visualizers & circuit diagrams
│   ├── utils/                # Audio effects and helper utilities
│   ├── App.tsx               # Main application view with navigation tabs
│   └── main.tsx              # Application entrypoint
├── Task*.dig                 # Digital logic circuit implementations
├── mini_computer_circuits.circ # Logisim circuit implementation
├── mini_computer_simulation.py # Python computer architecture simulator
├── generate_diagrams.py      # Diagram generation script
├── generate_docx_report.py   # Report builder script
├── Micro_Systems_Report.md   # Full assignment & technical architecture report
└── package.json              # Project dependencies and npm scripts
```

---

## 📜 Coursework & Learning Tasks

| Task | Title | Description |
|:---:|:---|:---|
| **1** | System Bus & Functional Units | Von Neumann architecture, CPU, Memory, I/O, control/address/data buses. |
| **2** | Boolean Logic Design | K-map optimization, SOP/POS expressions, standard gate implementations. |
| **3** | Universal Gates | Pure NAND and NOR logic implementations. |
| **4** | Encoder & Demux | 8-to-3 Priority Encoder & 1-to-8 Demultiplexer. |
| **5** | Data Representation | 2's complement, sign-magnitude, fixed-point and IEEE 754 conversions. |
| **6** | Error Detection | Even/odd parity generator and parity checker circuits. |
| **7** | Registers & RTL | Register transfer language, shared tri-state common bus. |
| **8** | ALU Micro-Operations | Add, subtract, increment, logic AND/OR/XOR/NOT operations. |
| **9** | Shift Micro-Operations | Logical shift, circular shift, and arithmetic shift. |
| **10** | 4-Bit ALSU | Integrated Arithmetic Logic Shift Unit with mode and function select. |
| **11** | 8085 Architecture | Instruction execution, addressing modes, and cycle timing breakdown. |
| **12** | Integrated Mini Computer | End-to-end multi-instruction computer executing stored programs. |

---

## 📄 License

This project is created for educational and academic exploration in Computer Organization & Architecture.
