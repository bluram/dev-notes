# Shared State

Mutexes, atomics, and data races. If memory is touched by more than one goroutine and anyone writes, it’s a race unless something synchronizes every access.

## Tasks

- [Counter No Sync](/go/shared-state/counter-no-sync)
- [Counter Atomic](/go/shared-state/counter-atomic)
- [Mixed Lock](/go/shared-state/mixed-lock)
- [Double Lock Same Goroutine](/go/shared-state/double-lock-same-goroutine)
- [Map Concurrent Write](/go/shared-state/map-concurrent-write)
