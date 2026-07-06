# My Learning Notes

A personal knowledge base for my programming notes, solved tasks, and code
snippets. Built with [VitePress](https://vitepress.dev).

## How I use it

1. Write a `.md` file in the right folder under `docs/`:
   - `docs/javascript/` — topic notes
   - `docs/tasks/` — solved coding tasks
   - `docs/snippets/` — reusable code snippets
2. Add a link to it in the sidebar in `docs/.vitepress/config.mjs`.
3. `git push` — the site rebuilds and deploys automatically.

## Run it locally

```bash
npm install      # first time only
npm run dev      # start local dev server, then open the printed URL
```

## Other commands

```bash
npm run build    # build the static site
npm run preview  # preview the built site
```
