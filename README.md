# Theo Rohmann — personal website

A static website built with plain HTML, CSS and JavaScript. There is no build step and nothing to install.

## Pages

| File | What it is |
|---|---|
| `index.html` | Home: hero, at-a-glance tiles, current research, lab work, talks preview, education, skills, contact |
| `talks.html` | All three talks with summaries, slide PDFs, a rotating trefoil knot and an interactive BB84 demo |
| `cv.html` | Web CV. The **Save as PDF** button prints a clean A4 CV with email only, no phone or address |

## Files

```
assets/css/style.css   design system (light + dark mode, all layout)
assets/js/main.js      nav, scroll reveal, knot animation, Caesar heading, BB84 simulation
assets/img/            portrait, lab photo, favicon
assets/slides/         slide PDFs linked from the Talks page
```

## View it locally

Double-click `index.html`. It opens in any browser and needs no server.

## Publish it (free)

- **GitHub Pages:** create a repository (for example `theo-rohmann.github.io`), upload the *contents* of this folder, then turn on Pages under Settings → Pages.
- **Netlify Drop:** go to app.netlify.com/drop and drag this folder onto the page.

## Updating content

- Text lives directly in the HTML files. Search for the sentence you want to change.
- New talk: copy one `<section class="talk">` block in `talks.html`, put the PDF in `assets/slides/` and update the links. Add a matching card to the Talks section of `index.html`.
- Your email is put together by JavaScript from `data-user` / `data-domain`, so simple spam bots can't read it. Change both attributes to update it.

## Notes

- To keep the site private-friendly, it shows only your email. Phone number and street address are left out on purpose.
- No external fonts, trackers or CDNs are used (GDPR-friendly). The font is the system font: SF Pro on Apple devices, Segoe UI on Windows.
