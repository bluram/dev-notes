# Buffered Channels

> **Channels → Buffered** · reading
>
> The related practice tasks are in the **Tasks** column on the right.

A **buffered** channel has capacity: `make(chan int, 2)` can hold 2 values
before a sender has to wait. It lets a sender **run ahead** of the receiver.

## How blocking works

| Operation | Blocks when… |
|---|---|
| Send `ch <- v` | the buffer is **full** |
| Receive `<-ch` | the buffer is **empty** |

So with spare capacity, a send returns immediately without a receiver present —
that's the whole point of buffering.

## Rules that catch people out

- **Send on a closed channel panics** — *even if the buffer has room.* `closed`
  is not the same as `full`.
- **Closing doesn't discard buffered values.** Receivers drain what's already in
  the buffer first (`ok == true`), then get the zero value with `ok == false`.
- **A full buffer with no drainer is a deadlock**, just like an unbuffered send
  with no receiver.
- In a `select`, a **send case is "ready" only if the buffer has room** — this is
  the non-blocking-send pattern.

## Mental model

> A buffered channel is a small queue. Sending is "drop it in the queue" (blocks
> only when the queue is full); receiving is "take from the queue" (blocks only
> when it's empty).
