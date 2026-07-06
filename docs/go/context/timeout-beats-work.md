# Timeout Beats Work

> **Topic:** Context · Go concurrency practice · `timeout-beats-work.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race timeout-beats-work.go
```

```go
package main

import (
	"context"
	"fmt"
	"time"
)

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 100*time.Millisecond)
	defer cancel()

	select {
	case <-time.After(1 * time.Second):
		fmt.Println("work finished")
	case <-ctx.Done():
		fmt.Println("cancelled:", ctx.Err())
	}
}
```

::: details Show the answer
Prints `cancelled: context deadline exceeded` after ~100ms. The 100ms timeout fires long before `time.After(1s)`, so `ctx.Done()` closes first and that `select` case wins. `ctx.Err()` is `DeadlineExceeded` (not `Canceled`) because a *timeout/deadline* fired rather than a manual cancel. Remember the pair: manual cancel → `Canceled`; timeout/deadline → `DeadlineExceeded`.
:::
