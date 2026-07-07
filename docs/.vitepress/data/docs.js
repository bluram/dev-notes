// The single source of truth for the LEFT sidebar (nested reading docs) and the
// RIGHT column (tasks per node). Edit by hand:
//   - a reading doc:  { text, link, tasks: [] }
//   - a doc with tasks: give it a tasks: [{ text, link }, ...] array
//   - nesting: add an items: [ ...child nodes ] array
// Then create the matching .md file under docs/. Links are base-less (/go/...).
export const tree = [
  {
    "text": "Go",
    "items": [
      {
        "text": "Concurrency",
        "items": [
      {
        "text": "Channels",
        "link": "/go/channels/",
        "tasks": [
          {
            "text": "Nil Channel Send",
            "link": "/go/channels/nil-channel-send"
          },
          {
            "text": "Nil Channel Receive In Main",
            "link": "/go/channels/nil-channel-receive-in-main"
          },
          {
            "text": "Write After Send",
            "link": "/go/channels/write-after-send"
          },
          {
            "text": "Write Before Send",
            "link": "/go/channels/write-before-send"
          },
          {
            "text": "Select Default Receive",
            "link": "/go/channels/select-default-receive"
          },
          {
            "text": "Select Timeout",
            "link": "/go/channels/select-timeout"
          },
          {
            "text": "Closed Channel Signal",
            "link": "/go/channels/closed-channel-signal"
          },
          {
            "text": "Range With Done Signal",
            "link": "/go/channels/range-with-done-signal"
          }
        ],
        "items": [
          {
            "text": "Buffered",
            "link": "/go/channels/buffered",
            "tasks": [
              {
                "text": "Buffered Send After Close",
                "link": "/go/channels/buffered-send-after-close"
              },
              {
                "text": "Receive From Closed Buffered",
                "link": "/go/channels/receive-from-closed-buffered"
              },
              {
                "text": "Send To Full Buffer",
                "link": "/go/channels/send-to-full-buffer"
              },
              {
                "text": "Select Default Send",
                "link": "/go/channels/select-default-send"
              }
            ]
          },
          {
            "text": "Unbuffered",
            "link": "/go/channels/unbuffered",
            "tasks": [
              {
                "text": "Unbuffered Send Then Send",
                "link": "/go/channels/unbuffered-send-then-send"
              },
              {
                "text": "Two Senders Ordering",
                "link": "/go/channels/two-senders-ordering"
              },
              {
                "text": "Waitgroup Senders Then Receive",
                "link": "/go/channels/waitgroup-senders-then-receive"
              },
              {
                "text": "Receiver Running Before Sends",
                "link": "/go/channels/receiver-running-before-sends"
              }
            ]
          }
        ]
      },
      {
        "text": "Shared State",
        "link": "/go/shared-state/",
        "tasks": [
          {
            "text": "Counter No Sync",
            "link": "/go/shared-state/counter-no-sync"
          },
          {
            "text": "Counter Atomic",
            "link": "/go/shared-state/counter-atomic"
          },
          {
            "text": "Mixed Lock",
            "link": "/go/shared-state/mixed-lock"
          },
          {
            "text": "Double Lock Same Goroutine",
            "link": "/go/shared-state/double-lock-same-goroutine"
          },
          {
            "text": "Map Concurrent Write",
            "link": "/go/shared-state/map-concurrent-write"
          }
        ]
      },
      {
        "text": "Context",
        "link": "/go/context/",
        "tasks": [
          {
            "text": "Cancel Manual",
            "link": "/go/context/cancel-manual"
          },
          {
            "text": "Timeout Beats Work",
            "link": "/go/context/timeout-beats-work"
          },
          {
            "text": "Background Done Never Fires",
            "link": "/go/context/background-done-never-fires"
          },
          {
            "text": "Parent Cancel Cascades",
            "link": "/go/context/parent-cancel-cascades"
          },
          {
            "text": "Fast Work Beats Timeout",
            "link": "/go/context/fast-work-beats-timeout"
          }
        ]
      }
        ]
      },
      {
        "text": "Internals",
        "items": [
          { "text": "Pointers & uintptr", "link": "/go/internals/pointers-uintptr", "tasks": [] },
          { "text": "Moving Stacks", "link": "/go/internals/moving-stacks", "tasks": [] },
          { "text": "Pointer Arithmetic & Offsets", "link": "/go/internals/pointer-arithmetic", "tasks": [] }
        ]
      }
    ]
  },
  {
    "text": "Fundamentals",
    "items": [
      {
        "text": "Integer Overflow",
        "link": "/fundamentals/integer-overflow",
        "tasks": []
      },
      {
        "text": "Signed vs Unsigned",
        "link": "/fundamentals/signed-unsigned",
        "tasks": []
      },
      {
        "text": "CPU Registers",
        "link": "/fundamentals/cpu-registers",
        "tasks": []
      },
      {
        "text": "Memory & Cache",
        "link": "/fundamentals/memory-and-cache",
        "tasks": []
      },
      {
        "text": "Struct Alignment & Padding",
        "link": "/fundamentals/alignment",
        "tasks": []
      },
      {
        "text": "Memory Layout",
        "link": "/fundamentals/memory-layout",
        "tasks": []
      },
      {
        "text": "Endianness",
        "link": "/fundamentals/endianness",
        "tasks": []
      }
    ]
  }
]

// Strip trailing ".html" / "index" so paths compare cleanly with cleanUrls.
export function normalizePath(p) {
  return p.replace(/index\.html$/, '').replace(/\.html$/, '')
}

// All tasks in a node's subtree (its own + every descendant's).
export function subtreeTasks(node) {
  let out = [...(node.tasks || [])]
  for (const child of node.items || []) out = out.concat(subtreeTasks(child))
  return out
}

// The doc node whose readable page is exactly this path.
export function findByLink(path, nodes = tree) {
  for (const n of nodes) {
    if (n.link && normalizePath(n.link) === path) return n
    if (n.items) {
      const found = findByLink(path, n.items)
      if (found) return found
    }
  }
  return null
}

// The doc node that owns this task path.
export function findByTask(path, nodes = tree) {
  for (const n of nodes) {
    if ((n.tasks || []).some((t) => normalizePath(t.link) === path)) return n
    if (n.items) {
      const found = findByTask(path, n.items)
      if (found) return found
    }
  }
  return null
}

// Resolve any page (a doc page or a task page) to its doc node.
export function resolveNode(path) {
  const p = normalizePath(path)
  return findByLink(p) || findByTask(p)
}
