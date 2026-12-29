# Guide for AI agents

You are updating the public website of the Savoie Research Group for one of its members. Most requests are one of two jobs: add a blog post, or edit a profile. This guide keeps the result in the site's style whoever asks and whichever agent does the work. `README.md` says where every file is and how to run the site, so read it first.

## Rules for every change
- Start from the latest `main`.
- Change only what the member asked for. Leave other people's posts, profiles and previews as they are, and leave the design alone unless the design is the request.
- Take every fact, number, name and date from the member or from the post itself. Ask when something is missing. Do not guess.
- The repository is public, and so is its history. A push to `main` puts the change on the live site within minutes, and deleting something later does not remove it from the history.
- Before a push to `main`, show the member the page on their own computer and get their clear yes. If they cannot push, give them the change as a branch or a pull request.

## Add a blog post
1. **Choose a name** for the folder: a few lowercase words joined by hyphens, such as `cyclic-peptides`. It becomes the post's address.
2. **Make the page** at `posts/<name>/index.html`.
   - By default, copy `posts/template/` and replace its text. This is the group's shared design.
   - If the member already has a finished page with its own design, use that page as it is. Do not restyle it unless they ask.
3. **List it** at the top of `D.posts` in `content.js`, and keep the order of the others. The first two posts also appear under "Latest" on the home page.

   ```js
   {id:'my-post',c:'blue',t:'Title of the post',by:'First Last and First Last',date:'2026-12-28',
     l:"One line that says what was done.",
     d:"The preview, in three or four sentences."},
   ```

   | Field | What goes in it |
   | --- | --- |
   | `id` | The folder's name |
   | `c` | `blue`, `green`, `orange` or `purple`. Pick one that the next post in the list does not use |
   | `t` | The title, as on the page |
   | `by` | The authors, with names spelled as on the People page |
   | `date` | The day the post is added to the site, as year-month-day. The site writes it out and lists the newest first |
   | `l`, `d` | The summary line and the preview, described below. Plain text, no HTML |
   | `m` | Only for a page that has its own day and night button: the `localStorage` key it uses, if it stores `dark` or `light` there. A page made from the template does not need it |

4. **Picture.** The Blog page draws a plain picture in the post's color by itself, so a post needs nothing here. To give it its own, add an entry with the post's `id` to `SETS.posts` in `hero.js`, and follow the ones already there. Set `w` and `h` to the width and height of the drawing itself, because the page widens it to fill its place. Offer this to the member as an extra.
5. **Check it**, as described at the end.

### Pages made from the template
- Keep `post.css` and `post.js` unchanged, and use the parts that `index.html` already shows: `hero`, `sec-head`, `prose`, `tiles`, `card`, `table-wrap`, `figure`, `methods`, `refs`. Delete the parts you do not need, and all of the sample text.
- Take colors from the variables at the top of `post.css`, such as `var(--ink)`, `var(--primary)`, `var(--target)` and `var(--error)`. They change with day and night. A fixed color does not.
- Put wide tables inside `table-wrap`, so that they scroll on a phone and the page does not.
- Give each figure a caption and an `alt` text that says what it shows. Check that figures can be read on both the dark and the light background.
- Keep every image, script and data file inside the post's folder and link to it with a relative path. The page should not depend on other sites.

### Pages with their own design
They must open from `posts/<name>/index.html`, fit a phone 390 pixels wide without scrolling sideways, and carry their files with them.

## Edit a profile
Profiles are in `D.people` in `content.js`, and portraits are in `img/`. Edit only the profile of the member who is asking.

```js
{
 "n": "First Last",
 "e": "name@nd.edu",
 "r": "Graduate Student",
 "b": "First is working on the topic, in one sentence. First joined the group in 2026.",
 "s": "first-last"
}
```

- `r` is `Postdoctoral Researcher`, `Graduate Student` or `Undergraduate Student`.
- `b` is one or two short sentences on the research, in the third person, and then "joined the group in" with the year. The picture on the People page reads the year from those words, so keep them exactly.
- Use the first name the member goes by, and repeat it instead of a pronoun unless they say which one to use.
- `s` is the name of the portrait, `img/first-last.jpg`: a square JPEG of 320 by 320 pixels with the face in the middle, since it is shown as a circle. Save it without camera data, which can hold the place where it was taken.
- People are listed by role, then by the year they joined.
- Leave out phone numbers, home addresses and anything else that is private.
- When someone leaves, move them to `D.alumni` with their role, their years and, if they want, where they went.

## How the text should sound
Short, dispassionate and professional.
- Say what was done and what was found, with names and numbers. Let the numbers carry the weight.
- Say what is limited, uncertain or preliminary in the same breath as the result.
- Use plain statements. Leave out hype ("groundbreaking", "exciting"), rhetorical questions, metaphors, exclamation marks and long dashes.
- Spell out an abbreviation unless every chemist knows it.

The summary line is one sentence or phrase of at most 20 words. The preview has 40 to 70 words: the problem or what was tested, how, the main result with its number, and its limit. Every number in it must also be in the post. For example:

> The two quantum chemistry packages were tested on 22 transition state guesses from seven reactions of a 12-atom molecule. With tuned settings, ORCA reached a valid transition state from all 22 guesses and NWChem from 21. The results are preliminary and have not yet been audited.

A post is its author's work. Offer changes to the text of a post, and make them only if the author agrees.

## If the request is about the design
- Neutral gray backgrounds with blue, green, orange, purple and gray as the only accents. Use the variables in `flip.css` and `core.css`, which hold a value for day and one for night.
- Text is set in Archivo. Page titles and pictures are drawn in the discs of the wall, by `wall.js` and `hero.js`.
- Motion is slow and quiet, and it stops for visitors who ask their computer for reduced motion.
- Everything has to work in day and night, on a phone and on a desktop, and with the keyboard. Anything a finger presses is at least 44 pixels high.

## Before anything becomes public
Run the check. It needs only Node.

```bash
node tests/content.js            # posts that differ from main
node tests/content.js my-post    # or a post by name
```

Fix everything under "To fix". Then go through "To look at" with the member, because each of these has caused trouble or could:
- **Hidden text.** Comments in the HTML and draft paragraphs that are switched off can be read by anyone who views the page's source. Remove them.
- **Private links.** Many of the group's repositories are private, and links to them fail for visitors. Ask whether the repository will be opened, and otherwise take the link out.
- **Unpublished work.** Ask whether the results may be public now, and whether a planned paper, a collaborator or a sponsor changes that. All authors should have agreed to the post.
- **Private details.** Look for passwords, keys, paths from someone's computer, internal notes, and data about people.

Then open the site as `README.md` describes. Look at the People page, or pick the post in the list on the Blog page and open it, in day and night, at a desktop width and at 390 pixels. If you can install Playwright, run the browser tests as well.

When you report back, tell the member what changed, what you checked, and what you could not check.
