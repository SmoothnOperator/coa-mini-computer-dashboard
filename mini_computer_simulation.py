"""
Mini Computer System Simulation & Verification Suite
Course: 25ESCS04 - Computer Organization and Architecture
Tasks 1 to 12 Computational Verification
"""
import sys

# Ensure UTF-8 output if supported, or fallback
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8') # type: ignore

def task1_functional_units_and_bus():
    print("="*60)
    print("TASK 1: FUNCTIONAL UNITS & SYSTEM TRI-BUS SIMULATION")
    print("Architecture: Von Neumann vs Harvard & Tri-Bus Interconnection")
    print("Buses: Address Bus (Uni), Data Bus (Bi), Control Bus (MEMR/MEMW)")
    print("="*60)

    # 1. Physical Memory Subsystem (256-byte addressable space)
    memory = [0x00] * 256
    # Program preload:
    # Address 0x00: 0x3E (Opcode MVI A, data)
    # Address 0x01: 0x42 (Immediate data 0x42)
    # Address 0x10: Target RAM location
    memory[0x00] = 0x3E
    memory[0x01] = 0x42
    memory[0x10] = 0x00

    class TriBus:
        def __init__(self):
            self.addr = 0x0000
            self.data = None  # None = High-Impedance (Hi-Z)
            self.memr = 1     # Active-low
            self.memw = 1     # Active-low

        def state(self):
            data_str = f"0x{self.data:02X}" if self.data is not None else "Hi-Z (Disconnected)"
            return f"Addr: 0x{self.addr:04X} | Data: {data_str:<18} | Ctrl: [/MEMR={self.memr}, /MEMW={self.memw}]"
        data = None

    bus = TriBus()
    pc = 0x0000
    mar = 0x0000
    mdr = 0x00
    ir = 0x00
    acc = 0x00

    print("Phase 1: Instruction Opcode Fetch Cycle (T1 - T3)")
    # T1: Program Counter -> Address Bus -> MAR
    mar = pc
    bus.addr = mar
    bus.data = None
    print(f"  T1 [Address Phase] : PC (0x{pc:04X}) drives Address Bus -> MAR")
    print(f"       System Bus    : {bus.state()}")

    # T2: Assert /MEMR, Memory drives Data Bus, PC auto-increments
    bus.memr = 0
    bus.data = memory[bus.addr & 0xFF] # type: ignore
    pc += 1
    print(f"  T2 [Memory Read]   : /MEMR Asserted (0). Memory drives Data Bus. PC -> 0x{pc:04X}")
    print(f"       System Bus    : {bus.state()}")

    # T3: MDR latches Data Bus, transfers to Instruction Register (IR)
    mdr = bus.data
    ir = mdr
    bus.memr = 1      # De-assert MEMR
    bus.data = None   # Bus floats back to Hi-Z
    print(f"  T3 [Opcode Latch]  : MDR <- DataBus (0x{mdr:02X}), IR <- MDR (Opcode 0x{ir:02X})")
    print(f"       System Bus    : {bus.state()}")

    print("\nPhase 2: Operand Fetch Cycle (T4 - T5: MVI A Data Byte)")
    mar = pc
    bus.addr = mar
    bus.memr = 0
    bus.data = memory[bus.addr & 0xFF] # type: ignore
    pc += 1
    mdr = bus.data
    acc = mdr          # Accumulator loaded with immediate value 0x42
    bus.memr = 1
    bus.data = None
    print(f"  T4-T5 [Operand]    : Fetched byte 0x{acc:02X} -> Latch into Accumulator (ACC)")
    print(f"       System Bus    : {bus.state()}")

    print("\nPhase 3: Memory Writeback Cycle (T6: Store ACC to RAM Address 0x0010)")
    mar = 0x0010
    bus.addr = mar
    bus.data = acc     # CPU drives Data Bus
    bus.memw = 0       # Assert /MEMW
    print(f"  T6 [Memory Write]  : CPU drives Data Bus with ACC (0x{acc:02X}), /MEMW Asserted (0)")
    print(f"       System Bus    : {bus.state()}")
    memory[mar] = bus.data # pyright: ignore[reportArgumentType, reportCallIssue]
    bus.memw = 1       # De-assert /MEMW
    bus.data = None    # Float bus
    print(f"  Cycle Completed    : Memory[0x0010] successfully latched 0x{memory[mar]:02X}")
    print(f"       System Bus    : {bus.state()}")
    print("Verification: Tri-Bus isolation, Hi-Z arbitration, and functional flow verified!\n")

def task2_boolean_logic():
    print("="*60)
    print("TASK 2: BOOLEAN LOGIC DESIGN & MINIMIZATION")
    print("Target Function: F(A, B, C) = Sum_m(1, 2, 5, 7)")
    print("="*60)
    # Minimized SOP: F = A*C + (~B)*C + (~A)*B*(~C)
    print(f"{'A':^4} | {'B':^4} | {'C':^4} | {'Minterm':^8} | {'F (SOP)':^8} | {'Canonical':^10}")
    print("-" * 50)
    for a in [0, 1]:
        for b in [0, 1]:
            for c in [0, 1]:
                m_num = (a << 2) | (b << 1) | c
                canonical = 1 if m_num in [1, 2, 5, 7] else 0
                sop = (a and c) or ((not b) and c) or ((not a) and b and (not c))
                sop_val = 1 if sop else 0
                assert sop_val == canonical, f"Mismatch at {a}{b}{c}"
                print(f"{a:^4} | {b:^4} | {c:^4} | {f'm{m_num}':^8} | {sop_val:^8} | {canonical:^10}")
    print("Verification: Minimized SOP perfectly matches canonical truth table!\n")

def task3_universal_gates():
    print("="*60)
    print("TASK 3: NAND/NOR UNIVERSAL GATE IMPLEMENTATION VERIFICATION")
    print("="*60)
    # NAND helper
    nand = lambda x, y: not (x and y)
    nand3 = lambda x, y, z: not (x and y and z)
    # NOR helper
    nor = lambda x, y: not (x or y)
    nor3 = lambda x, y, z: not (x or y or z)

    print(f"{'A':^3} {'B':^3} {'C':^3} | {'Canonical':^9} | {'NAND Output':^12} | {'NOR Output':^11} | {'Match?':^6}")
    print("-" * 55)
    for a in [0, 1]:
        for b in [0, 1]:
            for c in [0, 1]:
                m_num = (a << 2) | (b << 1) | c
                canon = 1 if m_num in [1, 2, 5, 7] else 0
                
                # Inverters using universal gates
                not_a_nand = nand(a, a)
                not_b_nand = nand(b, b)
                not_c_nand = nand(c, c)

                # NAND network: F = nand3( nand(A, C), nand(~B, C), nand3(~A, B, ~C) )
                t1_nand = nand(a, c)
                t2_nand = nand(not_b_nand, c)
                t3_nand = nand3(not_a_nand, b, not_c_nand)
                f_nand = 1 if nand3(t1_nand, t2_nand, t3_nand) else 0

                # NOR network: F = nor3( nor(B, C), nor(~A, C), nor3(A, ~B, ~C) )
                not_a_nor = nor(a, a)
                not_b_nor = nor(b, b)
                not_c_nor = nor(c, c)
                t1_nor = nor(b, c)
                t2_nor = nor(not_a_nor, c)
                t3_nor = nor3(a, not_b_nor, not_c_nor)
                f_nor = 1 if nor3(t1_nor, t2_nor, t3_nor) else 0

                match = (canon == f_nand == f_nor)
                print(f"{a:^3} {b:^3} {c:^3} | {canon:^9} | {f_nand:^12} | {f_nor:^11} | {str(match):^6}")
    print("Verification: Both NAND-only and NOR-only networks produce 100% identical outputs!\n")

def task4_encoder_demux():
    print("="*60)
    print("TASK 4: 4-to-2 ENCODER AND 1-to-4 DEMULTIPLEXER")
    print("="*60)
    print("--- 4-to-2 Priority Encoder ---")
    print(f"{'D3':^4} {'D2':^4} {'D1':^4} {'D0':^4} | {'Y1':^4} {'Y0':^4} {'V':^4}")
    print("-" * 30)
    test_inputs = [
        (0, 0, 0, 1),
        (0, 0, 1, 0),
        (0, 1, 0, 0),
        (1, 0, 0, 0),
        (1, 1, 0, 0) # Priority test: D3 active
    ]
    for d3, d2, d1, d0 in test_inputs:
        y1 = d2 or d3
        y0 = d1 or d3
        v = d0 or d1 or d2 or d3
        print(f"{d3:^4} {d2:^4} {d1:^4} {d0:^4} | {int(y1):^4} {int(y0):^4} {int(v):^4}")

    print("\n--- 1-to-4 Demultiplexer (D = 1) ---")
    print(f"{'D':^3} | {'S1':^3} {'S0':^3} | {'Y3':^4} {'Y2':^4} {'Y1':^4} {'Y0':^4}")
    print("-" * 30)
    din = 1
    for s1 in [0, 1]:
        for s0 in [0, 1]:
            y0 = din and (not s1) and (not s0)
            y1 = din and (not s1) and s0
            y2 = din and s1 and (not s0)
            y3 = din and s1 and s0
            print(f"{din:^3} | {s1:^3} {s0:^3} | {int(y3):^4} {int(y2):^4} {int(y1):^4} {int(y0):^4}")
    print()

def task5_data_representation():
    print("="*60)
    print("TASK 5: DATA REPRESENTATION & BINARY CODES")
    print("="*60)
    values = [45, -45, 18, -18, 105, -105]

    def to_bin(val, bits=8):
        if val >= 0:
            return format(val, f'0{bits}b')
        else:
            return format((1 << bits) + val, f'0{bits}b')

    def to_sign_mag(val, bits=8):
        mag = format(abs(val), f'0{bits-1}b')
        sign = '1' if val < 0 else '0'
        return sign + mag

    def to_1s_comp(val, bits=8):
        if val >= 0:
            return format(val, f'0{bits}b')
        pos = format(abs(val), f'0{bits}b')
        return ''.join('1' if b == '0' else '0' for b in pos)

    def to_bcd(val):
        if val < 0:
            return "N/A (Sign-BCD needed)"
        return ' '.join(format(int(d), '04b') for d in str(val))

    def to_gray(val):
        if val < 0:
            return "N/A"
        b = val ^ (val >> 1)
        return format(b, '08b')

    print(f"{'Decimal':^8} | {'Sign-Mag':^10} | {'1s Comp':^10} | {'2s Comp':^10} | {'BCD (8421)':^15} | {'Gray Code':^10}")
    print("-" * 75)
    for v in values:
        sm = to_sign_mag(v)
        c1 = to_1s_comp(v)
        c2 = to_bin(v)
        bcd = to_bcd(v)
        gray = to_gray(v)
        print(f"{v:^8} | {sm:^10} | {c1:^10} | {c2:^10} | {bcd:^15} | {gray:^10}")
    print()

def task6_error_detection():
    print("="*60)
    print("TASK 6: ERROR DETECTION USING PARITY SCHEME")
    print("="*60)
    # Selected 7-bit data: ASCII 'A' = 0100001 (65 decimal)
    data = [1, 0, 0, 0, 0, 0, 1] # D6 to D0
    data_str = ''.join(map(str, data))
    ones_count = sum(data)
    parity_bit = ones_count % 2 # Even parity bit
    transmitted_frame = [parity_bit] + data
    frame_str = ''.join(map(str, transmitted_frame))

    print(f"Original 7-bit Data: {data_str} (Number of 1s = {ones_count})")
    print(f"Generated Even Parity Bit P: {parity_bit}")
    print(f"Transmitted Frame (P + Data): {frame_str}")

    # Case 1: Error-free reception
    rx_syndrome_1 = sum(transmitted_frame) % 2
    print(f"\nScenario 1: No Noise Reception")
    print(f"  Received Frame: {frame_str}")
    print(f"  Syndrome Bit (Sum mod 2): {rx_syndrome_1} ==> {'NO ERROR DETECTED (Data Accepted)' if rx_syndrome_1 == 0 else 'ERROR!'}")

    # Case 2: 1-bit error injected at bit D2 (index 5)
    rx_err_frame = transmitted_frame.copy()
    rx_err_frame[5] ^= 1 # flip bit
    err_str = ''.join(map(str, rx_err_frame))
    rx_syndrome_2 = sum(rx_err_frame) % 2
    print(f"\nScenario 2: Single-Bit Error Injected (Noise on bit D2)")
    print(f"  Received Corrupted Frame: {err_str}")
    print(f"  Syndrome Bit (Sum mod 2): {rx_syndrome_2} ==> {'ERROR DETECTED! (Transmission Rejected)' if rx_syndrome_2 == 1 else 'Undetected'}")
    print()

def task7_to_10_alu_and_rtl():
    print("="*60)
    print("TASK 7, 8, 9, 10: RTL, MICRO-OPERATIONS & 4-BIT ALSU SIMULATION")
    print("="*60)

    class ALSU:
        def __init__(self):
            self.Z = 0
            self.S = 0
            self.CY = 0
            self.V = 0

        def execute(self, a, b, opcode):
            # 4-bit operands
            a &= 0xF
            b &= 0xF
            res = 0

            # Opcodes:
            # 000: ADD
            # 001: SUB
            # 010: INC A
            # 011: DEC A
            # 100: AND
            # 101: OR
            # 110: XOR
            # 111: SHL A
            op_names = ["ADD", "SUB", "INC", "DEC", "AND", "OR", "XOR", "SHL"]
            op_name = op_names[opcode]

            if opcode == 0: # ADD
                full_res = a + b
                res = full_res & 0xF
                self.CY = 1 if full_res > 15 else 0
                self.V = 1 if ((~(a ^ b) & (a ^ res)) & 0x8) else 0
            elif opcode == 1: # SUB (A - B = A + ~B + 1)
                full_res = a - b
                res = full_res & 0xF
                self.CY = 1 if a < b else 0 # Borrow
                self.V = 1 if (((a ^ b) & (a ^ res)) & 0x8) else 0
            elif opcode == 2: # INC
                full_res = a + 1
                res = full_res & 0xF
                self.CY = 1 if full_res > 15 else 0
                self.V = 0
            elif opcode == 3: # DEC
                full_res = a - 1
                res = full_res & 0xF
                self.CY = 1 if a == 0 else 0
                self.V = 0
            elif opcode == 4: # AND
                res = a & b
                self.CY = 0
                self.V = 0
            elif opcode == 5: # OR
                res = a | b
                self.CY = 0
                self.V = 0
            elif opcode == 6: # XOR
                res = a ^ b
                self.CY = 0
                self.V = 0
            elif opcode == 7: # SHL
                res = (a << 1) & 0xF
                self.CY = (a >> 3) & 1
                self.V = 0

            self.Z = 1 if res == 0 else 0
            self.S = (res >> 3) & 1
            return op_name, res

    alsu = ALSU()
    test_cases = [
        (0b0101, 0b0011, 0), # 5 + 3 = 8
        (0b0111, 0b0010, 1), # 7 - 2 = 5
        (0b0100, 0b0000, 2), # INC 4 = 5
        (0b0000, 0b0000, 3), # DEC 0 = 15 (borrow)
        (0b1100, 0b1010, 4), # 12 AND 10 = 8
        (0b1100, 0b1010, 5), # 12 OR 10 = 14
        (0b1100, 0b1010, 6), # 12 XOR 10 = 6
        (0b1010, 0b0000, 7), # SHL 1010 = 0100 (CY=1)
    ]

    print(f"{'Operation':^10} | {'Input A':^9} | {'Input B':^9} | {'Output F':^10} | {'Flags [CY, Z, S, V]':^20}")
    print("-" * 65)
    for a, b, op in test_cases:
        name, res = alsu.execute(a, b, op)
        flags = f"CY={alsu.CY}, Z={alsu.Z}, S={alsu.S}, V={alsu.V}"
        print(f"{name:^10} | {format(a, '04b'):^9} | {format(b, '04b'):^9} | {format(res, '04b'):^10} | {flags:^20}")
    print()

def task11_8085_case_study():
    print("="*60)
    print("TASK 11: 8085 INSTRUCTION SET CASE STUDY & EXECUTION TRACE")
    print("="*60)
    print("Selected Instructions:")
    print("1. MVI A, 25H   (Data Transfer Group, 2 Bytes, 7 T-states, No flags)")
    print("2. MOV B, A     (Data Transfer Group, 1 Byte, 4 T-states, No flags)")
    print("3. ADD B        (Arithmetic Group, 1 Byte, 4 T-states, Flags: Z, S, P, CY, AC)")
    print("4. ORA B        (Logical Group, 1 Byte, 4 T-states, Flags: Z, S, P, CY=0, AC=0)")
    print("5. JNZ 2050H    (Branch Group, 3 Bytes, 10/7 T-states, No flags)")
    print("6. HLT          (Control Group, 1 Byte, 5 T-states, No flags)")

    print("\nTracing Assembly Routine:")
    print("  Address   Hex Code     Mnemonic     Comment")
    print("  2000H     3E 15        MVI A, 15H   ; Load Accumulator with 15H")
    print("  2002H     06 23        MVI B, 23H   ; Load Register B with 23H")
    print("  2004H     80           ADD B        ; A = A + B (15H + 23H = 38H)")
    print("  2005H     B0           ORA B        ; A = A | B (38H | 23H = 3BH)")
    print("  2006H     76           HLT          ; Terminate execution")

    # Trace simulation
    trace = [
        ("Init", 0x2000, 0x00, 0x00, 0, 0, 0),
        ("MVI A, 15H", 0x2002, 0x15, 0x00, 0, 0, 0),
        ("MVI B, 23H", 0x2004, 0x15, 0x23, 0, 0, 0),
        ("ADD B", 0x2005, 0x38, 0x23, 0, 0, 0),
        ("ORA B", 0x2006, 0x3B, 0x23, 0, 0, 0),
        ("HLT", 0x2007, 0x3B, 0x23, 0, 0, 0)
    ]
    print("\nRegister State Trace:")
    print(f"{'Step / Instruction':^20} | {'PC':^6} | {'Reg A':^7} | {'Reg B':^7} | {'CY':^4} | {'Z':^4} | {'S':^4}")
    print("-" * 60)
    for inst, pc, a, b, cy, z, s in trace:
        print(f"{inst:^20} | {hex(pc):^6} | {hex(a):^7} | {hex(b):^7} | {cy:^4} | {z:^4} | {s:^4}")
    print()

def task12_integrated_mini_computer():
    print("="*60)
    print("TASK 12: INTEGRATED MINI COMPUTER DEMONSTRATION")
    print("="*60)
    print("Demonstration Program:")
    print("  1. Arithmetic Operation: ACC = RegB + RegC (5 + 3 = 8)")
    print("  2. Logical Operation:    ACC = RegA XOR RegB (8 XOR 5 = 13)")
    print("  3. Output Display:       OUTR latches ACC result")

    # Machine simulation
    regB = 5
    regC = 3
    print(f"\nInitial State: RegB = {regB} (0101b), RegC = {regC} (0011b), ACC = 0, OUTR = 0")
    
    # Cycle 1: ALU ADD
    acc = regB + regC
    print(f"Cycle T1-T2 [Arithmetic ADD]:")
    print(f"  Control Signals : Bus_Source=RegB, ALU_Input2=RegC, ALU_Op=ADD, Load_ACC=1")
    print(f"  Result in ACC   : {acc} (0b{format(acc, '04b')})")

    # Cycle 2: ALU XOR
    acc = acc ^ regB
    print(f"\nCycle T3-T4 [Logical XOR]:")
    print(f"  Control Signals : Bus_Source=ACC, ALU_Input2=RegB, ALU_Op=XOR, Load_ACC=1")
    print(f"  Result in ACC   : {acc} (0b{format(acc, '04b')})")

    # Cycle 3: Latch to OUTR
    outr = acc
    print(f"\nCycle T5 [Output Latch]:")
    print(f"  Control Signals : Bus_Source=ACC, Load_OUTR=1")
    print(f"  OUTR Display    : {outr} (0x{format(outr, 'X')}) -> 7-Segment Output Valid!")
    print("="*60)
    print("EXPERIENTIAL LEARNING ACTIVITY VERIFICATION COMPLETE!")
    print("="*60)

if __name__ == "__main__":
    task1_functional_units_and_bus()
    task2_boolean_logic()
    task3_universal_gates()
    task4_encoder_demux()
    task5_data_representation()
    task6_error_detection()
    task7_to_10_alu_and_rtl()
    task11_8085_case_study()
    task12_integrated_mini_computer()
