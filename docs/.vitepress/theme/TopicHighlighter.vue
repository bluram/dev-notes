<script setup>
// Keeps the current doc highlighted in the LEFT sidebar. On a doc page that's
// the page itself; on a task page it's the doc that owns the task (e.g. an
// Unbuffered task lights up "Unbuffered"). VitePress only marks exact page
// matches, so we add our own `topic-active` class.
import { watch, nextTick, onMounted } from 'vue'
import { useRoute } from 'vitepress'
import { resolveNode, normalizePath } from '../data/docs.js'

const route = useRoute()

function update() {
  if (typeof document === 'undefined') return
  const node = resolveNode(route.path)
  const target = node && node.link ? normalizePath(node.link) : null

  for (const a of document.querySelectorAll('.VPSidebar a[href]')) {
    a.classList.remove('topic-active')
    if (target) {
      const href = normalizePath(new URL(a.href).pathname)
      if (href === target) a.classList.add('topic-active')
    }
  }
}

onMounted(update)
watch(() => route.path, () => nextTick(update))
</script>

<template>
  <span class="topic-highlighter" aria-hidden="true"></span>
</template>

<style>
.topic-highlighter {
  display: none;
}

/* Match VitePress's own active-link styling. */
.VPSidebar a.topic-active,
.VPSidebar a.topic-active .text {
  color: var(--vp-c-brand-1) !important;
  font-weight: 600;
}
</style>
