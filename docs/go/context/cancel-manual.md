# Cancel Manual

> **Topic:** Context · Go concurrency practice · `cancel-manual.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race cancel-manual.go
```

```go
package main

import (
	"context"
	"fmt"
	"time"
)

func main() {
	ctx, cancel := context.WithCancel(context.Background())

	go func() {
		<-ctx.Done()
		fmt.Println("worker: stopping,", ctx.Err())
	}()

	fmt.Println("main: cancelling")
	cancel()
	time.Sleep(100 * time.Millisecond)
	fmt.Println("main: done")
}
```

::: details Show the answer
Prints, in order: `main: cancelling`, then `worker: stopping, context canceled`, then `main: done`. `cancel()` *closes* the `ctx.Done()` channel (it doesn't "send" a value), which unblocks the worker's `<-ctx.Done()`. `ctx.Err()` returns `context.Canceled` because a manual `cancel()` fired. The `Sleep` gives the worker time to print before main exits.
:::
