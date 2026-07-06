# Mixed Lock

> **Topic:** Shared State · Go concurrency practice · `mixed-lock.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race mixed-lock.go
```

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var mu sync.Mutex
	balance := 100

	var wg sync.WaitGroup
	wg.Add(2)

	go func() {
		defer wg.Done()
		mu.Lock()
		balance += 50
		mu.Unlock()
	}()

	go func() {
		defer wg.Done()
		balance -= 30
	}()

	wg.Wait()
	fmt.Println(balance)
}
```

::: details Show the answer
Data race. One goroutine locks before touching `balance`; the other does `balance -= 30` with no lock. A mutex only works if *every* accessor locks — one goroutine ignoring it makes the lock worthless. Output unpredictable. **Fix:** lock in the second goroutine too.
:::
