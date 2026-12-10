# nissan-dutta.github.io

The personal site of Nissan Dutta: research on statistical evaluation of LLMs, inference systems and physical AI. It is a static [Astro](https://astro.build) site, deployed to GitHub Pages by GitHub Actions.

## Pages

| Path | What it is |
| --- | --- |
| `/` | Living Places hero, "Now", selected work, the EvalCI significance simulator, latest writing |
| `/work/` | All projects, filterable by area (`/work/?area=eval`, `infra`, `sciml`) |
| `/work/<slug>/` | Project pages; four are full case studies with figures |
| `/writing/` and `/writing/<slug>/` | Research notes |
| `/about/` | Bio, experience, education, honors, skills and CV links |

## Editing content

Everything below is plain text. Push to `main` and the site rebuilds itself.

| To change | Edit |
| --- | --- |
| Email, social links, CV links, navigation, the "Now" list | `src/config.ts` |
| Experience, education, honors, skills on `/about/` | `src/data/cv.ts` |
| A project | `src/content/projects/<slug>.md` (or `.mdx` to embed a figure component) |
| A post | `src/content/writing/<slug>.md` |
| Places in the hero | `src/data/places.ts` |

**Projects.** The front matter is checked against the schema in `src/content.config.ts`. The fields that matter most:

- `category`: one of `eval`, `infra` or `sciml`.
- `order`: the position in lists.
- `featured: true`: shows the project on the home page.
- `caseStudy: true`: labels its page as a case study.
- `result`: a one-line outcome, shown on the home page.
- `links`: each has a `label`, an `href` and a `kind` of `code`, `doc` or `profile`. Use `profile` for a link that isn't the project's own repository, such as a GitHub profile or this site's repository; the page then says a direct link is coming.

**Posts.** Each post needs a `title`, `description` and `date`, plus optional `tags`. Use `related` to list project slugs, and set `draft: true` to keep a post out of the production build.

**CVs.** The CV links point at Google Drive file IDs, which stay the same when you edit the Google Doc or upload a new version of the PDF in Drive (File information → Manage versions). An updated CV therefore needs no commit. Each file must be shared as "Anyone with the link can view".

**Places.** Add an entry with coordinates and an IANA time zone, for example `Europe/Vienna`. Set `skyline: 'generic'` unless a drawing exists in `src/components/skylines/`. To add a drawing, write it as a function in its own file in that folder. Then add its name to `SkylineId` in `src/data/places.ts` and register it in `index.ts`. `note` is optional and appears on the postcard.

## How the hero works

- **Weather.** One request to [Open-Meteo](https://open-meteo.com/) covers every place. It needs no key, and the result is cached in `localStorage` for 15 minutes.
- **If the request fails.** Each place still shows its correct local time and sun position, with the label "Weather unavailable".
- **Privacy.** The visitor's own location is never requested.
- **Attribution.** The Open-Meteo credit and its CC BY 4.0 licence are in the footer.
- **Sky.** Sky colour, sun, moon phase and stars come from each city's real solar position, so Salzburg at 18:00 in December is dark even when it is noon for the visitor.
- **Weather effects.** Clouds, rain, snow, fog and lightning are drawn on canvas from the WMO weather code. Cloud cover sets how many clouds appear, and wind sets their speed and the slant of the rain.
- **Skylines.** The first city's skyline is in the HTML. The others load from `/skylines.json` once the page is idle.
- **Motion and controls.**
  - Rotation pauses on hover or keyboard focus, when the hero is off-screen and when the tab is hidden.
  - There is a pause button.
  - With "reduce motion" turned on, nothing rotates or animates.

## Development

```sh
npm install
npm run dev      # http://localhost:4321
npm test         # unit tests: weather codes and caching, sun and moon maths, formatting, simulator statistics
npm run check    # type-check .astro and .ts files
npm run build    # static site in dist/
npm run preview  # serve dist/ locally
```

Astro needs Node 22.23.4 or newer.

## Deployment

`.github/workflows/deploy.yml` runs on every push to `main`. It installs dependencies, runs the tests and the type check, builds the site, and deploys `dist/` with the official Pages actions. Pull requests get the same checks and build, without the deploy.

One-time setup:

1. The repository must be named `Nissan-Dutta.github.io`, so GitHub serves it at the root of https://nissan-dutta.github.io/. Under any other name it is served under a sub-path, where the site's styles, scripts and links (which all start at `/`) don't load.
2. In **Settings → Pages**, set **Source** to **GitHub Actions** and leave **Custom domain** empty.

To use a custom domain later, buy it and point its DNS at GitHub Pages first. Then set it in **Settings → Pages → Custom domain**, tick **Enforce HTTPS**, and change `site` in `astro.config.mjs`, `url` in `src/config.ts` and the sitemap line in `public/robots.txt` to the new address. Setting a domain you don't own makes the site unreachable.

## Security and accessibility

- **Content Security Policy.** Astro's built-in CSP adds a hash for every script and style. Only the site itself and `api.open-meteo.com` can be contacted. There are no inline `style` attributes, because the policy would block them.
- **No secrets.** The site uses no API keys, cookies or analytics.
- **Interactive parts.** The project filters, the simulator and the hero controls all work from the keyboard. Changes are announced to screen readers through live regions, and the light and dark themes meet WCAG AA contrast.
