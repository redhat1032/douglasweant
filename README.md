# DouglasWeant.com

Source for [Douglas Weant's personal website](https://douglasweant.com), an independent research and professional portfolio.

The site presents my interests in human-centered cybersecurity, applied AI, experimental engineering, and ongoing graduate study. Research concepts and academic work are distinguished from completed implementations.

## Repository layout

- `index.html` — home page
- `assets/` — styles, scripts, fonts, and media
- `blog/` — writing
- `wgu-showcase/` — academic showcase
- `_headers`, `_redirects` — existing hosting configuration
- `robots.txt`, `sitemap.xml`, `llms.txt` — indexing and discovery metadata

## Local preview

The website is static; no package installation or build is required for a basic preview. From the repository root:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. A local preview does not reproduce hosting-specific headers or redirects.

## Maintenance

Review links, navigation, responsive layouts, accessibility, and factual claims before publishing changes. Keep private research, unpublished academic work, credentials, and personal data out of the public repository. Do not change deployment configuration without reviewing the live site's hosting setup.

## Status

Maintained personal website. The repository documents the website, not a claim that every project described on it is production-ready.

[Personal website](https://douglasweant.com) · [GitHub profile](https://github.com/redhat1032)
