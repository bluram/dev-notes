<script setup>
// RIGHT COLUMN: the tasks for whatever doc is selected on the left.
// Select a parent doc (Channels) → all its subtree's tasks; select a child
// (Buffered / Unbuffered) → only that child's tasks.
import { computed } from 'vue'
import { useRoute, withBase } from 'vitepress'
import { resolveNode, subtreeTasks, normalizePath } from '../data/docs.js'

const route = useRoute()

const node = computed(() => resolveNode(route.path))
const tasks = computed(() => (node.value ? subtreeTasks(node.value) : []))

function isActive(link) {
  return normalizePath(route.path) === normalizePath(link)
}
</script>

<template>
  <nav v-if="tasks.length" class="doc-tasks">
    <div class="doc-tasks__title">{{ node.text }} · Tasks</div>
    <ul class="doc-tasks__list">
      <li v-for="task in tasks" :key="task.link">
        <a
          :href="withBase(task.link)"
          class="doc-tasks__link"
          :class="{ 'is-active': isActive(task.link) }"
        >{{ task.text }}</a>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.doc-tasks {
  padding-top: 4px;
}
.doc-tasks__title {
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  margin-bottom: 10px;
}
.doc-tasks__list {
  list-style: none;
  margin: 0;
  padding: 0;
  border-left: 1px solid var(--vp-c-divider);
}
.doc-tasks__link {
  display: block;
  padding: 4px 0 4px 12px;
  margin-left: -1px;
  font-size: 13px;
  line-height: 1.4;
  color: var(--vp-c-text-2);
  border-left: 1px solid transparent;
  transition: color 0.2s, border-color 0.2s;
}
.doc-tasks__link:hover {
  color: var(--vp-c-text-1);
}
.doc-tasks__link.is-active {
  color: var(--vp-c-brand-1);
  font-weight: 600;
  border-left-color: var(--vp-c-brand-1);
}
</style>
