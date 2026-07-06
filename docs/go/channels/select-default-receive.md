# Select Default Receive

> **Topic:** Channels · Go concurrency practice · `select-default-receive.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race select-default-receive.go
```

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	ch := make(chan int)
	go func() {
		time.Sleep(time.Second)
		ch <- 1
	}()

	select {
	case v := <-ch:
		fmt.Println("got", v)
	default:
		fmt.Println("nothing ready")
	}
}
```

::: details Show the answer
Prints `nothing ready`. `default` makes `select` non-blocking: at the instant it runs, `ch` has no value (the goroutine is still sleeping), so no receive case is ready and `default` fires immediately. Main then exits before the goroutine wakes.
:::
