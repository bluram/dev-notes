# Unbuffered Send Then Send

> **Topic:** Channels · Go concurrency practice · `unbuffered-send-then-send.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race unbuffered-send-then-send.go
```

```go
package main

import "fmt"

func main() {
	ch := make(chan int)
	go func() {
		ch <- 1
		ch <- 2
	}()
	fmt.Println(<-ch)
}
```

::: details Show the answer
Prints `1`. The goroutine sends 1 (main receives it), then blocks forever on the second send (no receiver). That stuck goroutine is an *orphan*: main already has its value and exits, killing it. No deadlock, because main was never blocked.
:::
