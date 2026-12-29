# Savoie Research Group website

The group's site at <https://savoie-research-group.github.io>. Plain HTML, CSS and JavaScript with nothing to build. A push to `main` deploys it through `.github/workflows/static.yml`.

Working with an AI agent? Its instructions for posts, profiles and the site's style are in `AGENTS.md`. Most agents read that file by themselves, and `CLAUDE.md` points Claude to it. If yours does not, ask it to read `AGENTS.md` first.

## Where things are
- `content.js`: people, alumni, publications, code and research text. Most updates only need this file.
- `img/`: portraits, named as in `content.js` (for example `img/bryan-piguave.jpg`).
- `posts/`: the blog posts, one folder each, as their authors made them.
- `pages.js`: the layout of each page, and the text on the home page.
- `stage.js`, `stage.css`: the Blog and the Data + Code pages, a list beside a stage that shows the entry that is picked. The Blog page's year buttons appear by themselves once there are posts from two years.
- `hero.js`, `model.js`, `scenes.js`: the research pictures.
- `wall.js`, `flip.js`: the wall of discs that draws them.
- `core.js`: page switching, day and night, and the mock-up of the blog editor.
- `game.js`: the hidden game.
- `*.css`: styles. `layout.css` has the page layout.
- `people.html`, `publications.html`, `research.html`, `data+code.html`, `contact.html`: send old links to the matching page of this site.
- `assets/`: pictures from the previous site. This site does not use them.

## Adding a blog post
1. Put the post in `posts/<name>/` with an `index.html`. Everything it needs should be in that folder. To start from the group's template, copy `posts/template/`, which has Drew's Digital Chromatography design and follows the site's day and night setting. A page with its own design works too: the blog shows every post exactly as its author made it.
2. Add it to the top of `D.posts` in `content.js`. If the page has its own day and night button, `m` names the storage key it uses, so that it opens in the one the site is in.
3. It gets a plain picture in its color by itself. For its own picture, add one with the post's `id` to `SETS.posts` in `hero.js`.
4. Run `node tests/content.js`, which checks the entry and lists what to look at before the post is public.

`AGENTS.md` describes each field, how profiles are written, and the style of the text.

The blog's sign-in and editor are mock-ups: nothing typed there is saved.

## Look at it locally
```bash
python3 -m http.server 8123
# then open http://127.0.0.1:8123/
```

## Checks
`node tests/content.js` checks the posts and profiles and needs nothing installed. For the browser tests, with the server above running:
```bash
npm install --no-save playwright && npx playwright install
npx playwright test -c tests
```
Set `BROWSERS=chrome,edge` to run only some browsers, or `SITE=https://savoie-research-group.github.io` to check the live site.

## The previous site
It is in this repository's history, up to commit `f1c164e`.
