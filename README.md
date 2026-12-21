# kosta.lol

My homepage at https://kosta.lol. It is plain HTML, CSS and JavaScript on
GitHub Pages, without a build step, package dependencies or CI.

## Local preview

Start any static HTTP server in the repository root, for example with Python:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Then open http://127.0.0.1:8000/. Opening the files directly does not work:
the 404 page uses root-relative links, and the tests load pages and scripts
from the same origin.

## Local checks

Open http://127.0.0.1:8000/tests/smoke.html. The tests run in the browser and
check the layout at several window sizes and at doubled text size, headings,
link names, touch targets, fonts, the project blades and the 404 page. The
homepage itself loads no test code.

Check these by hand, on the homepage and `/404.html`:

- Tab through the links and make sure every focused link has an outline.
- Test at 200% browser zoom and with a screen reader.
- Enable Reduced Motion in the operating system. The previews should stay still.
- Check a touch-only device and a tablet with a mouse attached.

## Files and hosting

- `index.html`: introduction, social links, Fediring navigation and projects.
- `blades.js`: opens and closes the project blades.
- `assets/portrait.webp`: grayscale portrait. `styles.css` tints it blue.
- `styles.css`: styles for the homepage and the 404 page.
- `fonts/`: Bricolage Grotesque for headings and Figtree for text, the same
  files as in the Overload website, with their licenses.
- `404.html`: GitHub Pages error page. Its stylesheet, fonts and home link
  use root-relative paths, so they also work for nested missing URLs.
- `CNAME`: GitHub Pages custom domain, `kosta.lol`.
- `.domains`: domain list containing `kosta.lol` and `www.kosta.lol`.
- `.well-known/webfinger/index.json`: points `kosta.lol` to the Fediverse
  account `wakahuula@wetdry.world`. Only change it when that account changes.
- `.nojekyll`: turns off Jekyll on GitHub Pages, which would otherwise leave out
  `.well-known`.
- `assets/pic.jpg`: favicon.

The pages have to be served from the domain root. DNS and the GitHub Pages
publishing source are configured outside this repository.

## Projects

Each project is one `<li>` in the `.blades` list in `index.html`. Closed
blades are tinted in the page blue. Hovering, focusing or tapping a blade
widens it, brings back its colors and loads its animated preview. On touch
screens the second tap follows the link.

To add a project:

- Put a still image (`name.webp`) and an animated WebP (`name-anim.webp`) in
  `assets/projects/`, both 720 by 450 pixels. If you have no
  animation, leave out `data-preview`.
- Copy an existing `<li>`. Use `<a class="blade">` for projects with a public
  page and `<button class="blade">` with `is-private` for private ones.
- Set `--shift` between -0.2 and 0.2 to choose which part of the image a
  closed blade shows.

With Reduced Motion on, blades open without a transition and keep the still
image.

## License

The site's license is in `LICENSE.md`. The fonts are under the SIL Open Font
License, see `fonts/OFL-Bricolage.txt` and `fonts/OFL-Figtree.txt`.
