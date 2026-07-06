# Memory & Cache Efficiency

> **Fundamentals** · reading
>
> Why picking `uint8` instead of `int64` for a small value can save tens of
> megabytes — and make the program *faster*, not just smaller.

## Choosing the right type saves RAM

Every value takes as many bytes as its type, whether or not it needs them:

| Type | Bytes |
|---|---|
| `uint8` | 1 |
| `int64` | 8 |

A person's **age** fits easily in `uint8` (0–255). Store it as `int64` and you
pay 8× for nothing. At scale that's real memory:

```
10,000,000 users × age field

  as uint8:  10,000,000 × 1 byte  =  10 MB
  as int64:  10,000,000 × 8 bytes =  80 MB   ← 70 MB wasted
```

Same data, same correctness — just a wasteful type.

## The bigger win: cache

RAM is slow compared to the CPU. To cope, the CPU keeps a tiny, ultra-fast
**cache**, and it pulls data from RAM in fixed blocks called **cache lines**
(commonly **64 bytes**) — never one byte at a time.

So **densely packed data is faster**: more useful values fit in each 64-byte
line, meaning fewer trips to slow RAM.

```
64-byte cache line

  uint8 ages:  ██████████████████████████████████  64 ages per line
  int64 ages:  ████████                              8 ages per line
```

Iterating a million `uint8`s touches **8× fewer cache lines** than a million
`int64`s. The savings isn't only space — it's the number of slow memory fetches.

::: tip Struct field order matters too
Because of alignment/padding, the *order* of fields in a struct changes its size.
Ordering fields largest → smallest can shrink a struct and pack more per cache
line — see [Struct Alignment & Padding](/fundamentals/alignment).
:::

## My takeaway

> Right-sizing types isn't just tidiness. Smaller values → more per cache line →
> fewer slow RAM trips → less memory **and** more speed.
