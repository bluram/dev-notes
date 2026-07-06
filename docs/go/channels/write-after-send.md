# Write After Send

> **Topic:** Channels · Go concurrency practice · `write-after-send.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race write-after-send.go
```

```go
package main

import "fmt"

func main() {
	ch := make(chan int, 1)
	shared := 0

	go func() {
		ch <- 1
		shared = 99
	}()

	<-ch
	fmt.Println(shared)
}
```

::: details Show the answer
Usually prints `99`, but NOT guaranteed — this is a data race. The write `shared = 99` happens *after* the send, so it's outside the happens-before guarantee. The receiver can read `shared` before that write. `-race` flags it. (`v` would be safe; `shared` is not.)
:::
