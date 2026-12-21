# kosta.lol

Personal homepage at https://kosta.lol. Plain HTML, CSS and JavaScript,
hosted on GitHub Pages. No build step, package dependencies or CI.

## Local preview

From the repository root, use any static HTTP server. For example, with
Python installed:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/. Use an HTTP server rather than opening the files
directly, since the 404 page uses root-relative links and the tests load
same-origin pages and scripts.

## Local checks

Open http://127.0.0.1:8000/tests/smoke.html. It runs browser regression tests
for narrow and short windows, pages that must fit without scrolling, doubled
text size, headings, link names, touch targets, the project blades and the
404 page.

No test code is loaded by the homepage.

Also check the homepage and `/404.html` manually:

- Tab through the links and confirm that every focused link has an outline.
- Test at 200% browser zoom and with a screen reader.
- Enable Reduced Motion in the operating system. The previews should stay still.
- Check a touch-only device and a tablet with a mouse attached.

## Files and hosting

- `index.html`: introduction, social links, Fediring navigation and projects.
- `blades.js`: opens and closes the project blades.
- `assets/portrait.webp`: grayscale portrait. `styles.css` tints it blue.
- `styles.css`: shared homepage and error-page styles.
- `fonts/`: Bricolage Grotesque for headings and Figtree for text, the same
  files as in the Overload website, with their licenses.
- `404.html`: GitHub Pages error page. Its stylesheet and home link point
  to the domain root, including when a missing URL is nested.
- `CNAME`: GitHub Pages custom domain, `kosta.lol`.
- `.domains`: domain list containing `kosta.lol` and `www.kosta.lol`.
- `.well-known/webfinger/index.json`: existing WebFinger configuration.
  Keep its deployment and account mapping unchanged unless intentionally
  changing the Fediverse identity setup.
- `assets/pic.jpg`: favicon.

The public pages expect to be served at the domain root. This repository
does not configure DNS or the GitHub Pages publishing source. Changing local
files does not deploy them; publishing uses the hosting configuration.

## Projects

Each project is one `<li>` in the `.blades` list in `index.html`. Closed
blades are tinted in the page blue. Hover, keyboard focus or a tap widens one,
restores its colors and loads its animated preview. On touch screens the
second tap follows the link.

To add a project:

- Put a still image (`name.webp`) and an animated WebP (`name-anim.webp`) in
  `assets/projects/`, both 720 by 450 pixels. The animation is optional:
  leave out `data-preview` if there is none.
- Copy an existing `<li>`. Use `<a class="blade">` for projects with a public
  page and `<button class="blade">` with `is-private` for private ones.
- Set `--shift` between -0.2 and 0.2 to choose which part of the image a
  closed blade shows.

With Reduced Motion enabled, blades open without transitions and show the
still image.

## License

The site's license is in `LICENSE.md`. The fonts are under the SIL Open Font
License, see `fonts/OFL-Bricolage.txt` and `fonts/OFL-Figtree.txt`.
