# Range With Done Signal

> **Topic:** Channels · Go concurrency practice · `range-with-done-signal.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race range-with-done-signal.go
```

```go
package main

import "fmt"

func main() {
	ch := make(chan int)
	done := make(chan struct{})

	go func() {
		for v := range ch {
			fmt.Println(v)
		}
		close(done)
	}()

	ch <- 1
	ch <- 2
	close(ch)
	<-done
}
```

::: details Show the answer
Prints `1` then `2`, then exits cleanly. `ch` carries data; `done` is a pure completion signal. Without `<-done`, main could `close(ch)` and return before the goroutine finished printing — `done` forces main to wait for the goroutine's `close(done)` before exiting. The received value is ignored; the close is the signal.
:::
