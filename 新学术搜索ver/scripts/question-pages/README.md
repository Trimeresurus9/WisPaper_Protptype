# Academic resource pages

Run `npm run build`, then `npm run test:feature-pages` and `node --test tests/question-objects.test.mjs` (Node 22.18+). The build does not fetch content. The plain directories, article HTML and section sitemaps are under `build/feature-pages/wispaper/{zh,en}`. For local testing use `npx vite preview` from the application root so queries and uncached articles use the generated server renderer too.

The public routes use the site language first. Blog and community posts additionally carry the **content** language (e.g. `/en/user-blog/aigc-watermarking-role-future-gen-ai-era-20260225/zho` is the Chinese article in English navigation). Keep that suffix when linking to a post. Community bylines describe the cited paper's first author; a Scholar link requires a verified profile ID.

## Refresh Research and FAQ

The committed snapshot has 131 research questions and 60 FAQs per language, not a full site index. To refresh it, supply read-only HTTPS directory URLs ending in a slash in the **server environment** (no query, credentials or signed URLs). Each base corresponds to these relative object names:

| Variable | English | Chinese |
| --- | --- | --- |
| `RESOURCE_RESEARCH_BASE` | `<slug>.json` | `zh/<slug>.json` |
| `RESOURCE_RESEARCH_ALT_BASE` (optional) | `<slug>.json` | `<slug>.zh.json` |
| `RESOURCE_FAQ_BASE` | `<slug>/article.json` | `<slug>/article.zh.json` |

```sh
node scripts/question-pages/oss/refresh.mts --section faq --slug how-to-access-academic-articles-to-ensure-clarity
node scripts/question-pages/oss/refresh.mts
```

A full refresh checks the first two public directory pages in each language and the curated slugs. The alternate source must be a compatible question, not a review. The editorial corrections in `oss/diffusion.json` and `directory/{zh,en}-faq.json` take precedence. Review any mismatch before replacing a correction. The script replaces the normalized snapshot only after all requested editions validate. Run the build and tests again and review the snapshot diff before publication.

For an offline refresh pass `--from-dir <directory>`. Keep inputs outside the repository: put source objects under `research/`, `alternate/` and `faq/` using the relative names above, and directory pages under `index/<locale>-<section>-<page>.html`. No raw inputs or server settings are needed to build.

## Runtime boundaries

The Vite build also produces the ignored `.resource-server/render.mjs` for `api/resources.js`. Plain lists, Insights articles and sitemaps have static rewrites. The function serves filtered lists, Research, FAQ and community articles from the same renderer and edition as the static HTML. Beyond the snapshot, reads use the configured sources and then a validated public article when available. Without source configuration only the public fallback is available for uncached questions. Live search and distant pages depend on the public index; an unavailable index can yield title matches or a retry action, never a fabricated full result list.
