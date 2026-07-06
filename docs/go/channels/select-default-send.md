# Select Default Send

> **Topic:** Channels · Go concurrency practice · `select-default-send.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race select-default-send.go
```

```go
package main

import "fmt"

func main() {
	ch := make(chan int, 1)
	ch <- 1

	select {
	case ch <- 2:
		fmt.Println("sent 2")
	default:
		fmt.Println("buffer full")
	}
}
```

::: details Show the answer
Prints `buffer full`. A *send* case is "ready" only if it wouldn't block — i.e., the buffer has room. The cap-1 buffer already holds `1`, so the send would block; the case isn't ready, and `default` fires. This is the non-blocking-send pattern. (Without `default`, the send blocks and — being the only goroutine — deadlocks.)
:::
