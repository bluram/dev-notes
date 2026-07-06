# Struct Alignment & Padding

> **Fundamentals** · reading · **Difficulty for me:** 🔴 hard
>
> Why a struct with 3 small fields can take **24 bytes**, and how reordering the
> same fields shrinks it to **16**.

## Alignment: types want "tidy" addresses

The CPU reads memory in aligned chunks, not byte-by-byte. So each type has an
**alignment**: a value of size `N` wants to start at an address that's a multiple
of `N`.

| Type | Size | Wants address multiple of |
|---|---|---|
| `bool`, `int8` | 1 | 1 (anywhere) |
| `int16` | 2 | 2 |
| `int32` | 4 | 4 |
| `int64`, pointer | 8 | 8 |

A misaligned read (e.g. an `int64` starting at address 3) is slower or, on some
CPUs, outright forbidden — so the compiler makes sure it never happens.

## Padding: the gap bytes that keep fields aligned

To honour alignment, the compiler inserts **padding** — unused filler bytes —
between fields so each one lands on a valid boundary. Watch what happens with a
badly ordered struct:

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

1. **7 bytes after `a`** — to push `b` to offset 8 (its required alignment).
2. **7 bytes after `c` (tail padding)** — the struct is padded up to a multiple
   of its *largest* field's alignment (8), so that in an **array** of these,
   every element's `b` stays aligned.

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

The `unsafe` package reports the real numbers:

```go
import "unsafe"

unsafe.Sizeof(Bad{})        // 24
unsafe.Sizeof(Good{})       // 16
unsafe.Alignof(int64(0))    // 8
unsafe.Offsetof(Bad{}.b)    // 8  ← note the gap from offset 1
```

Those offsets are exactly the addresses the [pointer-offset trick](/fundamentals/pointer-arithmetic)
walks through — padding is why a field isn't always where you'd naively expect.

## My takeaway

> Alignment = each type wants an address that's a multiple of its size. Padding =
> the filler bytes the compiler adds to guarantee that. **Order struct fields
> from largest to smallest** to minimise padding and shrink the struct.
