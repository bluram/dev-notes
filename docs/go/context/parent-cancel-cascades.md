# Parent Cancel Cascades

> **Topic:** Context · Go concurrency practice · `parent-cancel-cascades.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race parent-cancel-cascades.go
```

```go
package main

import (
	"context"
	"fmt"
	"time"
)

func main() {
	parent, cancelParent := context.WithCancel(context.Background())
	child, cancelChild := context.WithCancel(parent)
	defer cancelChild()

	go func() {
		<-child.Done()
		fmt.Println("child cancelled:", child.Err())
	}()

	cancelParent()
	time.Sleep(100 * time.Millisecond)
	fmt.Println("main done")
}
```

::: details Show the answer
Prints `child cancelled: context canceled`, then `main done`. Cancelling the **parent** cascades down and cancels the **child** too, so `child.Done()` closes and the goroutine prints with `context.Canceled`. Cancellation flows **down** the tree (parent → child), never up (cancelling a child would not affect the parent). Under the hood: cancelling a context closes its done channel and recursively cancels every child.
:::
