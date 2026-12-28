# Savoie Research Group website

The group's site at <https://savoie-research-group.github.io>. Plain HTML, CSS and JavaScript with nothing to build. A push to `main` deploys it through `.github/workflows/static.yml`.

## Where things are
- `content.js`: people, alumni, publications, code and research text. Most updates only need this file.
- `img/`: portraits, named as in `content.js` (for example `img/bryan-piguave.jpg`).
- `posts/`: the blog posts, one folder each, as their authors made them.
- `pages.js`: the layout of each page, and the text on the home page.
- `hero.js`, `model.js`, `scenes.js`: the research pictures.
- `wall.js`, `flip.js`: the wall of discs that draws them.
- `core.js`: page switching, day and night, and the mock-up of the blog editor.
- `game.js`: the hidden game.
- `*.css`: styles. `layout.css` loads last and has the page layout.
- `people.html`, `publications.html`, `research.html`, `data+code.html`, `contact.html`: send old links to the matching page of this site.
- `assets/`: pictures from the previous site. This site does not use them.

## Adding a blog post
1. Put the post in `posts/<name>/` with an `index.html`. Everything it needs should be in that folder. To start from the group's template, copy `posts/template/`, which has Drew's Digital Chromatography design and follows the site's day and night setting. A page with its own design works too: the blog shows every post exactly as its author made it.
2. Add it to the top of `D.posts` in `content.js`. If the page has its own day and night button, `m` names the storage key it uses, so that it opens in the one the site is in.
3. Give it a picture in the same place in `SETS.posts` in `hero.js`. The pictures there follow the order of the posts.

The blog's sign-in and editor are mock-ups: nothing typed there is saved.

## Look at it locally
```bash
python3 -m http.server 8123
# then open http://127.0.0.1:8123/
```

## Checks
With the server above running:
```bash
npm install --no-save playwright && npx playwright install
npx playwright test -c tests
```
Set `BROWSERS=chrome,edge` to run only some browsers, or `SITE=https://savoie-research-group.github.io` to check the live site.

## The previous site
It is in this repository's history, up to commit `f1c164e`.
