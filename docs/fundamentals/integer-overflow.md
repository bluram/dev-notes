# Integer Overflow

> **Fundamentals** · reading · **Difficulty for me:** 🔴 hard
>
> Why `230 + 26` can equal `0`, and what physically happens to the "lost" bit.

An integer type has a **fixed number of bits**, so it can only hold a fixed
range of values. Go past the top and it **wraps around** to the bottom — that's
overflow.

## The clock analogy

A `uint8` (unsigned 8-bit) holds `0` to `255` — that's `2⁸ = 256` slots. Think of
it as a clock face with 256 positions. Add past `255` and the hand sweeps past
the top and lands back near `0`:

```
230 + 26 = 256 → wraps to 0
```

The rule is just modular arithmetic:

> **result = (a + b) mod 2ⁿ**  — for `n` bits.

So `256 mod 256 = 0`.

## The bit level: where the extra bit goes

`230 + 26` in binary needs **9 bits**, but a `uint8` register is an **8-bit
window**. The 9th (carry) bit has nowhere to go, so the hardware **drops it**:

```
  1110 0110   (230)
+ 0001 1010   ( 26)
-----------
1 0000 0000   (256, needs 9 bits)
↑
this top bit is discarded → 0000 0000 = 0
```

The carry isn't rounded or saved — it physically falls outside the 8-bit lane.
(This ties directly to [CPU Registers](/fundamentals/cpu-registers): the "8-bit
window" is a sub-register like `AL`.)

## Signed types wrap too

An `int8` holds `-128..127`. Overflow wraps the same way, just around a different
circle:

```
127 + 1 → -128
```

## Go specifics

- **Runtime overflow is silent.** Go uses two's-complement wraparound and does
  **not** panic — the value just wraps. You have to guard against it yourself.
- **Constant overflow is a compile error.** `var x uint8 = 256` won't build —
  the compiler catches *constant* overflow, but not values computed at runtime.

```go
var x uint8 = 230
x += 26
fmt.Println(x) // 0
```

## My takeaway

> A fixed-width integer is a ring, not a line. Adding doesn't go "off the end" —
> it loops, and any bit that doesn't fit the width is thrown away.
