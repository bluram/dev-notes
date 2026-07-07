# Pointer Arithmetic & Offsets

> **Go → Internals** · reading
>
> Using `unsafe` to step a pointer by a byte offset and reach a neighbouring
> variable on the stack.

## The question

A pointer holds a memory address. Normally Go forbids doing arithmetic on that
address. But what if you *could* add a byte offset to a pointer — where would you
land, and what would you read? The `unsafe` package lets you try, by treating an
address as a raw number of bytes you can add to.

::: warning Educational only
`unsafe.Pointer` bypasses Go's type and memory safety. It is non-portable, can
break with the garbage collector, and is **not** for real programs. It is used
here only to observe how variables sit next to each other in memory.
:::

## The idea

Two locals declared in a function sit next to each other in the current stack
frame. The [stack grows downward](/fundamentals/memory-layout) (high → low
addresses), so a variable declared later typically sits at a **lower** address
than an earlier one — one machine word (8 bytes) away. So stepping a pointer down
by 8 bytes should land on the neighbour.

## The code

```go
package main

import (
	"fmt"
	"unsafe"
)

func main() {
	x := 10
	y := 20

	p := unsafe.Pointer(&x)
	p = unsafe.Add(p, -8)

	fmt.Println(*(*int)(p)) // 20
}
```

## Step by step

- `p := unsafe.Pointer(&x)` — take the address of `x` as a raw pointer that math
  can be done on.
- `p = unsafe.Add(p, -8)` — move the pointer **down** by 8 bytes (one 64-bit
  word), which lands on `y`'s slot.
- `*(*int)(p)` — convert the raw pointer back to an `*int` and read it. It prints
  `20` — the value of `y`, reached through `x`.

## What the offset means

| Offset from `&x` | Where it lands |
|---|---|
| `-8` | the neighbouring local (`y`) — one word down the stack |
| `0` | `x` itself |
| `+8` | up into the call frame's bookkeeping — saved registers, return address… garbage |

So `-8` walks to the next variable; `+8` walks the other way into the
function-call machinery, which is meaningless data that must never be treated as a
value.

::: warning Direction isn't guaranteed
The exact layout, order, and gaps between locals are decided by the compiler and
can change between builds or with optimizations. That is why real code never
relies on this.
:::

## Summary

> A pointer is an address — a number. `unsafe.Add` moves it by a byte offset:
> `-8` reaches the neighbouring variable on the stack; `+8` climbs into call-frame
> bookkeeping. Useful to observe, unsafe to depend on.
