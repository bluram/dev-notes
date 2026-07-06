# Receive From Closed Buffered

> **Topic:** Channels · Go concurrency practice · `receive-from-closed-buffered.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race receive-from-closed-buffered.go
```

```go
package main

import "fmt"

func main() {
	ch := make(chan int, 1)
	ch <- 1
	close(ch)

	v1, ok1 := <-ch
	v2, ok2 := <-ch
	fmt.Println(v1, ok1)
	fmt.Println(v2, ok2)
}
```

::: details Show the answer
Prints `1 true`, then `0 false`. Close does NOT discard buffered values; receivers drain them first (`ok == true`). Only after the buffer is empty do receives return the zero value with `ok == false`. Receiving from a closed channel is always safe.
:::
