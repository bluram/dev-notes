import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import TopicTasks from './TopicTasks.vue'
import TopicHighlighter from './TopicHighlighter.vue'

// Extend the default theme:
//  - render the topic's task list in the right-hand aside (where the on-page
//    outline normally goes; the outline is disabled in config.mjs), and
//  - keep the current topic highlighted in the left sidebar (TopicHighlighter,
//    mounted via the always-present `layout-top` slot).
export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'layout-top': () => h(TopicHighlighter),
      'aside-top': () => h(TopicTasks)
    })
  }
}
