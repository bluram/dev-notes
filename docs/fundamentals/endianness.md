# Endianness

> **Fundamentals** · reading
>
> When a number needs several bytes, which byte goes first in memory? That choice
> is *endianness*.

## Quick refresher: hex and bytes

The `0x` prefix means **hexadecimal**. Each hex digit is 4 bits, so **every 2 hex
characters = exactly 1 byte**:

```
0x12345678
  12 34 56 78   ← four bytes
```

## The question

A single byte has no ordering issue. But `0x12345678` is **4 bytes** — so in what
order do they get written into memory addresses? Two conventions exist:

### Big-Endian — "human order"
Most significant byte **first** (at the lowest address), like we write numbers
left-to-right:

```
address:  →  low ....... high
bytes:       12 34 56 78
```

### Little-Endian — "backwards"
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
  order"), so data is converted on the way in/out.
- **Debugging hex dumps** — a memory dump on your machine shows little-endian, so
  `0x12345678` appears as `78 56 34 12`. Knowing this stops the confusion.
- **`unsafe`/casting** — reinterpreting bytes as a number (see
  [Pointer Arithmetic](/fundamentals/pointer-arithmetic)) gives your CPU's native
  order.

## In Go

The `encoding/binary` package makes the choice explicit so you never guess:

```go
import "encoding/binary"

b := make([]byte, 4)
binary.BigEndian.PutUint32(b, 0x12345678)
// b = [0x12 0x34 0x56 0x78]

binary.LittleEndian.PutUint32(b, 0x12345678)
// b = [0x78 0x56 0x34 0x12]
```

## My takeaway

> Endianness is just the byte order of a multi-byte number. Big-endian = MSB
> first (human/network order); little-endian = LSB first (Intel/AMD). One byte
> never cares; multi-byte values always do.
