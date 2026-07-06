# Go Concurrency Practice

Self-test snippets for goroutines, channels, shared state, and context. Each
task shows a small program — predict the outcome, run it with `-race`, then
reveal the answer.

## How to use these

1. **Don’t reveal the answer first.** Read only the code.
2. From the code, work out the outcome: prints what (and in what order/timing)?
   blocks? panics? deadlocks? races?
3. Run it with the race detector: `go run -race <file>.go`
4. Compare the real output to your prediction. The **gap** is the lesson.
5. Only then expand *Show the answer* to confirm the "why."

> The single question that solves almost all of these: **not "what will it
> print?" but "what’s guaranteed vs. race vs. panic vs. deadlock, and who blocks
> whom?"**

## Sections

- [Channels](/go/channels/) — 16 tasks
- [Shared State](/go/shared-state/) — 5 tasks
- [Context](/go/context/) — 5 tasks

## Core principles

1. **Channels:** correctness is about *what’s guaranteed* and *who blocks whom* — not what it happens to print.
2. **Shared state:** if memory is touched by more than one goroutine and anyone writes, it’s a race unless something synchronizes every access. Channels protect only the value they carry, not other variables.
3. **Context:** `ctx.Done()` *is* a done-channel; `cancel()` *closes* it; deriving children wires their done-channels to the parent so one cancel cascades down the tree. Manual cancel → `Canceled`; timeout → `DeadlineExceeded`. Always `defer cancel()`.
