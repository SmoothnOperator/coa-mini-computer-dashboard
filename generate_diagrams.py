import matplotlib.pyplot as plt
import matplotlib.patches as patches
import numpy as np
import os

os.makedirs('figures', exist_ok=True)
plt.rcParams['font.sans-serif'] = 'DejaVu Sans'
plt.rcParams['font.family'] = 'sans-serif'

# -------------------------------------------------------------
# FIG 1: Functional Units and Bus Structure of a Basic Computer
# -------------------------------------------------------------
def create_fig1():
    fig, ax = plt.subplots(figsize=(10, 6), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')

    # Title
    ax.text(50, 96, "Functional Units & Bus Interconnection Architecture", 
            ha='center', va='center', fontsize=14, fontweight='bold', color='#1A365D')

    # CPU Container
    cpu_rect = patches.FancyBboxPatch((4, 25), 40, 65, boxstyle="round,pad=1.5", 
                                      ec="#2B6CB0", fc="#EBF8FF", lw=2, linestyle='--')
    ax.add_patch(cpu_rect)
    ax.text(24, 86, "CENTRAL PROCESSING UNIT (CPU)", ha='center', va='center', 
            fontsize=11, fontweight='bold', color='#2B6CB0')

    # Inside CPU: Control Unit
    cu_rect = patches.Rectangle((7, 66), 34, 15, ec="#2C5282", fc="#BEE3F8", lw=1.5)
    ax.add_patch(cu_rect)
    ax.text(24, 73.5, "Control Unit (CU)\n[Timing, Decoders, Sequencer]", ha='center', va='center', 
            fontsize=9, fontweight='bold', color='#1A365D')

    # Inside CPU: Registers
    reg_rect = patches.Rectangle((7, 47), 34, 15, ec="#2C5282", fc="#BEE3F8", lw=1.5)
    ax.add_patch(reg_rect)
    ax.text(24, 54.5, "Internal Registers\n[PC, IR, MAR, MDR, ACC, GP Regs]", ha='center', va='center', 
            fontsize=9, fontweight='bold', color='#1A365D')

    # Inside CPU: ALU
    alu_poly = patches.Polygon([[7, 28], [41, 28], [37, 41], [27, 41], [24, 38], [21, 41], [11, 41]], 
                               closed=True, ec="#2C5282", fc="#90CDF4", lw=1.5)
    ax.add_patch(alu_poly)
    ax.text(24, 34, "ALU & Status Flags (Z, S, CY, V)", ha='center', va='center', 
            fontsize=9, fontweight='bold', color='#1A365D')

    # Memory Subsystem
    mem_rect = patches.Rectangle((66, 56), 28, 30, ec="#276749", fc="#F0FFF4", lw=2)
    ax.add_patch(mem_rect)
    ax.text(80, 77, "MEMORY SUBSYSTEM", ha='center', va='center', fontsize=11, fontweight='bold', color="#276749")
    ax.text(80, 68, "- Primary RAM / ROM\n- Instruction & Data Cache\n- Memory Address Map", ha='center', va='center', 
            fontsize=8.5, color="#22543D")

    # I/O Subsystem
    io_rect = patches.Rectangle((66, 12), 28, 32, ec="#C05621", fc="#FFFAF0", lw=2)
    ax.add_patch(io_rect)
    ax.text(80, 34, "I/O SUBSYSTEM", ha='center', va='center', fontsize=11, fontweight='bold', color="#C05621")
    ax.text(80, 24, "- Keyboard, Display Interface\n- Serial / Parallel Ports\n- Device Controllers", ha='center', va='center', 
            fontsize=8.5, color="#7B341E")

    # Buses (Control, Address, Data)
    # Bus backbone lines
    # Control Bus (top, red/purple)
    ax.plot([47, 63], [75, 75], color="#805AD5", lw=3.5)
    ax.text(55, 77.5, "Control Bus", ha='center', va='bottom', fontsize=8.5, fontweight='bold', color="#6B46C1")
    # Bi-directional arrows CPU <-> Memory
    ax.annotate('', xy=(44, 75), xytext=(48, 75), arrowprops=dict(arrowstyle="<->", color="#805AD5", lw=2))
    ax.annotate('', xy=(66, 75), xytext=(62, 75), arrowprops=dict(arrowstyle="<->", color="#805AD5", lw=2))

    # Address Bus (middle, blue) - Uni-directional from CPU to Memory & IO
    ax.plot([47, 63], [58, 58], color="#3182CE", lw=3.5)
    ax.text(55, 60.5, "Address Bus", ha='center', va='bottom', fontsize=8.5, fontweight='bold', color="#2B6CB0")
    ax.annotate('', xy=(66, 62), xytext=(44, 62), arrowprops=dict(arrowstyle="->", color="#3182CE", lw=2.5))
    ax.plot([55, 55], [58, 28], color="#3182CE", lw=2)
    ax.annotate('', xy=(66, 28), xytext=(55, 28), arrowprops=dict(arrowstyle="->", color="#3182CE", lw=2))

    # Data Bus (bottom, green) - Bi-directional
    ax.plot([47, 63], [44, 44], color="#38A169", lw=4)
    ax.text(55, 46.5, "Data Bus (Bi-directional)", ha='center', va='bottom', fontsize=8.5, fontweight='bold', color="#276749")
    ax.annotate('', xy=(44, 44), xytext=(48, 44), arrowprops=dict(arrowstyle="<->", color="#38A169", lw=2.5))
    ax.annotate('', xy=(66, 44), xytext=(62, 44), arrowprops=dict(arrowstyle="<->", color="#38A169", lw=2.5))
    ax.plot([51, 51], [44, 18], color="#38A169", lw=2.5)
    ax.annotate('', xy=(66, 18), xytext=(51, 18), arrowprops=dict(arrowstyle="<->", color="#38A169", lw=2))

    # Legend / Flow notes
    ax.text(50, 4, "Information Flow: Instructions & Data fetched via Bus | Instructions decoded by CU | ALU computes results | Results stored in Regs/Memory", 
            ha='center', va='center', fontsize=8.5, style='italic', color='#4A5568')

    plt.tight_layout()
    plt.savefig('figures/fig1_computer_functional_units.png', bbox_inches='tight')
    plt.close()

# -------------------------------------------------------------
# FIG 2: K-Map Minimization for F(A,B,C) = Sum(1, 2, 5, 7)
# -------------------------------------------------------------
def create_fig2():
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 5.5), dpi=300, gridspec_kw={'width_ratios': [1.1, 1]})
    
    # K-Map visualization
    ax1.set_xlim(-0.5, 4.5)
    ax1.set_ylim(-0.8, 3.2)
    ax1.axis('off')
    ax1.set_title("3-Variable Karnaugh Map for F(A,B,C) = Σm(1,2,5,7)", fontsize=11, fontweight='bold', pad=15)

    # Grid headers
    cols = ['00\n(B\'C\')', '01\n(B\'C)', '11\n(BC)', '10\n(BC\')']
    rows = ['0 (A\')', '1 (A)']
    
    # Draw K-map grid
    for i in range(5):
        ax1.plot([i, i], [0, 2], color='black', lw=1.5)
    for j in range(3):
        ax1.plot([0, 4], [j, j], color='black', lw=1.5)

    # Diagonal label
    ax1.plot([-0.5, 0], [2, 2], color='black', lw=1.5)
    ax1.text(-0.35, 2.2, "BC", fontsize=10, fontweight='bold')
    ax1.text(-0.35, 1.7, "A", fontsize=10, fontweight='bold')

    for i, col in enumerate(cols):
        ax1.text(i + 0.5, 2.25, col, ha='center', va='center', fontsize=9, fontweight='bold')
    for j, row in enumerate(['1 (A)', '0 (A\')']):
        ax1.text(-0.25, j + 0.5, row, ha='center', va='center', fontsize=9, fontweight='bold')

    # Cell minterms and values
    # Matrix:
    # A=0: m0(000)=0, m1(001)=1, m3(011)=0, m2(010)=1
    # A=1: m4(100)=0, m5(101)=1, m7(111)=1, m6(110)=0
    grid_vals = [
        [0, 1, 0, 1], # row A=0 (top visually in array, j=1 in plot)
        [0, 1, 1, 0]  # row A=1 (bottom visually in array, j=0 in plot)
    ]
    minterm_nums = [
        ['m0', 'm1', 'm3', 'm2'],
        ['m4', 'm5', 'm7', 'm6']
    ]

    for r_idx, r in enumerate([1, 0]): # r_idx=0 is A=0 at y=1, r_idx=1 is A=1 at y=0
        for c in range(4):
            val = grid_vals[r_idx][c]
            m_lbl = minterm_nums[r_idx][c]
            ax1.text(c + 0.82, r + 0.82, m_lbl, ha='right', va='top', fontsize=7, color='#718096')
            col_color = '#C53030' if val == 1 else '#A0AEC0'
            ax1.text(c + 0.5, r + 0.45, str(val), ha='center', va='center', fontsize=16, fontweight='bold', color=col_color)

    # Grouping Rectangles
    # Group 1: m1 and m5 (Col 1, Rows 1 & 0) -> Term: B'C
    rect1 = patches.FancyBboxPatch((1.08, 0.08), 0.84, 1.84, boxstyle="round,pad=0.04", 
                                  ec="#3182CE", fc="none", lw=2.5, linestyle='-')
    ax1.add_patch(rect1)
    ax1.text(1.5, -0.4, "Group 1: m(1,5) = B'C", ha='center', va='center', fontsize=9, fontweight='bold', color="#2B6CB0")

    # Group 2: m5 and m7 (Row A=1, Col 1 & 2) -> Term: AC
    rect2 = patches.FancyBboxPatch((1.12, 0.12), 1.76, 0.76, boxstyle="round,pad=0.04", 
                                  ec="#38A169", fc="none", lw=2.5, linestyle='--')
    ax1.add_patch(rect2)
    ax1.text(2.0, -0.65, "Group 2: m(5,7) = AC", ha='center', va='center', fontsize=9, fontweight='bold', color="#276749")

    # Group 3: m2 (Row A=0, Col 3) -> Isolated Term: A'BC'
    rect3 = patches.FancyBboxPatch((3.1, 1.1), 0.8, 0.8, boxstyle="round,pad=0.04", 
                                  ec="#DD6B20", fc="none", lw=2.5, linestyle=':')
    ax1.add_patch(rect3)
    ax1.text(3.5, 0.5, "Isolated: m2\n= A'BC'", ha='center', va='center', fontsize=8.5, fontweight='bold', color="#C05621")

    # Panel 2: Summary & Derivation
    ax2.axis('off')
    summary_text = (
        "BOOLEAN MINIMIZATION SUMMARY\n"
        "---------------------------------------------------\n\n"
        "Given Function:\n"
        "  F(A,B,C) = Σm(1, 2, 5, 7)\n\n"
        "Canonical Sum of Minterms:\n"
        "  F = m1 + m2 + m5 + m7\n"
        "  F = A'B'C + A'BC' + AB'C + ABC\n\n"
        "K-Map Grouping Details:\n"
        "  • Group 1 (Vertical pair): m1 (001) + m5 (101)\n"
        "    A varies (0, 1), B=0, C=1  ==>  B'C\n\n"
        "  • Group 2 (Horizontal pair): m5 (101) + m7 (111)\n"
        "    A=1, B varies (0, 1), C=1  ==>  AC\n\n"
        "  • Isolated Cell: m2 (010)\n"
        "    No adjacent 1s in K-map     ==>  A'BC'\n\n"
        "Minimized Sum of Products (SOP):\n"
        "  F(A,B,C) = AC + B'C + A'BC'\n"
        "  (Factored form: F = C(A + B') + A'BC')\n\n"
        "Minimal Product of Sums (POS):\n"
        "  Zeros at M(0, 3, 4, 6)\n"
        "  F(A,B,C) = (B + C)(A' + C)(A + B' + C')"
    )
    ax2.text(0.05, 0.95, summary_text, ha='left', va='top', fontsize=9.5, family='monospace',
             bbox=dict(boxstyle="round,pad=0.8", facecolor="#F7FAFC", edgecolor="#CBD5E0", lw=1.5))

    plt.tight_layout()
    plt.savefig('figures/fig2_kmap_minimization.png', bbox_inches='tight')
    plt.close()

# -------------------------------------------------------------
# FIG 3: Gate Implementation (AND-OR-NOT, NAND-only, NOR-only)
# -------------------------------------------------------------
def create_fig3():
    fig, (ax1, ax2, ax3) = plt.subplots(3, 1, figsize=(10, 11), dpi=300)
    for ax in (ax1, ax2, ax3):
        ax.set_xlim(0, 100)
        ax.set_ylim(0, 100)
        ax.axis('off')

    # Subplot 1: AND-OR-NOT Implementation
    ax1.set_title("(a) Implementation using Basic Gates (AND, OR, NOT)", fontsize=11, fontweight='bold', loc='left', color='#1A365D')
    # Input rails
    for idx, (label, y_pos) in enumerate([("A", 80), ("B", 55), ("C", 30)]):
        ax1.text(4, y_pos, label, fontsize=11, fontweight='bold', ha='center', va='center')
        ax1.plot([8, 20], [y_pos, y_pos], color='black', lw=1.5)

    # Inverters for A', B', C'
    for y_pos in [80, 55, 30]:
        inv = patches.Polygon([[20, y_pos-4], [28, y_pos], [20, y_pos+4]], closed=True, ec='black', fc='#EDF2F7', lw=1.5)
        ax1.add_patch(inv)
        ax1.plot(29, y_pos, marker='o', markersize=4, mec='black', mfc='white', mew=1.5)
        ax1.plot([30, 42], [y_pos, y_pos], color='gray', linestyle=':', lw=1.2)

    # AND Gate 1: AC
    and1 = patches.FancyBboxPatch((45, 72), 16, 16, boxstyle="round,pad=0.1", ec="#2B6CB0", fc="#EBF8FF", lw=1.5)
    ax1.add_patch(and1)
    ax1.text(53, 80, "AND\n(AC)", ha='center', va='center', fontsize=8.5, fontweight='bold')

    # AND Gate 2: B'C
    and2 = patches.FancyBboxPatch((45, 47), 16, 16, boxstyle="round,pad=0.1", ec="#2B6CB0", fc="#EBF8FF", lw=1.5)
    ax1.add_patch(and2)
    ax1.text(53, 55, "AND\n(B'C)", ha='center', va='center', fontsize=8.5, fontweight='bold')

    # AND Gate 3: A'BC'
    and3 = patches.FancyBboxPatch((45, 18), 16, 16, boxstyle="round,pad=0.1", ec="#2B6CB0", fc="#EBF8FF", lw=1.5)
    ax1.add_patch(and3)
    ax1.text(53, 26, "AND\n(A'BC')", ha='center', va='center', fontsize=8.5, fontweight='bold')

    # 3-input OR Gate
    or_gate = patches.FancyBboxPatch((74, 42), 18, 26, boxstyle="round,pad=0.3", ec="#C53030", fc="#FFF5F5", lw=2)
    ax1.add_patch(or_gate)
    ax1.text(83, 55, "OR Gate\n3-Input", ha='center', va='center', fontsize=9, fontweight='bold', color="#9B2C2C")

    # Connect AND gates to OR gate
    ax1.plot([61, 74], [80, 62], color='black', lw=1.5)
    ax1.plot([61, 74], [55, 55], color='black', lw=1.5)
    ax1.plot([61, 74], [26, 48], color='black', lw=1.5)
    # Output line
    ax1.plot([92, 98], [55, 55], color='black', lw=2)
    ax1.text(99, 55, "F", fontsize=12, fontweight='bold', ha='left', va='center')

    # Subplot 2: NAND-only Implementation
    ax2.set_title("(b) Universal Gate Implementation: NAND-Only Network", fontsize=11, fontweight='bold', loc='left', color='#276749')
    ax2.text(5, 88, "Equation: F = [(AC)' · (B'C)' · (A'BC')']'", fontsize=9.5, family='monospace', color='#22543D')
    
    # 3 Level-1 NAND gates
    n1 = patches.FancyBboxPatch((35, 62), 18, 16, boxstyle="round,pad=0.1", ec="#276749", fc="#F0FFF4", lw=1.5)
    ax2.add_patch(n1)
    ax2.plot(54, 70, marker='o', markersize=5, mec="#276749", mfc="white", mew=1.5)
    ax2.text(44, 70, "NAND 1\n(AC)'", ha='center', va='center', fontsize=8.5, fontweight='bold')

    n2 = patches.FancyBboxPatch((35, 38), 18, 16, boxstyle="round,pad=0.1", ec="#276749", fc="#F0FFF4", lw=1.5)
    ax2.add_patch(n2)
    ax2.plot(54, 46, marker='o', markersize=5, mec="#276749", mfc="white", mew=1.5)
    ax2.text(44, 46, "NAND 2\n(B'C)'", ha='center', va='center', fontsize=8.5, fontweight='bold')

    n3 = patches.FancyBboxPatch((35, 14), 18, 16, boxstyle="round,pad=0.1", ec="#276749", fc="#F0FFF4", lw=1.5)
    ax2.add_patch(n3)
    ax2.plot(54, 22, marker='o', markersize=5, mec="#276749", mfc="white", mew=1.5)
    ax2.text(44, 22, "NAND 3\n(A'BC')'", ha='center', va='center', fontsize=8.5, fontweight='bold')

    # Level-2 Output NAND Gate
    n_out = patches.FancyBboxPatch((74, 38), 18, 24, boxstyle="round,pad=0.2", ec="#276749", fc="#C6F6D5", lw=2)
    ax2.add_patch(n_out)
    ax2.plot(93, 50, marker='o', markersize=5, mec="#276749", mfc="white", mew=2)
    ax2.text(83, 50, "Output\nNAND", ha='center', va='center', fontsize=9, fontweight='bold', color="#22543D")

    # Connect to Output NAND
    ax2.plot([55, 74], [70, 58], color='black', lw=1.5)
    ax2.plot([55, 74], [46, 50], color='black', lw=1.5)
    ax2.plot([55, 74], [22, 42], color='black', lw=1.5)
    ax2.plot([94, 98], [50, 50], color='black', lw=2)
    ax2.text(99, 50, "F", fontsize=12, fontweight='bold', ha='left', va='center')

    # Subplot 3: NOR-only Implementation
    ax3.set_title("(c) Universal Gate Implementation: NOR-Only Network", fontsize=11, fontweight='bold', loc='left', color='#C05621')
    ax3.text(5, 88, "Equation: F = [(B+C)' + (A'+C)' + (A+B'+C')']'", fontsize=9.5, family='monospace', color='#7B341E')

    # 3 Level-1 NOR gates
    nor1 = patches.FancyBboxPatch((35, 62), 18, 16, boxstyle="round,pad=0.1", ec="#C05621", fc="#FFFAF0", lw=1.5)
    ax3.add_patch(nor1)
    ax3.plot(54, 70, marker='o', markersize=5, mec="#C05621", mfc="white", mew=1.5)
    ax3.text(44, 70, "NOR 1\n(B+C)'", ha='center', va='center', fontsize=8.5, fontweight='bold')

    nor2 = patches.FancyBboxPatch((35, 38), 18, 16, boxstyle="round,pad=0.1", ec="#C05621", fc="#FFFAF0", lw=1.5)
    ax3.add_patch(nor2)
    ax3.plot(54, 46, marker='o', markersize=5, mec="#C05621", mfc="white", mew=1.5)
    ax3.text(44, 46, "NOR 2\n(A'+C)'", ha='center', va='center', fontsize=8.5, fontweight='bold')

    nor3 = patches.FancyBboxPatch((35, 14), 18, 16, boxstyle="round,pad=0.1", ec="#C05621", fc="#FFFAF0", lw=1.5)
    ax3.add_patch(nor3)
    ax3.plot(54, 22, marker='o', markersize=5, mec="#C05621", mfc="white", mew=1.5)
    ax3.text(44, 22, "NOR 3\n(A+B'+C')'", ha='center', va='center', fontsize=8.5, fontweight='bold')

    # Level-2 Output NOR Gate
    nor_out = patches.FancyBboxPatch((74, 38), 18, 24, boxstyle="round,pad=0.2", ec="#C05621", fc="#FEEBC8", lw=2)
    ax3.add_patch(nor_out)
    ax3.plot(93, 50, marker='o', markersize=5, mec="#C05621", mfc="white", mew=2)
    ax3.text(83, 50, "Output\nNOR", ha='center', va='center', fontsize=9, fontweight='bold', color="#7B341E")

    # Connect to Output NOR
    ax3.plot([55, 74], [70, 58], color='black', lw=1.5)
    ax3.plot([55, 74], [46, 50], color='black', lw=1.5)
    ax3.plot([55, 74], [22, 42], color='black', lw=1.5)
    ax3.plot([94, 98], [50, 50], color='black', lw=2)
    ax3.text(99, 50, "F", fontsize=12, fontweight='bold', ha='left', va='center')

    plt.tight_layout()
    plt.savefig('figures/fig3_gate_implementations.png', bbox_inches='tight')
    plt.close()

# -------------------------------------------------------------
# FIG 4: 4-to-2 Encoder and 1-to-4 Demultiplexer Logic
# -------------------------------------------------------------
def create_fig4():
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 5.5), dpi=300)
    for ax in (ax1, ax2):
        ax.set_xlim(0, 100)
        ax.set_ylim(0, 100)
        ax.axis('off')

    # Panel 1: 4-to-2 Encoder
    ax1.set_title("Task 4(a): 4-to-2 Binary Encoder Logic", fontsize=11, fontweight='bold', color='#1A365D')
    enc_box = patches.FancyBboxPatch((30, 20), 40, 60, boxstyle="round,pad=0.2", ec="#2B6CB0", fc="#EBF8FF", lw=2)
    ax1.add_patch(enc_box)
    ax1.text(50, 72, "4-to-2 ENCODER", ha='center', va='center', fontsize=10, fontweight='bold', color='#2B6CB0')
    ax1.text(50, 50, "Logic Equations:\nY1 = D2 + D3\nY0 = D1 + D3\nV  = D0+D1+D2+D3", ha='center', va='center', 
             fontsize=8.5, family='monospace', bbox=dict(boxstyle="square", fc="white", ec="#CBD5E0"))

    # Inputs D0..D3
    for i, lbl in enumerate(["D0", "D1", "D2", "D3"]):
        y = 30 + i * 12
        ax1.plot([10, 30], [y, y], color='black', lw=1.5)
        ax1.text(6, y, lbl, fontsize=9.5, fontweight='bold', ha='center', va='center')

    # Outputs Y1, Y0 and Valid V
    for i, lbl in enumerate(["Y0 (LSB)", "Y1 (MSB)", "V (Valid)"]):
        y = 35 + i * 15
        ax1.plot([70, 90], [y, y], color='black', lw=1.5)
        ax1.text(94, y, lbl, fontsize=9, fontweight='bold', ha='left', va='center')

    # Panel 2: 1-to-4 Demultiplexer
    ax2.set_title("Task 4(b): 1-to-4 Demultiplexer (DEMUX) Logic", fontsize=11, fontweight='bold', color='#276749')
    demux_box = patches.FancyBboxPatch((30, 15), 40, 70, boxstyle="round,pad=0.2", ec="#276749", fc="#F0FFF4", lw=2)
    ax2.add_patch(demux_box)
    ax2.text(50, 78, "1-to-4 DEMUX", ha='center', va='center', fontsize=10, fontweight='bold', color='#276749')
    ax2.text(50, 50, "Select Steering:\nY0 = D · S1' · S0'\nY1 = D · S1' · S0\nY2 = D · S1 · S0'\nY3 = D · S1 · S0", 
             ha='center', va='center', fontsize=8.5, family='monospace', bbox=dict(boxstyle="square", fc="white", ec="#CBD5E0"))

    # Data input D
    ax2.plot([10, 30], [50, 50], color='#C53030', lw=2.5)
    ax2.text(6, 50, "Data In\n(D)", fontsize=9.5, fontweight='bold', ha='center', va='center', color='#C53030')

    # Select lines S1, S0 (bottom)
    ax2.plot([42, 42], [0, 15], color='#3182CE', lw=2)
    ax2.text(42, -4, "S1", fontsize=9, fontweight='bold', ha='center', va='top', color='#3182CE')
    ax2.plot([58, 58], [0, 15], color='#3182CE', lw=2)
    ax2.text(58, -4, "S0", fontsize=9, fontweight='bold', ha='center', va='top', color='#3182CE')

    # Outputs Y0..Y3
    for i, lbl in enumerate(["Y0 (00)", "Y1 (01)", "Y2 (10)", "Y3 (11)"]):
        y = 25 + i * 15
        ax2.plot([70, 90], [y, y], color='black', lw=1.5)
        ax2.text(93, y, lbl, fontsize=9, fontweight='bold', ha='left', va='center')

    plt.tight_layout()
    plt.savefig('figures/fig4_encoder_demux.png', bbox_inches='tight')
    plt.close()

# -------------------------------------------------------------
# FIG 5: Error Detection Parity Scheme Architecture
# -------------------------------------------------------------
def create_fig5():
    fig, ax = plt.subplots(figsize=(10, 5), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')
    ax.set_title("Single-Bit Error Detection Architecture: Even Parity Transmission Scheme", 
                 fontsize=12, fontweight='bold', pad=15, color='#1A365D')

    # Transmitter side
    tx_box = patches.FancyBboxPatch((5, 20), 26, 60, boxstyle="round,pad=0.2", ec="#2B6CB0", fc="#EBF8FF", lw=2)
    ax.add_patch(tx_box)
    ax.text(18, 73, "TRANSMITTER", ha='center', va='center', fontsize=10, fontweight='bold', color="#2B6CB0")
    ax.text(18, 58, "7-Bit Data Word\n[D6..D0] = 1000001\n('A' in ASCII)", ha='center', va='center', fontsize=8)
    
    # Parity Gen XOR tree
    p_gen = patches.Rectangle((8, 25), 20, 18, ec="#2C5282", fc="#BEE3F8", lw=1.5)
    ax.add_patch(p_gen)
    ax.text(18, 34, "Even Parity Gen\nP = ⊕(D6..D0) = 0", ha='center', va='center', fontsize=8, fontweight='bold')

    # Channel (Noisy Transmission Medium)
    chan_box = patches.FancyBboxPatch((38, 30), 24, 40, boxstyle="round,pad=0.2", ec="#DD6B20", fc="#FFFAF0", lw=2, linestyle='--')
    ax.add_patch(chan_box)
    ax.text(50, 63, "NOISY CHANNEL", ha='center', va='center', fontsize=10, fontweight='bold', color="#C05621")
    ax.text(50, 48, "Single-Bit Error\nBit Flip Injected\nD1: 0 -> 1", ha='center', va='center', fontsize=8.5, color="#C53030", fontweight='bold')

    # Connect Tx to Channel
    ax.annotate('', xy=(38, 50), xytext=(31, 50), arrowprops=dict(arrowstyle="->", color="black", lw=2))
    ax.text(34.5, 54, "8-bit\nframe", fontsize=7.5, ha='center', va='bottom')

    # Receiver side
    rx_box = patches.FancyBboxPatch((69, 20), 26, 60, boxstyle="round,pad=0.2", ec="#276749", fc="#F0FFF4", lw=2)
    ax.add_patch(rx_box)
    ax.text(82, 73, "RECEIVER", ha='center', va='center', fontsize=10, fontweight='bold', color="#276749")
    ax.text(82, 58, "Received Frame:\n[P + D6..D0]\n= 0 1000011", ha='center', va='center', fontsize=8)

    # Parity Checker
    p_chk = patches.Rectangle((72, 25), 20, 18, ec="#276749", fc="#C6F6D5", lw=1.5)
    ax.add_patch(p_chk)
    ax.text(82, 34, "Syndrome Check\nC = ⊕(All Bits) = 1\nERROR DETECTED!", ha='center', va='center', 
            fontsize=8, fontweight='bold', color="#9B2C2C")

    # Connect Channel to Rx
    ax.annotate('', xy=(69, 50), xytext=(62, 50), arrowprops=dict(arrowstyle="->", color="black", lw=2))

    # Error LED indicator
    led = patches.Circle((82, 10), 4, color='#E53E3E')
    ax.add_patch(led)
    ax.text(82, 2, "ERROR ALARM LED ON", ha='center', va='top', fontsize=8.5, fontweight='bold', color="#E53E3E")

    plt.tight_layout()
    plt.savefig('figures/fig5_parity_error_system.png', bbox_inches='tight')
    plt.close()

# -------------------------------------------------------------
# FIG 6: Register Transfer Language & Common Bus Architecture
# -------------------------------------------------------------
def create_fig6():
    fig, ax = plt.subplots(figsize=(10, 6.5), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')
    ax.set_title("3-Register Common Bus Interconnection Architecture (R1, R2, R3)", 
                 fontsize=12, fontweight='bold', pad=15, color='#1A365D')

    # Common Data Bus
    bus_rect = patches.Rectangle((15, 84), 70, 8, ec="#2B6CB0", fc="#2B6CB0", lw=1)
    ax.add_patch(bus_rect)
    ax.text(50, 88, "COMMON 8-BIT INTERNAL DATA BUS", ha='center', va='center', fontsize=11, fontweight='bold', color="white")

    # Three Registers
    regs = [
        ("Register R1 (8-bit)", 20, 48, "#EBF8FF", "#2B6CB0"),
        ("Register R2 (8-bit)", 50, 48, "#EBF8FF", "#2B6CB0"),
        ("Register R3 (8-bit)", 80, 48, "#EBF8FF", "#2B6CB0")
    ]
    for name, x, y, fc, ec in regs:
        box = patches.FancyBboxPatch((x-12, y-10), 24, 20, boxstyle="round,pad=0.2", ec=ec, fc=fc, lw=2)
        ax.add_patch(box)
        ax.text(x, y+4, name, ha='center', va='center', fontsize=9, fontweight='bold')
        ax.text(x, y-4, "Load: LD\nOut: OE", ha='center', va='center', fontsize=7.5, color='#4A5568')

        # Connect to bus (Tri-state Out to bus, Load In from bus)
        # Load from bus (arrow down)
        ax.annotate('', xy=(x-4, y+10), xytext=(x-4, 84), arrowprops=dict(arrowstyle="->", color="#3182CE", lw=1.5))
        # Drive onto bus (arrow up via tri-state buffer)
        ax.annotate('', xy=(x+4, 84), xytext=(x+4, y+10), arrowprops=dict(arrowstyle="->", color="#38A169", lw=1.5))

    # Parallel Adder / ALU Unit at the bottom
    alu_box = patches.FancyBboxPatch((28, 10), 44, 20, boxstyle="round,pad=0.3", ec="#C53030", fc="#FFF5F5", lw=2)
    ax.add_patch(alu_box)
    ax.text(50, 22, "Parallel Adder / ALU Unit", ha='center', va='center', fontsize=10, fontweight='bold', color="#9B2C2C")
    ax.text(50, 14, "Performs: R3 ← R1 + R2", ha='center', va='center', fontsize=8.5, color="#C53030")

    # Inputs from R1 and R2 into ALU
    ax.annotate('', xy=(38, 30), xytext=(20, 38), arrowprops=dict(arrowstyle="->", color="black", lw=1.5))
    ax.annotate('', xy=(62, 30), xytext=(50, 38), arrowprops=dict(arrowstyle="->", color="black", lw=1.5))

    # Output from ALU to R3
    ax.annotate('', xy=(80, 38), xytext=(68, 20), arrowprops=dict(arrowstyle="->", color="#9B2C2C", lw=2, linestyle='--'))

    # Operation Annotations
    ax.text(10, 2, "Operation 1: R1 ← R2  [T0: Bus ← R2;  T1: R1 ← Bus]", fontsize=8, family='monospace', color='#2B6CB0')
    ax.text(10, -5, "Operation 2: R3 ← R1 + R2  [ALU computes R1+R2; T2: R3 latches sum]", fontsize=8, family='monospace', color='#9B2C2C')

    plt.tight_layout()
    plt.savefig('figures/fig6_register_bus_system.png', bbox_inches='tight')
    plt.close()

# -------------------------------------------------------------
# FIG 7: 4-Bit Arithmetic Logic Shift Unit (ALSU) Architecture
# -------------------------------------------------------------
def create_fig7():
    fig, ax = plt.subplots(figsize=(10, 6.5), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')
    ax.set_title("Architecture of 4-Bit Arithmetic Logic Shift Unit (ALSU)", 
                 fontsize=12, fontweight='bold', pad=15, color='#1A365D')

    # Top Inputs A and B
    ax.text(25, 94, "Operand A [3..0]", ha='center', va='center', fontsize=10, fontweight='bold')
    ax.text(55, 94, "Operand B [3..0]", ha='center', va='center', fontsize=10, fontweight='bold')
    ax.plot([25, 25], [90, 75], color='black', lw=2)
    ax.plot([55, 55], [90, 75], color='black', lw=2)

    # Stage 1: Arithmetic Circuit (Full Adder with B-logic)
    arith_box = patches.FancyBboxPatch((10, 48), 24, 26, boxstyle="round,pad=0.2", ec="#2B6CB0", fc="#EBF8FF", lw=2)
    ax.add_patch(arith_box)
    ax.text(22, 65, "ARITHMETIC\nCIRCUIT", ha='center', va='center', fontsize=9.5, fontweight='bold', color="#2B6CB0")
    ax.text(22, 53, "ADD, SUB, INC, DEC\nParallel Adder + Cin", ha='center', va='center', fontsize=7.5)

    # Stage 2: Logic Circuit (4-to-1 MUX array)
    logic_box = patches.FancyBboxPatch((38, 48), 24, 26, boxstyle="round,pad=0.2", ec="#276749", fc="#F0FFF4", lw=2)
    ax.add_patch(logic_box)
    ax.text(50, 65, "LOGIC\nCIRCUIT", ha='center', va='center', fontsize=9.5, fontweight='bold', color="#276749")
    ax.text(50, 53, "AND, OR, XOR, NOT\nBitwise Gate Array", ha='center', va='center', fontsize=7.5)

    # Stage 3: Shift Unit (Multiplexer Shifter)
    shift_box = patches.FancyBboxPatch((66, 48), 24, 26, boxstyle="round,pad=0.2", ec="#C05621", fc="#FFFAF0", lw=2)
    ax.add_patch(shift_box)
    ax.text(78, 65, "SHIFT\nUNIT", ha='center', va='center', fontsize=9.5, fontweight='bold', color="#C05621")
    ax.text(78, 53, "SHL, SHR, ASHR, ROL\nBidirectional Multiplexer", ha='center', va='center', fontsize=7.5)

    # Control Signals Input (Left)
    ax.text(4, 75, "Select Lines\nS2, S1, S0, Cin", ha='center', va='center', fontsize=8.5, fontweight='bold', color="#805AD5")
    ax.annotate('', xy=(10, 61), xytext=(4, 61), arrowprops=dict(arrowstyle="->", color="#805AD5", lw=2))

    # Stage Output Selection Multiplexer (Stage 4)
    mux_box = patches.Polygon([[20, 20], [80, 20], [70, 32], [30, 32]], closed=True, ec="#4A5568", fc="#EDF2F7", lw=2)
    ax.add_patch(mux_box)
    ax.text(50, 26, "STAGE SELECTION MULTIPLEXER (MUX)", ha='center', va='center', fontsize=9.5, fontweight='bold')

    # Connections to MUX
    ax.plot([22, 35], [48, 32], color="#2B6CB0", lw=2)
    ax.plot([50, 50], [48, 32], color="#276749", lw=2)
    ax.plot([78, 65], [48, 32], color="#C05621", lw=2)

    # Output F [3..0]
    ax.plot([50, 50], [20, 6], color='black', lw=2.5)
    ax.annotate('', xy=(50, 4), xytext=(50, 10), arrowprops=dict(arrowstyle="->", color="black", lw=2.5))
    ax.text(50, 0, "ALSU Result Output: F [3..0]", ha='center', va='top', fontsize=10, fontweight='bold')

    # Flag Register Block
    flag_box = patches.Rectangle((75, 4), 22, 14, ec="#9B2C2C", fc="#FED7D7", lw=1.5)
    ax.add_patch(flag_box)
    ax.text(86, 13, "STATUS FLAGS", ha='center', va='center', fontsize=8, fontweight='bold', color="#9B2C2C")
    ax.text(86, 7, "CY | Z | S | V", ha='center', va='center', fontsize=8.5, fontweight='bold', color="#9B2C2C")
    ax.plot([50, 75], [10, 10], color="#9B2C2C", linestyle="--", lw=1.5)

    plt.tight_layout()
    plt.savefig('figures/fig7_micro_operations_alu.png', bbox_inches='tight')
    plt.close()

# -------------------------------------------------------------
# FIG 8: 8085 Microprocessor Architecture & Instruction Cycles
# -------------------------------------------------------------
def create_fig8():
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 5.5), dpi=300)
    for ax in (ax1, ax2):
        ax.set_xlim(0, 100)
        ax.set_ylim(0, 100)
        ax.axis('off')

    # Panel 1: 8085 Register Organization
    ax1.set_title("8085 Microprocessor Register Architecture", fontsize=11, fontweight='bold', color='#1A365D')
    
    # Accumulator & Flag Register
    a_box = patches.Rectangle((15, 75), 32, 14, ec="#2B6CB0", fc="#BEE3F8", lw=1.5)
    ax1.add_patch(a_box)
    ax1.text(31, 82, "Accumulator (A)\n[8-bit Register]", ha='center', va='center', fontsize=8.5, fontweight='bold')

    f_box = patches.Rectangle((52, 75), 32, 14, ec="#C53030", fc="#FED7D7", lw=1.5)
    ax1.add_patch(f_box)
    ax1.text(68, 82, "Flag Register (F)\n[S, Z, 0, AC, 0, P, 1, CY]", ha='center', va='center', fontsize=8, fontweight='bold')

    # General Purpose Register Pairs
    pairs = [
        ("B (8-bit)", "C (8-bit)", 56),
        ("D (8-bit)", "E (8-bit)", 40),
        ("H (8-bit)", "L (8-bit)", 24)
    ]
    for r1, r2, y in pairs:
        r1_b = patches.Rectangle((15, y), 32, 13, ec="#276749", fc="#F0FFF4", lw=1.5)
        ax1.add_patch(r1_b)
        ax1.text(31, y+6.5, r1, ha='center', va='center', fontsize=8.5, fontweight='bold')

        r2_b = patches.Rectangle((52, y), 32, 13, ec="#276749", fc="#F0FFF4", lw=1.5)
        ax1.add_patch(r2_b)
        ax1.text(68, y+6.5, r2, ha='center', va='center', fontsize=8.5, fontweight='bold')

    # 16-bit Special Registers: SP & PC
    sp_box = patches.Rectangle((15, 9), 69, 11, ec="#6B46C1", fc="#FAF5FF", lw=1.5)
    ax1.add_patch(sp_box)
    ax1.text(50, 14.5, "Stack Pointer (SP) [16-bit]  &  Program Counter (PC) [16-bit]", 
             ha='center', va='center', fontsize=8, fontweight='bold', color="#553C9A")

    # Panel 2: Instruction Cycle & T-State Waveform
    ax2.set_title("8085 Instruction Execution Machine Cycles", fontsize=11, fontweight='bold', color='#1A365D')
    
    cycles = [
        ("Opcode Fetch (OF)\n4 T-States (T1..T4)\nRead instruction opcode", 15, 68, "#BEE3F8", "#2B6CB0"),
        ("Memory Read (MR)\n3 T-States (T1..T3)\nFetch operand data", 15, 42, "#C6F6D5", "#276749"),
        ("Memory Write / Execute\n3 T-States (T1..T3)\nStore result in RAM", 15, 16, "#FEEBC8", "#C05621")
    ]
    for lbl, x, y, fc, ec in cycles:
        box = patches.FancyBboxPatch((x, y), 70, 20, boxstyle="round,pad=0.2", ec=ec, fc=fc, lw=1.5)
        ax2.add_patch(box)
        ax2.text(x+35, y+10, lbl, ha='center', va='center', fontsize=8.5, fontweight='bold')

    # Connecting Arrows
    ax2.annotate('', xy=(50, 64), xytext=(50, 68), arrowprops=dict(arrowstyle="->", color="black", lw=1.5))
    ax2.annotate('', xy=(50, 38), xytext=(50, 42), arrowprops=dict(arrowstyle="->", color="black", lw=1.5))

    plt.tight_layout()
    plt.savefig('figures/fig8_8085_architecture_trace.png', bbox_inches='tight')
    plt.close()

# -------------------------------------------------------------
# FIG 9: Integrated Mini Computer Demonstration Architecture
# -------------------------------------------------------------
def create_fig9():
    fig, ax = plt.subplots(figsize=(10, 7), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')
    ax.set_title("Task 12: Integrated Mini Computer System Architecture", 
                 fontsize=13, fontweight='bold', pad=15, color='#1A365D')

    # Main Bus (central spine)
    bus_spine = patches.Rectangle((46, 12), 8, 76, ec="#2B6CB0", fc="#2B6CB0")
    ax.add_patch(bus_spine)
    ax.text(50, 50, "8 - B I T   S Y S T E M   D A T A   B U S", 
            ha='center', va='center', fontsize=9.5, fontweight='bold', color="white", rotation=90)

    # Input Switch Unit (Top Left)
    in_box = patches.FancyBboxPatch((8, 74), 30, 14, boxstyle="round,pad=0.2", ec="#4A5568", fc="#EDF2F7", lw=1.5)
    ax.add_patch(in_box)
    ax.text(23, 81, "Input Buffer (INPR)\n8-Bit User Switches", ha='center', va='center', fontsize=8.5, fontweight='bold')
    ax.annotate('', xy=(46, 81), xytext=(38, 81), arrowprops=dict(arrowstyle="->", color="black", lw=1.5))

    # Control Unit & Sequencer (Top Right)
    cu_box = patches.FancyBboxPatch((62, 72), 32, 18, boxstyle="round,pad=0.2", ec="#6B46C1", fc="#FAF5FF", lw=2)
    ax.add_patch(cu_box)
    ax.text(78, 83, "Timing & Control Unit", ha='center', va='center', fontsize=9, fontweight='bold', color="#553C9A")
    ax.text(78, 76, "Ring Counter (T0..T3)\nOpcode Decoder & Logic", ha='center', va='center', fontsize=7.5)

    # Register File (Middle Left)
    reg_box = patches.FancyBboxPatch((8, 44), 30, 24, boxstyle="round,pad=0.2", ec="#276749", fc="#F0FFF4", lw=2)
    ax.add_patch(reg_box)
    ax.text(23, 62, "REGISTER FILE", ha='center', va='center', fontsize=9, fontweight='bold', color="#276749")
    ax.text(23, 52, "• Reg A (Accumulator)\n• Reg B (General Purpose)\n• Reg C (General Purpose)", 
            ha='center', va='center', fontsize=7.5)
    ax.annotate('', xy=(46, 56), xytext=(38, 56), arrowprops=dict(arrowstyle="<->", color="#276749", lw=2))

    # ALSU Unit (Middle Right)
    alsu_box = patches.FancyBboxPatch((62, 42), 32, 26, boxstyle="round,pad=0.2", ec="#C53030", fc="#FFF5F5", lw=2)
    ax.add_patch(alsu_box)
    ax.text(78, 62, "MINI ALSU UNIT", ha='center', va='center', fontsize=9.5, fontweight='bold', color="#9B2C2C")
    ax.text(78, 51, "ADD, SUB, AND, XOR,\nSHL, SHR + Flags (CY, Z)", ha='center', va='center', fontsize=7.5)
    ax.annotate('', xy=(62, 55), xytext=(54, 55), arrowprops=dict(arrowstyle="<->", color="#9B2C2C", lw=2))

    # Output Register & 7-Segment Display (Bottom Left)
    out_box = patches.FancyBboxPatch((8, 14), 30, 22, boxstyle="round,pad=0.2", ec="#C05621", fc="#FFFAF0", lw=2)
    ax.add_patch(out_box)
    ax.text(23, 29, "OUTPUT UNIT (OUTR)", ha='center', va='center', fontsize=9, fontweight='bold', color="#C05621")
    ax.text(23, 20, "• 8-Bit Latch Register\n• Hex 7-Seg Display / LEDs", ha='center', va='center', fontsize=7.5)
    ax.annotate('', xy=(38, 25), xytext=(46, 25), arrowprops=dict(arrowstyle="<-", color="#C05621", lw=2))

    # Execution Flow banner (Bottom Right)
    exec_box = patches.FancyBboxPatch((62, 14), 32, 22, boxstyle="round,pad=0.2", ec="#2B6CB0", fc="#EBF8FF", lw=1.5)
    ax.add_patch(exec_box)
    ax.text(78, 30, "EXECUTION TRACE", ha='center', va='center', fontsize=9, fontweight='bold', color="#2B6CB0")
    ax.text(78, 20, "T0: Fetch Opcode to IR\nT1: Decode & Bus Select\nT2: ALSU Computation\nT3: Store to Reg / OUTR", 
            ha='center', va='center', fontsize=7.5, family='monospace')

    plt.tight_layout()
    plt.savefig('figures/fig9_integrated_mini_computer.png', bbox_inches='tight')
    plt.close()

if __name__ == "__main__":
    print("Generating engineering schematics and architectural diagrams...")
    create_fig1()
    create_fig2()
    create_fig3()
    create_fig4()
    create_fig5()
    create_fig6()
    create_fig7()
    create_fig8()
    create_fig9()
    print("All 9 diagrams successfully generated in 'figures/' directory.")
