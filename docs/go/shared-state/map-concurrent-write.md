# Map Concurrent Write

> **Topic:** Shared State · Go concurrency practice · `map-concurrent-write.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race map-concurrent-write.go
```

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	m := make(map[int]int)
	var wg sync.WaitGroup

	for i := 0; i < 10000; i++ {
		wg.Add(1)
		go func(n int) {
			defer wg.Done()
			m[n] = n * n
		}(i)
	}

	wg.Wait()
	fmt.Println(len(m))
}
```

::: details Show the answer
Fatal runtime crash: `fatal error: concurrent map writes`. Maps are special — the runtime has a built-in detector that *intentionally aborts* the program on concurrent map writes, rather than letting the map corrupt. Not a silent wrong-number race; a hard crash. **Fix:** guard with a `sync.Mutex`, or use `sync.Map`.

*Note on reproducing it:* this detector is **contention-dependent**, not guaranteed. At low goroutine counts the writes may not overlap and the program prints fine — which is exactly why it's dangerous (it can pass in testing and crash in production). This file uses 10000 goroutines so the crash fires reliably. The `-race` detector, by contrast, flags the race instantly even at low counts — another reason to always run with `-race`.
:::
