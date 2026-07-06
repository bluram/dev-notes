# Waitgroup Senders Then Receive

> **Topic:** Channels · Go concurrency practice · `waitgroup-senders-then-receive.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race waitgroup-senders-then-receive.go
```

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	ch := make(chan int)
	var wg sync.WaitGroup

	for i := 0; i < 3; i++ {
		wg.Add(1)
		go func(n int) {
			defer wg.Done()
			ch <- n
		}(i)
	}

	wg.Wait()

	close(ch)
	for v := range ch {
		fmt.Println(v)
	}
}
```

::: details Show the answer
Deadlock. The channel is unbuffered, so each `ch <- n` blocks until a receiver runs. But the only receiver (`range ch`) is placed *after* `wg.Wait()`, and `wg.Wait()` can't return until the goroutines finish their sends — which they can't, with no receiver. All goroutines asleep → deadlock. The receiver runs in code that never executes.

**Fix:** receive concurrently — e.g. `go func(){ wg.Wait(); close(ch) }()` then `range ch` in main.
:::
