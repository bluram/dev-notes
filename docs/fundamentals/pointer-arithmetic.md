# Pointer Arithmetic & Offsets

> **Fundamentals** · reading · **Difficulty for me:** 🔴 hard
>
> Using `unsafe` to step a pointer by a byte **offset** and read a *neighbouring*
> variable on the stack.

A **pointer** holds a memory **address**. Normally Go won't let you do math on
that address — but the `unsafe` package can, by treating an address as a raw
number of bytes you can add to.

::: warning Educational only
`unsafe.Pointer` bypasses Go's type and memory safety. It's non-portable, can
break with the garbage collector, and is **not** for real programs. We use it
here purely to *see* how variables sit next to each other in memory.
:::

## The setup

Two locals declared in a function live next to each other in the current stack
frame. The [stack grows **downward**](/fundamentals/memory-layout) (high → low
addresses), so a later variable typically sits at a **lower** address than an
earlier one — one machine word (8 bytes) away.

```go
package main

import (
	"fmt"
	"unsafe"
)

func main() {
	x := 10
	y := 20

	// Address of x, as a raw pointer we can do math on.
	p := unsafe.Pointer(&x)

	// Step DOWN by 8 bytes (one 64-bit word) to reach y's slot.
	p = unsafe.Add(p, -8)

	// Read those 8 bytes as an int — we secretly read y through x.
	fmt.Println(*(*int)(p)) // 20
}
```

## What the offset means

| Offset from `&x` | Where you land |
|---|---|
| `-8` | the neighbouring local (`y`) — one word "down" the stack |
| `0` | `x` itself |
| `+8` | **up** into the call frame's bookkeeping — saved registers, return address… **garbage/danger** |

So `unsafe.Add(p, -8)` walks to the next variable; `+8` walks the other way into
the function-call machinery, which is meaningless data you must never treat as
your value.

::: warning Direction isn't guaranteed
The exact layout, order, and gaps between locals are up to the compiler and can
change between builds or with optimizations. This is why real code never relies
on it.
:::

## My takeaway

> A pointer is just an address = a number. `unsafe.Add` moves it by a byte
> **offset**. `-8` reaches the neighbour on the stack; `+8` climbs into call-frame
> bookkeeping. Fascinating to see, unsafe to depend on.
