import { defineConfig } from 'vitepress'
import { tree } from './data/docs.js'

// Build the nested LEFT sidebar from the docs tree. Tasks live only in the
// right column, so they are intentionally not included here.
function toSidebar(nodes) {
  return nodes.map((n) => {
    const item = { text: n.text }
    if (n.link) item.link = n.link
    if (n.items) {
      item.collapsed = false
      item.items = toSidebar(n.items)
    }
    return item
  })
}

// VitePress config: https://vitepress.dev/reference/site-config
export default defineConfig({
  title: 'My Learning Notes',
  description: 'A personal knowledge base for programming notes, tasks, and code snippets.',

  // GitHub Pages serves a project repo under /<repo-name>/. This MUST match your
  // repository name (with leading + trailing slash), or CSS/links break on the
  // deployed site. If you name the repo differently, change this one line.
  // (For a repo named "<username>.github.io", use '/' instead.)
  base: '/dev-notes/',

  // Nice defaults
  lastUpdated: true,
  cleanUrls: true,

  themeConfig: {
    // The right-hand column shows this topic's tasks (custom theme), so turn
    // off the default on-page outline that normally lives there.
    outline: false,

    // Built-in local search (no external service needed)
    search: {
      provider: 'local'
    },

    // Top navigation bar
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Go', link: '/go/' },
      { text: 'Fundamentals', link: '/fundamentals/' }
    ],

    // Left sidebar: nested reading docs (generated from the docs tree). Tasks
    // are NOT here — they appear in the right-hand column per selected doc.
    // Edit the tree in docs/.vitepress/data/docs.js.
    sidebar: toSidebar(tree),

    socialLinks: [
      // Replace with your repo once it's on GitHub
      // { icon: 'github', link: 'https://github.com/your-username/project-zero' }
    ]
  }
})
