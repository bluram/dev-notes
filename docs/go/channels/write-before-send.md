# Write Before Send

> **Topic:** Channels · Go concurrency practice · `write-before-send.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race write-before-send.go
```

```go
package main

import "fmt"

func main() {
	done := make(chan bool)
	result := 0

	go func() {
		result = 7
		done <- true
	}()

	<-done
	fmt.Println(result)
}
```

::: details Show the answer
Prints `7`, guaranteed, no race. The write `result = 7` happens *before* the send, so the receiver is guaranteed to see it. This is the safe mirror of write-after-send — ordering relative to the send is the whole difference.
:::
