# Counter Atomic

> **Topic:** Shared State · Go concurrency practice · `counter-atomic.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race counter-atomic.go
```

```go
package main

import (
	"fmt"
	"sync"
	"sync/atomic"
)

func main() {
	var count atomic.Int64
	var wg sync.WaitGroup

	for i := 0; i < 1000; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			count.Add(1)
		}()
	}

	wg.Wait()
	fmt.Println(count.Load())
}
```

::: details Show the answer
No race. `atomic.Int64.Add` is a single indivisible operation, so all 1000 increments land. Prints `1000`, guaranteed. (Mechanism: indivisible instruction, *not* lock-and-wait.)
:::
