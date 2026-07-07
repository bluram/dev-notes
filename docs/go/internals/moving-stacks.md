# Moving Stacks

> **Go → Internals** · reading
>
> Why the same variable can have a different memory address at two points in the
> same program — something that does not happen in a language like C.

## The question

If you take the address of a local variable, run some code, and take its address
again — can that address be **different** the second time?

In C the answer is no: a local variable stays put for its whole lifetime. In Go
the answer is **yes**, and this note explains why.

## The idea: the stack can move

Local variables live on the **stack** — think of it as a room full of numbered
lockers, where each locker number is a memory address. A variable sits in a
locker; its address is that locker's number.

In Go, every goroutine starts with a **small** stack (about 8 KB). When a function
needs more room than the stack currently has, the Go runtime does three things:

1. it allocates a **bigger** stack,
2. it **copies everything** from the old stack into the new one — every local
   variable included,
3. it continues running on the new stack.

This is called **stack growth**. Because the variables were *copied to a new
place*, they now sit in different lockers — so their addresses **change**. The
data is identical; only the location moved.

## The program

The program below takes `array`'s address, calls a function that forces the stack
to grow, then takes `array`'s address again:

```go
package main

import (
	"fmt"
	"unsafe"
)

//go:noinline
func allocation(index int) byte {
	var data [1 << 20]byte
	return data[index]
}

func main() {
	var array [10]int

	address := uintptr(unsafe.Pointer(&array))
	fmt.Println("#1 array address:", address)

	allocation(100)

	address = uintptr(unsafe.Pointer(&array))
	fmt.Println("#2 array address:", address)
}
```

## Step by step

- `var array [10]int` — ten integers, placed on the stack.
- `address := uintptr(unsafe.Pointer(&array))` — read right to left:
  - `&array` is the **address** of `array`,
  - `unsafe.Pointer(...)` turns it into a raw pointer,
  - `uintptr(...)` turns that address into a plain **number** so it can be printed.
- `allocation(100)` calls the function that forces the stack to grow. Inside it,
  `var data [1 << 20]byte` asks for a large local: `1 << 20` is a bit shift
  meaning `2²⁰` = **1,048,576 bytes = 1 MB**. That does not fit the small stack,
  so the runtime grows it — and `array` is copied to a new location.
- `//go:noinline` is a compiler directive that stops Go from merging `allocation`
  into `main`. Without it the optimizer could remove the real call and the stack
  would not grow observably.
- The last two lines read `array`'s address a second time and print it.

## Running it

```
#1 array address: 824634441792
#2 array address: 824634507328
```

The two addresses are **different**. The exact numbers vary between runs; the
point is that `#2` is not the same as `#1`, because the stack moved `array`
between the two reads.

## Why it matters

A stack variable's address is **not stable** in Go. When the stack grows, the
runtime relocates the variables and **updates every real pointer** for you — a
proper pointer keeps pointing at the moved `array`. A
[`uintptr`](/go/internals/pointers-uintptr), however, is just a number the runtime
does **not** track, so it silently goes **stale**: it still holds the old address,
which is now an empty locker. That is the core reason `uintptr` is unsafe.

## Summary

The stack is a room for local variables. If a function needs more room than fits,
Go moves the whole room, and every variable gets a new address. Real pointers
follow the move; a `uintptr` — a bare number — does not.
