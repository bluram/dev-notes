# Background Done Never Fires

> **Topic:** Context · Go concurrency practice · `background-done-never-fires.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race background-done-never-fires.go
```

```go
package main

import (
	"context"
	"fmt"
	"time"
)

func main() {
	ctx := context.Background()

	go func() {
		<-ctx.Done()
		fmt.Println("this line")
	}()

	fmt.Println("main running")
	time.Sleep(100 * time.Millisecond)
	fmt.Println("main exiting")
}
```

::: details Show the answer
Prints `main running` then `main exiting`; `"this line"` never prints. `context.Background().Done()` returns a **nil channel**, and receiving from a nil channel blocks forever — so the goroutine freezes at `<-ctx.Done()`. It's an orphan: main runs, sleeps, exits, and kills it. No deadlock (main was never blocked). This is why Background is only ever the *root* you derive cancellable contexts from — by itself it can never be cancelled.
:::
