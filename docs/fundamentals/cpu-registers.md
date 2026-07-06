# CPU Registers

> **Fundamentals** · reading
>
> The CPU's registers have a fixed physical size — so how does it work with a
> tiny `uint8`?

**Registers** are the handful of super-fast storage slots *inside* the CPU where
actual computation happens. Values hop from RAM into a register, get added or
multiplied, and hop back out.

## Registers don't shrink

A 64-bit CPU has 64-bit registers. It **cannot** physically resize a register
down to 8 bits just because your variable is a `uint8`. The hardware is fixed.

Instead, it works on a **small window inside a big register**.

## The "matryoshka" registers (x86)

On x86, one 64-bit register nests smaller named views of itself:

```
┌───────────────────────── RAX (64-bit) ─────────────────────────┐
│                          ┌──────── EAX (32-bit) ────────┐        │
│                          │              ┌── AX (16) ──┐  │        │
│                          │              │  AH  │  AL  │  │        │
└──────────────────────────────────────────┴──────┴──────┴────────┘
                                             8-bit   8-bit
```

- `RAX` — full 64 bits
- `EAX` — low 32 bits
- `AX` — low 16 bits
- `AL` / `AH` — the low / high 8-bit halves of `AX`

A `uint8` operation runs in an **8-bit window like `AL`**. The rest of the big
register isn't used for that value.

## Why this connects to overflow

That 8-bit window is exactly why [Integer Overflow](/fundamentals/integer-overflow)
happens: an 8-bit add produces at most 8 bits of result *in that window*, and the
9th carry bit falls outside `AL` and is dropped. The register size **is** the
wraparound boundary.

## My takeaway

> The CPU never resizes itself to your data. It keeps big fixed registers and
> operates on a small sub-register window (`AL`) for small types — and the edge
> of that window is where overflow happens.
