# Sam Jenson: portfolio

My portfolio site. It's one static page (`index.html` plus `sam.jpg`) with no build step, so any static host can serve this folder as is.

## Preview

Open `index.html` in a browser.

## Check

```sh
npm install
npm run check
```

`check.cjs` renders the page at desktop and phone widths with Playwright. It checks for script errors and sideways overflow, and tests the skill filter, the project icon links, the Start here links and the project icons that drop in on scroll. Screenshots go to the system temp folder. It exits with an error if any check fails.

## Editing

- Projects live in the `const P = [...]` list in `index.html`. Featured projects have `feat:1` and a short `hook`, and their order sets the Start here list.
- Experience, skills and contact are plain HTML in the same file.
- `og.png` is the link-preview image. `npm run og` redraws it from the page's own name and project icons.
- Every fact should be backed by git history, project notes or my resume.

## Hosting

Live at https://www.samjenson.dev (Vercel; every push to main deploys).
