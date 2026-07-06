# Closed Channel Signal

> **Topic:** Channels · Go concurrency practice · `closed-channel-signal.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race closed-channel-signal.go
```

```go
package main

import "fmt"

func main() {
	done := make(chan struct{})

	go func() {
		fmt.Println("working")
		<-done
		fmt.Println("never prints?")
	}()

	close(done)
	fmt.Println("main done")
}
```

::: details Show the answer
Only `main done` is guaranteed. `<-done` is a *receive*; once `close(done)` runs, that receive returns immediately (closed channels never block receivers), so the goroutine *could* print "never prints?". But main's body is tiny and it returns almost immediately, killing the orphan goroutine — so "working" and "never prints?" may or may not appear. Orphan, not deadlock.
:::
