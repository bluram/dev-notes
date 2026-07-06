# Receiver Running Before Sends

> **Topic:** Channels · Go concurrency practice · `receiver-running-before-sends.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race receiver-running-before-sends.go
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

	wg.Add(1)
	go func() {
		defer wg.Done()
		for v := range ch {
			fmt.Println(v)
		}
	}()

	ch <- 10
	ch <- 20
	close(ch)
	wg.Wait()
}
```

::: details Show the answer
Prints `10` then `20`, clean exit. The mirror of the previous file: the receiver (`range ch`) is already running in a goroutine *before* main sends, so each unbuffered send finds its partner immediately. `close(ch)` ends the range, the goroutine returns, `wg.Done()` fires, `wg.Wait()` unblocks. Receiver placement is the whole difference.
:::
