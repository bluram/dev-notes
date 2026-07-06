# Two Senders Ordering

> **Topic:** Channels · Go concurrency practice · `two-senders-ordering.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race two-senders-ordering.go
```

```go
package main

import "fmt"

func main() {
	ch := make(chan int)
	go func() { ch <- 1 }()
	go func() { ch <- 2 }()

	a := <-ch
	b := <-ch
	fmt.Println(a, b)
}
```

::: details Show the answer
Prints `1 2` OR `2 1` — not guaranteed. Two independent sends have no ordering between them; each send only synchronizes with its own receive. The scheduler decides. No race (channels are safe), just non-deterministic order.
:::
