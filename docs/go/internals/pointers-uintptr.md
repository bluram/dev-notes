# Pointers & uintptr

> **Go → Internals** · reading
>
> The difference between a **value**, its **address**, a **pointer**, and a
> **`uintptr`** — and why a variable's address can change while the program runs.

## Value vs. address

Two different things:

- **The value** — the actual data (e.g. ten integers).
- **The address** — a *number* saying **where** in RAM that data lives.

```go
var array [10]int   // the VALUE: ten integers, living somewhere in RAM
                    // that "somewhere" is a number, e.g. 824634441792
```

The address is just a location number, **not** the data itself.

## Pointer vs. uintptr

Both hold the **same address**. The difference is what you can *do* with it, and
whether Go looks after it.

```go
p := &array                              // pointer:  holds array's address
address := uintptr(unsafe.Pointer(&array)) // uintptr: the same address, as a number
```

| | Holds | Read the value? | Does Go track it? |
|---|---|---|---|
| **pointer** `&array` | an address | **Yes** — `*p` gives the value | **Yes** — follows the value if it moves |
| **`uintptr`** | the same address, as a plain integer | **No** — can't dereference a number | **No** — can go stale |

::: tip The house analogy
- **value** = the family living in the house
- **address** = the street address, "123 Main St"
- **pointer** = a GPS tracker that keeps following the family even if they move
- **`uintptr`** = "123 Main St" written on a sticky note — a real address, but just
  paper. Nobody updates it if the family moves.
:::

## Why you can't read a value from a `uintptr`

`*address` is a **compile error** — to Go, `address` is an integer, not a pointer.
The number *is* a real location, but the language refuses to treat it as a live
reference. To actually read the value you must convert it **back** to a pointer:

```go
p := (*[10]int)(unsafe.Pointer(address)) // number → pointer
value := *p                              // now you can read it
```

…which is **unsafe**, precisely because Go didn't keep that number up to date.

## Demo: an address can change (moving stacks)

You can *prove* this: a short program prints `array`'s address before and after a
function call, and the two numbers come out **different** — because Go moved the
stack, and `array` with it. The value is the same; only its *location* changed.

**→ [Moving Stacks](/go/internals/moving-stacks)** — the full, step-by-step
walkthrough of why a variable's address can change.

## Why it matters

> A stack variable's address is **not stable** in Go. Real **pointers** are safe —
> the runtime updates them when memory moves. A **`uintptr`** is just a number the
> runtime ignores, so it silently goes **stale**. That's the whole reason
> `uintptr` is "unsafe": never hold an address as a `uintptr` across anything that
> could move memory. (This is the ground shifting under the
> [pointer-offset trick](/go/internals/pointer-arithmetic).)

## Summary

> Value = the data. Address = a number saying where. Pointer = a *tracked*
> address you can follow. `uintptr` = the *same* address as a bare number — can't
> read through it, and Go won't keep it correct.
