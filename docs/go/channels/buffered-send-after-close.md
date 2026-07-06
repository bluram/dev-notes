# Buffered Send After Close

> **Topic:** Channels · Go concurrency practice · `buffered-send-after-close.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race buffered-send-after-close.go
```

```go
package main

import "fmt"

func main() {
	ch := make(chan int, 2)
	ch <- 1
	close(ch)
	ch <- 2
	fmt.Println(<-ch)
}
```

::: details Show the answer
`panic: send on closed channel` at `ch <- 2`. There was free buffer space, and it still panics — sending to a closed channel always panics, regardless of capacity. `closed != full`. The `1` already in the buffer is untouched by the close.
:::
