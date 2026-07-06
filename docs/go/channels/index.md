# Channels

Goroutines communicate through **channels** — typed pipes that also
**synchronize** the goroutines using them. Correctness here is about *what's
guaranteed* and *who blocks whom*, not what a program happens to print.

## Read next

- [Buffered Channels](/go/channels/buffered) — channels with capacity; senders can run ahead
- [Unbuffered Channels](/go/channels/unbuffered) — zero capacity; every send is a direct handoff

## The one question that solves most channel puzzles

> Not "what will it print?" but **"what's guaranteed vs. race vs. panic vs.
> deadlock, and who blocks whom?"**

---

> **Tasks:** the practice tasks for channels are in the **Tasks** column on the
> right. Selecting **Channels** shows all of them; selecting **Buffered** or
> **Unbuffered** narrows to just that group.
