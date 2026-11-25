# Syad | Personal portfolio

A custom, cinematic portfolio for Muhammad Irsyad Andika. Next.js 16.4.4, React 19.3.1, TypeScript, custom CSS, and Supabase. Designed for GitHub + Vercel. No UI framework, animation library, paid API, or service-role key.

## Run locally

Requires Node.js 22.13+ (Node 24 LTS recommended).

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open http://localhost:3000. Home, About, Projects, project details, Contact, and all supplied live/social links work without Supabase. Before connecting a database, public pages use the three owner-supplied projects. The admin is disabled until Supabase is connected. This is a content preview, not a local admin bypass.

The shared public header uses the same centred, numbered navigation on Home, About, Projects, and Contact. Desktop links are 18 to 20px; all routes use the same mobile menu at 900px and below. Inner pages reserve 104px beneath the overlaid header, with theme-aware ink colours.

## Home introduction

The owner-supplied stylus, ink, and keycap animation plays on a fresh Home visit or refresh. The curtain starts lifting after 4.15 seconds and the intro is removed at 5.1 seconds. Escape enters Home immediately. The intro has no visible skip button, technology strip, or progress bar. Its title and eight keycaps scale together. Local brand vectors for HTML5, CSS, JavaScript, Python, Power BI, Figma, React, and GitHub replace the placeholder symbols. Desktop placement frames the title with three marks above, three below, and one at each side; narrow screens use two four-mark rows. Asset sources and the Devicon license are recorded in `public/logos/`. Internal navigation does not replay it; direct visits to other routes have no intro. Reduced-motion preferences skip the animation, and visitors without JavaScript can still access the page.

The implementation is isolated in `src/components/portfolio-intro.tsx` and its CSS Module. The two display fonts are hosted locally with their licenses. The existing route-loading fallback remains available while page data loads.

## Portrait hero

Home opens into a single-viewport portrait hero (`100dvh`) based on the owner's supplied reference. The plain SYAD wordmark, Syd-Max headline, profile copy, project link, and responsive navigation sit over the real owner-supplied photo in `src/assets/syad-portrait.jpg`. CSS positions the head near the middle, adjusts the colour treatment, and blends the photo edges into a blurred extension of the same image. Next.js serves optimised image sizes. The original photo has no EXIF metadata.

The water effect lights a separate transparent WebGL surface above the photograph. It does not read, transform, or distort the photo. Smoothed pointer motion creates spreading wave packets and overlapping wakes, with stronger reflected light, caustic highlights, and shadows. Strokes ease in and settle over 1.7 seconds. Rendering stops when idle or offscreen. Coarse pointers, reduced-motion preferences, and unsupported WebGL keep a static portrait. Eight decorative plus markers use responsive positions to frame the content.

## Working toolkit

The owner-supplied sticky scroll reference now powers “Things I actually work with.” below the Home hero. Four alternating, slightly rotated panels contain the 19 owner-supplied topics across Data, Programming, Computational, and Web & tools. The heading stays in place while the panels pass in front. A static print-workbench backdrop adds a ruler, drafting triangle, paperclip, halftone proof patch, and margin ticks around a clear central text area. Muted paper, walnut, terracotta, and sage replace the reference's white testimonial treatment. Fine paper fibres, folded corners, staples, subtle creases, and edge shadows give the panels a physical document finish. A short, eased full-width colour transition (56 to 84px) blends the portrait into the page in both themes. The section uses native CSS sticky positioning with no scroll listeners, autoplay, external fonts, or additional dependencies. Reduced motion and short viewports use a regular grid. Projects remain on `/projects`, linked from the hero.

## Pull-cord day and night modes

The hanging rope lamp switches the site between the original dark palette and a warm day palette. Pull the bulb down and release to toggle, or click it / use Enter or Space. Short pulls return without switching. The cord uses pointer capture, a damped spring, and a larger touch target; reduced-motion preferences disable the bounce. The preference is stored locally as `syad-theme` and applied before hydration. No account, network request, or new dependency is needed. A compact lamp remains available on other pages.

## Contact ticket footer

The footer adapts the supplied tear-off boarding pass into a personal Project pass: Idea → Build, Syad, Indonesia, and the owner's real email. Its directory layout places the ticket on the left, Explore and Connect columns on the right, then copyright, a halftone paper-plane ornament, and Back to top below. Day mode uses a stronger kraft colour, ink outline, and larger text for separation from the page. Dragging the right stub reveals progressive perforations; a short pull snaps back, while a full tear drops the stub and reveals an email link. The stage allows overflow so the falling stub is not sliced off by a rectangular container edge. Click, Enter, and Space also work, and Reset ticket restores it. The main email and Contact page link remain accessible throughout. Responsive sizing uses CSS grid rather than shrinking the whole ticket. Reduced motion skips the drop animation. No demo autoplay, sound, or extra libraries are included.

## Desktop smooth scrolling

Lenis 1.3.27 is installed as an exact package dependency and bundled by Next.js, so no CDN script or additional CSP permission is needed. At viewport widths of 1024px and above, the single controller uses `lerp: 0.1`, `smoothWheel: true`, `wheelMultiplier: 1`, `syncTouch: false`, and `autoRaf: true`. The response is tuned for a shorter momentum tail and natural wheel distance. Lenis owns the requestAnimationFrame loop; there is no second manual loop, duration setting, or custom easing. This follows the [official Lenis setup](https://github.com/darkroomengineering/lenis/tree/v1.3.27#setup).

Below 1024px or with reduced motion enabled, the instance is destroyed and scrolling stays native. Media-query changes and route changes clean up the previous instance and its RAF/listeners. Internal navigation stops existing inertia. Anchor links retain the existing 30px top offset; the intro overlay and admin story textarea use `data-lenis-prevent` to preserve their native scroll behaviour. Sticky toolkit positioning, the lamp, ticket, and portrait effects are unchanged. No GSAP/ScrollTrigger is used. The settings approximate the requested feel and do not claim to be extracted from the reference website.

## Connect the private dashboard

1. Create a free Supabase project in your own account.
2. Run `supabase/migrations/001_portfolio.sql` once in its SQL Editor. This creates the project table, owner allowlist, RLS policies, public image bucket, and three actual projects.
3. In Authentication → Users, create your owner account with an email and a strong password. Do not put that password in source code or environment variables. Disable public sign-ups in Supabase Authentication settings. The portfolio has no public registration flow.
4. Copy that account's UUID and run the following in the SQL Editor, replacing the placeholder:

```sql
insert into public.portfolio_admins (user_id)
values ('YOUR_AUTH_USER_UUID'::uuid);
```

5. Add the project URL and **publishable key** from Supabase's API settings to `.env.local`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

6. Restart the server, visit `/admin`, and sign in. Your password is verified by Supabase Auth. An authenticated user must also be on the owner allowlist; simply creating an account does not grant access.

Only the public URL and publishable key belong in `NEXT_PUBLIC_*` variables. Supabase publishable keys are intentionally public and rely on RLS. **Never use a service-role key, secret key, JWT secret, or password here.** No privileged database key is used by this app.

## Manage projects

The dashboard supports creating, editing, deleting, drafting, publishing, feature selection, category and technology editing, GitHub/live links, display order, and a thumbnail URL or upload. Thumbnails accept HTTPS URLs, or PNG/JPEG/WebP uploads up to 4 MB. The upload cap leaves room for multipart overhead within Vercel's function request limit.

Draft is the default for a new project. All published projects appear automatically on Projects, ordered by display order. The Featured flag remains available for dashboard organisation. Home shows the working toolkit instead of a project grid, followed directly by the footer. No redeploy or source edit is required for project changes.

The image bucket is public, so upload only imagery intended for public viewing. Draft **records** are private; draft image URLs are not confidential. Uploaded images are stored under the owner's UUID and removed on replacement/deletion where possible. External image URLs are displayed by the visitor's browser, never fetched by the application server. Storage cleanup is best effort; if a storage request fails, remove orphaned files in Supabase Storage.

Original project technology lists are deliberately empty because per-project stacks were not supplied. Add only confirmed technologies in the dashboard. No experience dates, testimonials, achievement counts, or skill ratings were invented.

Project covers are explicitly labeled artwork. The original three detail pages also include real public-page screenshots captured November 2, 2026, from the exact URLs the owner supplied. LITERA's screenshot shows only the public sign-in page; no private school data was accessed. To refresh these original reference captures, replace the corresponding files in `public/images`. New projects can use uploaded screenshots as their thumbnails.

## Contact details

The owner's supplied email, GitHub, and LinkedIn are set in `src/lib/profile.ts`. Optional environment overrides are listed in `.env.example`. The contact page uses an actual `mailto:` link and a copy-email action; there is no pretend contact form or email delivery service.

## Deploy with GitHub and Vercel

1. Push this folder to a GitHub repository you own. `.env.local` is ignored; do not commit secrets.
2. Import the repository into Vercel and use the detected Next.js preset.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL` in Vercel's environment settings. Set the site URL to your actual HTTPS production origin so metadata and sitemap URLs are correct. Redeploy after changing public environment values.
4. Set that production origin as the Supabase Auth Site URL. This app uses email/password sign-in and needs no OAuth provider or external redirect callback.
5. Deploy, then perform the live verification below before sharing the site.

GitHub push and Vercel deployment require your connected accounts. This workspace contains no configured GitHub remote or Vercel project; a local build is not a production deployment.

## Verify

```powershell
npm run typecheck
npm test
npm run build
npm start
```

Tests cover input validation, URL safety, image signatures, and the actual SQL migration/RLS policies running in embedded PostgreSQL (PGlite, a development-only dependency). The test harness models Supabase's provided auth/storage schemas. It verifies anonymous access, non-owner privilege denial, private drafts, owner publishing, and owner-only upload folders. It does not simulate the Supabase Auth service or hosted Storage service.

After connecting your actual Supabase project:

- Sign in as owner; create a draft and confirm it is absent from a signed-out browser.
- Upload an image, publish, and confirm the project appears publicly.
- Edit and unpublish; confirm the changes and subsequent public removal.
- Delete a disposable project; confirm removal and image cleanup.
- Sign out; confirm `/admin`, `/admin/projects/new`, and edit routes return to sign-in.
- Verify a signed-in account outside `portfolio_admins` cannot enter the studio.

## Security and accessibility

Every admin read and mutation verifies the Supabase user and owner allowlist on the server. RLS independently enforces access in PostgreSQL. Admin cookies are HTTP-only, secure in production, and SameSite Lax. Next.js Server Actions enforce same-origin requests. Supabase handles authentication rate limiting; configure its Auth protections for your deployment. Admin pages are marked noindex and no-store. Never treat the URL's obscurity as protection.

Inputs are length-bounded; links require HTTPS and no embedded credentials; uploads are size-limited and checked by MIME type plus file signature; SVG/HTML uploads are rejected. React escapes user content. Security headers disable framing and unnecessary browser permissions. CSP permits Next.js inline hydration scripts and inline CSS; development alone permits eval for React tooling. This is defense in depth, not a promise of complete security.

The site includes semantic navigation, a skip link, visible keyboard focus, responsive layouts, reduced-motion support, loading states, error boundaries, and a real 404 page. Fonts are hosted locally with their OFL license. No analytics or tracking scripts are included.

## Layout

- `src/app`: public routes, private dashboard, Server Actions, metadata routes.
- `src/components`: navigation, artwork, responsive project filtering, admin forms.
- `src/lib`: owner profile, typed data, validation, Supabase clients and access checks.
- `supabase/migrations`: schema, policies, and initial actual projects.
- `public/images`: real project screenshots; `public/fonts`: locally hosted font and license.
- `DESIGN.md`: art direction and design decisions.

Live Supabase sign-in, hosted uploads, and Vercel production deployment cannot be verified until the owner's services are configured.

The main browser tab is titled `Syd-Max`; other pages use `%s / Syd-Max`. Site copy, accessible labels, and metadata do not use em dashes.
