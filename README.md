# ScalingSMB

Evan is a forward deployed engineer who builds AI agent infrastructure and automates workflows for growing businesses. Astro 6 builds the site for Cloudflare Pages.

## Homepage

- `src/content/story.ts` sets the order of the five scenes. `src/pages/index.astro` contains the copy and responsive layout, and `src/scripts/story-scroll.ts` handles scrolling. The header has a home link and a single **Talk to AI** button.
- `src/scripts/constellations.ts` and `src/scripts/particles.ts` create and animate 96,000 WebGL points. The portrait data, fallback images and [credits for the mesh and agent logos](public/particles/credits.txt) live in `public/particles/`. Reduced motion skips the animated transitions.
- `src/components/Agent.astro` asks one question at a time. Edit the three prompts and local workflow suggestions in `src/lib/inquiry.ts`. The orbiting platform logos are informational. The contact destinations are in `src/content/site.ts`.
- Existing articles remain available at `/blog/`. Links to `/#contact` and `/#book` open the conversation. The former service pages redirect to the homepage.

## Develop

Use Node.js 22.12 or newer.

```bash
npm ci
npm run dev
```

Astro serves the frontend with local suggestions and a prefilled email or WhatsApp handoff. To include the API, use Wrangler 4 on your PATH. The cloud environment supplies Wrangler separately.

```bash
npm run dev:pages
```

For a local test with persistent inquiry storage, use `npm run dev:pages -- --kv LEADS_KV`. Use synthetic details. Test data stays in local Wrangler state. Build the static site with `npm run build`, then run `npm run preview` to check it without Functions.

## Configure the intake assistant

`functions/api/inquiry.ts` handles same-origin JSON requests to `POST /api/inquiry`. To use secrets locally, put them in an ignored `.dev.vars` file. For production, use Cloudflare Pages secrets. Never prefix secrets with `PUBLIC_`.

| Binding | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Generates a suggested workflow with the Responses API after question two. If unavailable, the browser selects a local suggestion. |
| `COMPOSIO_API_KEY` and `COMPOSIO_GMAIL_ID` | Send completed inquiries to the address in `contact.email` via the existing Composio Gmail account. |
| `LEADS_KV` | Optional Cloudflare KV namespace binding for storing inquiries instead of email. Takes precedence over Gmail. |

Only the business description and goal go to the model, with response storage disabled. The contact field is collected afterward. Visitors can enter an email or a phone number. The server validates all three answers. If neither delivery method is configured or delivery fails, the visitor can send the prepared message directly by email or WhatsApp.

To use KV in production, add a `kv_namespaces` entry to `wrangler.jsonc` with the binding `LEADS_KV` and your namespace ID. Review entries under `inquiry:` in the bound namespace. They contain contact details, so restrict access and set an appropriate deletion schedule. KV storage alone does not send notifications. For a public deployment, apply a Cloudflare rate limit to `/api/inquiry` to control model spend and unwanted messages.

### Blog featured images

**Source files (add new photos here):**

```
src/Images/blog-featured-images/
  AI Employees.jpeg
  Business Growth.jpeg
  software-development.jpeg   # source filename: sofware-development.jpeg
```

**Published paths** (copy into `public/` so Astro can serve them):

| Source | Public URL | Used for category |
|--------|------------|-------------------|
| `AI Employees.jpeg` | `/images/blog/featured/ai-employees.jpeg` | AI Employees |
| `Business Growth.jpeg` | `/images/blog/featured/business-growth.jpeg` | Business Growth |
| `sofware-development.jpeg` | `/images/blog/featured/software-development.jpeg` | Web Application |

Other categories (Local SEO, Website) still use SVG placeholders in `public/images/blog/featured/` until you add photos.

**Wire-up** is in `src/lib/blog.ts` (`CATEGORY_FEATURED_IMAGES`). Override per post in frontmatter:

```yaml
featuredImage: /images/blog/featured/ai-employees.jpeg
featuredImageAlt: Optional custom alt text
```

After adding or replacing a source JPEG, copy it to `public/images/blog/featured/` with a URL-safe name, then update `blog.ts` or the post frontmatter.

## Legacy booking API

The new homepage uses the intake assistant. The existing endpoints are retained for compatibility.

Endpoints (see [docs/BOOKING_API.md](docs/BOOKING_API.md)):

- `GET /api/booking/config`
- `GET /api/booking/availability?date=YYYY-MM-DD`
- `GET /api/booking/availability/month?year=&month=`
- `POST /api/booking`

Bookings use in-memory storage and do not survive restarts. Calendar and email delivery use the optional Cloudflare bindings `COMPOSIO_API_KEY`, `COMPOSIO_GCAL_ID` and `COMPOSIO_GMAIL_ID`. Without those bindings, or if both delivery attempts fail, the API returns `needsEmailHandoff: true`. The visitor must send the prepared email to finish the request.

## Deploy to Cloudflare Pages

Use the Astro preset, Node.js 22.12 or newer, build command `npm run build` and output folder `dist`. Set `SITE` to the production URL for canonical links and social cards. It defaults to `https://scalingsmb.com`. Configure the assistant bindings for each target environment and deploy the repository with its `functions/` directory.

For a CLI deployment from an authenticated Wrangler installation, run the following commands.

```bash
npm run build
wrangler pages deploy dist --project-name=scaling-smb
```
