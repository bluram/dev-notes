# Endianness

> **Fundamentals** · reading
>
> When a number needs several bytes, which byte goes first in memory? That choice
> is *endianness*.

## The question

A single byte has no ordering problem. But many numbers need several bytes — for
example `0x12345678` is 4 bytes. So in what **order** are those bytes written into
consecutive memory addresses? There are two conventions, and this note explains
the difference.

## Background: hex and bytes

The `0x` prefix means **hexadecimal**. Each hex digit is 4 bits, so **every 2 hex
characters = exactly 1 byte**:

```
0x12345678
  12 34 56 78   ← four bytes
```

Those four bytes are what get stored — the question is just their order.

## The two orders

### Big-endian — "human order"
Most significant byte **first** (at the lowest address), the way we write numbers
left-to-right:

```
address:  →  low ....... high
bytes:       12 34 56 78
```

### Little-endian — "reversed"
Least significant byte **first**. This is what **Intel/AMD** CPUs (your PC) use:

```
address:  →  low ....... high
bytes:       78 56 34 12
```

Same number, opposite byte order in memory.

## Why it matters

- **Binary formats & files** — you must read bytes back in the same endianness
  they were written, or you get a scrambled number.
- **Networking** — network protocols standardize on big-endian ("network byte
  order"), so data is converted on the way in and out.
- **Debugging hex dumps** — a memory dump on a PC shows little-endian, so
  `0x12345678` appears as `78 56 34 12`. Knowing this avoids confusion.
- **Reinterpreting bytes** — casting raw bytes to a number (see
  [Pointer Arithmetic](/go/internals/pointer-arithmetic)) gives the CPU's native
  order.

## In Go

The `encoding/binary` package makes the choice explicit, so it is never left to
guesswork:

```go
import "encoding/binary"

b := make([]byte, 4)
binary.BigEndian.PutUint32(b, 0x12345678)
// b = [0x12 0x34 0x56 0x78]

binary.LittleEndian.PutUint32(b, 0x12345678)
// b = [0x78 0x56 0x34 0x12]
```

## Summary

> Endianness is the byte order of a multi-byte number. Big-endian = most
> significant byte first (human / network order); little-endian = least
> significant byte first (Intel/AMD). A single byte never cares; multi-byte
> values always do.
