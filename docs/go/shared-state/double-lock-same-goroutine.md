# Double Lock Same Goroutine

> **Topic:** Shared State · Go concurrency practice · `double-lock-same-goroutine.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race double-lock-same-goroutine.go
```

```go
package main

import (
	"fmt"
	"sync"
	"time"
)

func main() {
	var mu sync.Mutex

	fmt.Println("start")

	go func() {
		fmt.Println("worker")
		mu.Lock()
		mu.Lock()
		fmt.Println("locked twice")
		mu.Unlock()
		mu.Unlock()
	}()

	time.Sleep(time.Second)

	fmt.Println("end")
}
```

::: details Show the answer
Deadlock. `sync.Mutex` is not reentrant: the same goroutine calling `Lock()` twice without unlocking blocks forever on the second `Lock()`. Only goroutine → `deadlock!`. "locked twice" never prints.
:::
