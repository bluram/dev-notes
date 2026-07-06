# Nil Channel Receive In Main

> **Topic:** Channels · Go concurrency practice · `nil-channel-receive-in-main.go`

Read the code and predict the outcome **before** running it. Ask: *what’s
guaranteed vs. race vs. panic vs. deadlock, and who blocks whom?* Then run it
with the race detector and compare — the gap is the lesson.

```bash
go run -race nil-channel-receive-in-main.go
```

```go
package main

import "fmt"

func main() {
	var ch chan int
	fmt.Println("waiting")
	<-ch
	fmt.Println("done")
}
```

::: details Show the answer
Prints `waiting`, then deadlock. Same nil channel, but here *main itself* receives on it. Nil-channel receive blocks forever, and now every goroutine (just main) is stuck → `deadlock!`. The difference from the previous file: *who* touches the nil channel.
:::
