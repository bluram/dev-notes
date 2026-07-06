# Select Timeout

> **Topic:** Channels · Go concurrency practice · `select-timeout.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race select-timeout.go
```

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	ch := make(chan int)

	select {
	case v := <-ch:
		fmt.Println("got", v)
	case <-time.After(100 * time.Millisecond):
		fmt.Println("timeout")
	}
}
```

::: details Show the answer
Prints `timeout` after ~100ms. `<-ch` never becomes ready (no sender); `time.After` delivers on its channel after 100ms, so that case wins. `time.After` is the escape hatch that stops a receive from blocking forever. (Without it, `<-ch` alone would deadlock.)
:::
