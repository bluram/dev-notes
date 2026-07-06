# Send To Full Buffer

> **Topic:** Channels · Go concurrency practice · `send-to-full-buffer.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race send-to-full-buffer.go
```

```go
package main

import "fmt"

func main() {
	ch := make(chan int, 2)
	ch <- 1
	ch <- 2
	ch <- 3
	close(ch)
	for v := range ch {
		fmt.Println(v)
	}
}
```

::: details Show the answer
Deadlock (`all goroutines are asleep`). Buffer cap 2 holds 1 and 2; `ch <- 3` blocks because the buffer is full, and main is the only goroutine, so nothing can ever drain it. The `close`/`range` are never reached. (A blocking send becomes a deadlock when nothing can unblock it.)
:::
