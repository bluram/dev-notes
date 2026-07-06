# Context

`ctx.Done()` *is* a done-channel; `cancel()` *closes* it; deriving children wires their done-channels to the parent so one cancel cascades down the tree. Manual cancel → `Canceled`; timeout → `DeadlineExceeded`.

## Tasks

- [Cancel Manual](/go/context/cancel-manual)
- [Timeout Beats Work](/go/context/timeout-beats-work)
- [Background Done Never Fires](/go/context/background-done-never-fires)
- [Parent Cancel Cascades](/go/context/parent-cancel-cascades)
- [Fast Work Beats Timeout](/go/context/fast-work-beats-timeout)
