# Fast Work Beats Timeout

> **Topic:** Context · Go concurrency practice · `fast-work-beats-timeout.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race fast-work-beats-timeout.go
```

```go
package main

import (
	"context"
	"fmt"
	"time"
)

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 1*time.Second)
	defer cancel()

	done := make(chan bool)
	go func() {
		time.Sleep(50 * time.Millisecond)
		fmt.Println("fast work done")
		done <- true
	}()

	select {
	case <-done:
		fmt.Println("got result")
	case <-ctx.Done():
		fmt.Println("timed out:", ctx.Err())
	}
}
```

::: details Show the answer
Prints `fast work done` then `got result`. The work takes 50ms; the context allows 1s, so the goroutine finishes and sends on `done` while main is still waiting in the `select` — the `<-done` case wins and the timeout never fires.

*Bonus (the latent leak):* the `done` channel is **unbuffered**. It works here only because main is parked in the `select`, ready to receive at the moment the goroutine sends, so the unbuffered handoff succeeds. If the timing were reversed (timeout fires first, main leaves the `select`), `done <- true` would block forever with no receiver — a **goroutine leak**. In real code, buffer the result channel (`make(chan bool, 1)`) so the worker's send never blocks even if nobody's listening anymore.
:::
