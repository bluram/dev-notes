# Process Memory Layout

> **Topic:** Memory & internals · **Difficulty for me:** 🔴 hard
>
> How the operating system arranges a program's memory, how the stack and heap
> grow, and where each kind of variable actually lives.

When your program runs, the OS gives it its own **virtual address space** — a
private, ordered "building" of memory. Every kind of data has a fixed floor
(a *segment*). This is that building, from the ground up:

![Process memory layout: code, data, bss, heap growing up, stack growing down](/images/process-memory-layout.png)

## The two categories

The segments split into two groups, and that split is the key idea:

| | Segments | Size | Set up when |
|---|---|---|---|
| **Static** (fixed) | `.text`, `.data`, `.bss` | Known at compile time, never changes | At program start |
| **Dynamic** (growing) | Heap, Stack | Changes constantly while running | During execution |

## Static floors (the foundation)

These three are created when the program launches and **never change size**.

### `.text` — Code Segment (bottom floor)
Your program compiled to machine code — the actual `MOV`, `ADD`, `DIV`
instructions. It is **read-only**: the program cannot rewrite its own
instructions while running (a safety guarantee, and it lets the OS share one
copy between multiple runs of the same program).

### `.data` — Initialized Data
**Globals/statics you gave a value in the source.** For example a global
`var Status = "active"`. The value is baked into the executable file on disk and
loaded straight into this segment.

### `.bss` — Uninitialized Data
**Globals you declared but didn't assign**, like `var GlobalCounter int`. The OS
**zeroes this whole segment at startup**, which is why an uninitialized global is
`0` / `""` / `nil` and never garbage.

::: tip Why `.bss` exists as a separate thing
`.bss` takes **no space in the executable file** — the file just records "reserve
N zeroed bytes." `.data` must store the actual bytes on disk. So a big
`var buf [1_000_000]byte` (unset) bloats memory at runtime but not the binary.
:::

## Dynamic floors: Heap and Stack (the interesting part)

Between the static floors and the top of the address space sits a large
**free space**. The **heap** and the **stack** share it and **grow toward each
other**. That "growing toward each other" is the whole trick — it lets each side
take as much of the shared free space as it needs, instead of pre-splitting it.

### Heap — grows **upward** (low → high addresses)
The warehouse for **dynamic, long-lived, or size-unknown-at-compile-time** data.

- Allocated and freed in an **arbitrary order** — you can free the middle block
  and keep the ones around it. This causes *fragmentation* and needs bookkeeping.
- In Go, you don't `free()` manually — the **Garbage Collector** reclaims
  heap memory that nothing points to anymore.
- Slower than the stack because every allocation talks to an allocator, and the
  GC has to periodically scan it.

### Stack — grows **downward** (high → low addresses)
Super-fast memory for **running functions**.

- Every function call pushes a new **stack frame** holding that call's local
  variables, arguments, and return address.
- When the function returns, its frame is **destroyed instantly** — just move the
  stack pointer back. No cleanup, no GC.
- This perfect LIFO order is *why the stack is much faster than the heap*:
  allocating is one instruction (bump the pointer), and the memory stays hot in
  CPU cache.

::: tip Registers vs. stack
The fastest locals may never even touch the stack — the compiler keeps them in
**CPU registers** for the moments they're in use, spilling to the stack frame
only when needed. Registers → stack → heap, fastest to slowest.
:::

## The mechanism: how growth actually works

```
 high addresses ┌───────────────┐
                │     Stack      │  ← grows DOWN as functions are called
                │       ↓        │
                │                │
                │   free space   │  ← the shared pool both sides eat into
                │                │
                │       ↑        │
                │      Heap      │  ← grows UP as you allocate
                ├───────────────┤
                │ .bss / .data   │
                │    .text       │
 low addresses  └───────────────┘
```

- Call a function → stack pointer moves **down** (frame added).
- Return → stack pointer moves **up** (frame removed).
- Allocate on the heap → heap boundary moves **up**.
- If they ever meet in the middle → **stack overflow** / out-of-memory.

## Go-specific reality (where the classic picture bends) {#go-specifics}

The diagram above is the **classic C / OS model**. It's the right mental model to
start from, but Go's runtime changes two things worth knowing:

::: warning The "pointers/slices/maps always go on the heap" rule is an oversimplification
What actually decides stack vs. heap in Go is **escape analysis**, done by the
compiler. If a value doesn't *escape* the function (nothing outside keeps a
reference after it returns), it stays on the fast stack — **even if it's a
pointer**. It only goes to the heap if it must outlive the call.

See the real decisions for your own code:
```bash
go build -gcflags="-m" ./...
# prints lines like:  ./main.go:10:9: &x escapes to heap
```
:::

::: warning Go doesn't have "one stack" — each goroutine has its own
The single stack-grows-down picture is per-thread in C. In Go, **every goroutine
gets its own small stack** (starts around 8 KB), and these stacks are
**growable**: when one runs out of room, the runtime allocates a bigger stack and
**copies the frames over**. So Go's stacks are managed by the runtime (backed by
heap memory), not the one fixed hardware stack in the diagram.
:::

## Points I found tricky (my weak spots)

- **Direction of growth is opposite.** Stack goes down (high→low), heap goes up
  (low→high). They aim at the shared `free space` between them.
- **Stack fast, heap slow — and *why*.** Not magic: stack = bump a pointer +
  auto-free + cache-hot; heap = allocator bookkeeping + GC scanning.
- **`.data` vs `.bss`.** Both hold globals. Given a value → `.data` (stored on
  disk). No value → `.bss` (zeroed at startup, costs nothing in the binary).
- **In Go, "pointer" ≠ "heap".** Escape analysis decides. Verify with
  `-gcflags=-m`. → see [Go-specific reality](#go-specifics)
- **Local variables die on return.** A local's lifetime is its function call. To
  keep data alive past that, it must live on the heap (that's what "escaping"
  means).

## One-line mental model

> **`.text`** = my code · **`.data`/`.bss`** = my globals · **Stack** = fast,
> automatic, per-call scratch space · **Heap** = big, long-lived, GC-managed
> storage — and stack & heap grow toward each other through the free space.
