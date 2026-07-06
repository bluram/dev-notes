# Nil Channel Send

> **Topic:** Channels · Go concurrency practice · `nil-channel-send.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race nil-channel-send.go
```

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	var ch chan int
	go func() {
		ch <- 1
	}()
	fmt.Println("waiting")
	time.Sleep(time.Second)
	fmt.Println("done")
}
```

::: details Show the answer
Prints `waiting` then `done`. `var ch chan int` is a nil channel (zero value), never made. Send on a nil channel blocks forever, so the goroutine freezes — but main only prints/sleeps/returns, never touching `ch`. Main exits and kills the orphan. No deadlock.
:::
