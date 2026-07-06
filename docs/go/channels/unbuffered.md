# Unbuffered Channels

> **Channels → Unbuffered** · reading
>
> The related practice tasks are in the **Tasks** column on the right.

An **unbuffered** channel has no capacity: `make(chan int)`. Every send must meet
a receiver at the **same moment** — it's a *rendezvous*, a direct handoff.

## How blocking works

| Operation | Blocks until… |
|---|---|
| Send `ch <- v` | a receiver is ready to take it |
| Receive `<-ch` | a sender is ready to give it |

Sender and receiver **synchronize**: whichever arrives first waits for the other.

## Rules that catch people out

- **A send with no receiver blocks forever.** If nothing else can receive, that's
  a **deadlock**.
- **Receiver placement matters.** If every goroutine is trying to send and the
  only receiver runs *after* a `wg.Wait()` that can't complete, you deadlock.
  Start the receiver *before* the sends and it flows.
- **Ordering between independent sends isn't guaranteed** — two goroutines each
  sending once may arrive in either order.
- **Happens-before:** a write *before* a send is visible to the receiver; a write
  *after* the send is a **data race**.

## Mental model

> An unbuffered channel is a handshake. Nobody proceeds until both hands meet, so
> a successful send/receive is also a synchronization point in time.
