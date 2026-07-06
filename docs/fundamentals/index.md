# Fundamentals

Notes on computer architecture and low-level memory — how data actually lives in
memory and how the CPU sees it. Each note focuses on the parts that were hard to
understand.

## Numbers & the CPU

- [Integer Overflow](/fundamentals/integer-overflow) — why `230 + 26` wraps to `0`, and where the lost bit goes
- [Signed vs Unsigned](/fundamentals/signed-unsigned) — the hardware is "blind"; the compiler decides
- [CPU Registers](/fundamentals/cpu-registers) — fixed-size registers and the `AL`/`AH` sub-register windows
- [Memory & Cache](/fundamentals/memory-and-cache) — right-sizing types to save RAM and hit the cache
- [Struct Alignment & Padding](/fundamentals/alignment) — why field order changes a struct's size

## Memory & pointers

- [Memory Layout](/fundamentals/memory-layout) — the process address space: `.text`, `.data`, `.bss`, heap, stack
- [Pointer Arithmetic & Offsets](/fundamentals/pointer-arithmetic) — stepping a pointer by a byte offset with `unsafe`
- [Endianness](/fundamentals/endianness) — big-endian vs little-endian byte order
