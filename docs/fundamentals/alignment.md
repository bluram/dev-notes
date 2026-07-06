# Struct Alignment & Padding

> **Fundamentals** · reading · **Difficulty for me:** 🔴 hard
>
> *Why* the CPU cares where a value sits in memory, and how that leads to padding
> and struct sizes.

## Why alignment exists: the CPU reads memory in fixed blocks

Start with one fact about the hardware.

On a **32-bit system** the machine word is **4 bytes**, so the CPU reads RAM
**4 bytes at a time**. But — and this is the key part — **not starting from any
byte you like.** RAM is pre-divided into fixed 4-byte **blocks**, and the CPU can
only grab a *whole block, starting at a block edge* (address 0, 4, 8, 12, …):

```
 addr:  0  1  2  3 │ 4  5  6  7 │ 8  9 10 11 │ 12 13 14 15
        └─block 0─┘ └─block 1─┘ └─block 2─┘ └──block 3──┘
```

The CPU can read block `0–3`, or block `4–7`, and so on. It **cannot** say "give
me 4 bytes starting at address 1" — that would straddle two blocks, and the
hardware physically can't do that in one read.

::: tip The mental model
Think of RAM as an **egg carton cut into rows of 4**. You can lift out a whole
row in one motion — but you can't grab "the last egg of row 1 plus three eggs of
row 2" at once. They're in different rows. The CPU reads memory the same way:
whole blocks only.
:::

## Reading an `int64` — the aligned (good) case

An `int64` is **8 bytes = two 4-byte blocks**. If the compiler places it at
address 8 (a block edge), it fills **two whole blocks exactly**:

```
 addr:  8  9 10 11 │ 12 13 14 15
        [═════ int64 (8 bytes) ═════]
          block 2       block 3
```

To read it, the CPU reads block 2, then block 3 — **2 reads. Done.** This is what
"aligned" means: the value sits neatly on block edges.

## Reading a misaligned `int64` — the bad case

Now imagine a lone `uint8` (1 byte) came first, and the `int64` got shoved right
after it, **starting at address 1**. Its 8 bytes now smear across **three**
blocks:

```
 addr:  0  1  2  3 │ 4  5  6  7 │ 8  9 10 11
           [════════ int64 (8 bytes) ════════]
         block 0       block 1      block 2
```

- bytes `1,2,3` live in block 0
- bytes `4,5,6,7` live in block 1
- byte `8` lives in block 2

Since the CPU can't grab partial blocks, to read this **one number** it must now
read **all three blocks** — **3 reads instead of 2** — and then shift and stitch
the pieces together inside its registers. Slower.

::: warning On some CPUs it's not just slower — it crashes
Modern x86 tolerates misaligned reads (paying the speed penalty). But some CPUs
(e.g. older ARM) **refuse** — a misaligned read triggers a hardware *alignment
fault* and the program dies on the spot.
:::

## The rule that follows

To avoid that, the compiler follows one rule:

> **A value of size `N` is placed at an address that's a multiple of `N`.**

That guarantees it lands on block edges and needs the **fewest** reads.

| Type | Size | Placed at address multiple of |
|---|---|---|
| `bool`, `int8` | 1 | 1 (anywhere is fine) |
| `int16` | 2 | 2 |
| `int32` | 4 | 4 |
| `int64`, pointer | 8 | 8 |

**The whole link in one line:** a 32-bit CPU reads memory in fixed 4-byte blocks;
an `int64` always needs 2 blocks; alignment makes sure those 2 blocks are whole
and edge-aligned, so it's exactly **2 reads, never 3**.

## Padding: the price of staying aligned

To keep every field on its correct boundary, the compiler inserts **padding** —
unused filler bytes. Watch a badly ordered struct:

```go
type Bad struct {
	a bool  // offset 0
	b int64 // must start at a multiple of 8...
	c bool
}
```

```
byte:  0    1 2 3 4 5 6 7    8 .............. 15   16    17..23
       [a]  [ padding (7) ]  [      b (8)      ]   [c]   [ pad 7 ]
                                                          ↑ tail padding
total = 24 bytes  (only 10 are real data)
```

Two lots of padding appear:

1. **7 bytes after `a`** — to push `b` to offset 8 (its required alignment), so
   `b` sits on block edges.
2. **7 bytes after `c` (tail padding)** — the struct is padded up to a multiple
   of its *largest* field's alignment (8), so that in an **array** of these,
   every element's `b` stays aligned too.

The compiler's logic: **wasting a few bytes on padding is cheaper than making the
CPU do extra reads.**

## Reorder the fields → smaller struct

Same three fields, ordered **largest → smallest**:

```go
type Good struct {
	b int64 // offset 0
	a bool  // offset 8
	c bool  // offset 9
}
```

```
byte:  0 .............. 7    8    9    10..15
       [      b (8)      ]   [a]  [c]  [ pad 6 ]
total = 16 bytes
```

Only tail padding remains → **16 bytes instead of 24**. Same data, 33 % smaller,
and (per [Memory & Cache](/fundamentals/memory-and-cache)) more of them fit in
each cache line.

## Check it yourself in Go

```go
import "unsafe"

unsafe.Sizeof(Bad{})        // 24
unsafe.Sizeof(Good{})       // 16
unsafe.Alignof(int64(0))    // 8
unsafe.Offsetof(Bad{}.b)    // 8  ← the gap padding created
```

Those offsets are exactly the addresses the [pointer-offset trick](/fundamentals/pointer-arithmetic)
walks through — padding is why a field isn't always where you'd naively expect.

::: tip Modern 64-bit machines
The example uses a 32-bit system (4-byte blocks) because it's easiest to picture.
A 64-bit machine works the same way with **8-byte** blocks — which is exactly why
`int64` aligns to 8 there, and a single aligned `int64` is just **1 read**.
:::

## My takeaway

> The CPU grabs memory in fixed word-size blocks and only on block edges.
> **Alignment** = putting a value where it fits in the fewest whole blocks (fewest
> reads). **Padding** = the filler bytes that guarantee it. Order struct fields
> **largest → smallest** to minimise padding.
