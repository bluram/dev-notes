# Counter No Sync

> **Topic:** Shared State · Go concurrency practice · `counter-no-sync.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race counter-no-sync.go
```

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var count int
	var wg sync.WaitGroup

	for i := 0; i < 1000; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			count++
		}()
	}

	wg.Wait()
	fmt.Println(count)
}
```

::: details Show the answer
Data race. 1000 goroutines do `count++` (read-add-write) on a shared variable with no synchronization, so increments are lost. Output is unpredictable, usually < 1000, different each run. `-race` flags it. **Fix:** mutex or `atomic.Int64`.
:::
