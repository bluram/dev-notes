# Signed vs Unsigned Integers

> **Fundamentals** · reading
>
> The CPU can't see a "minus sign" — so who decides whether `1111 1111` is `255`
> or `-1`?

## The hardware is "blind"

To the processor, a value in memory is **just a row of bits** — zeros and ones.
There is no hidden "sign flag" attached. The exact same 8 bits:

```
1111 1111
```

mean **255** if you treat them as `uint8`, or **-1** if you treat them as `int8`.
The bits don't change — only the *interpretation* does.

## The sign bit (two's complement)

For a **signed** type, the **most significant bit (MSB)** is read as the sign:
`0` = positive, `1` = negative. Signed integers use **two's complement**, which
is why `1111 1111` is `-1` (not `-127`) and the ranges look like this:

| Type | Bits | Range |
|---|---|---|
| `uint8` | 8 | `0 … 255` |
| `int8` | 8 | `-128 … 127` |

For an **unsigned** type, that same top bit is just another value bit — no sign,
so the range is all-positive and twice as high at the top.

## Who decides: the compiler

Since the CPU is blind, the **compiler** (Go, here) emits a *different machine
instruction* depending on the declared type, telling the CPU how to interpret
the bits:

| Operation | Signed | Unsigned |
|---|---|---|
| Divide | `IDIV` | `DIV` |
| Shift right | arithmetic (keeps sign) | logical (fills 0) |

So `int` vs `uint` isn't a property of the memory — it's a promise the compiler
keeps by choosing the right opcode.

## The gotcha: unsigned underflow

Because there are no negatives, subtracting below `0` **wraps to the top**:

```go
var x uint8 = 0
x--                 // not -1...
fmt.Println(x)      // 255
```

This is the same wraparound as [Integer Overflow](/fundamentals/integer-overflow),
just at the bottom edge. It's a classic source of bugs in loops like
`for i := uint(...); i >= 0; i--` — that condition is **always true**.

## My takeaway

> Bits carry no sign. `int` vs `uint` only tells the *compiler* which
> instructions to use so the CPU interprets the top bit as a sign or as value.
