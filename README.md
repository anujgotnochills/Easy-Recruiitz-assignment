# Easy Recruitz

A recruitment homepage and supporting pages built with the Next.js App Router, strict TypeScript, Tailwind CSS, Framer Motion, Lenis and Lucide.

## Local setup

Use Node.js 22.13 or newer.

    npm install
    npm run dev

Open [localhost:3000](http://localhost:3000). Set `NEXT_PUBLIC_SITE_URL` in `.env.local` if you need to test metadata against a different canonical domain.

    npm run lint
    npm run build
    npm start

The fonts are loaded by `next/font` at build time and served from the application. Allow build-time access to Google Fonts. The Google Maps embed loads lazily in the browser.

## Recruitment workspace

Open [localhost:3000/admin](http://localhost:3000/admin) after starting the development server. Development defaults to a demo workspace with sample records and its own `.recruitment/demo.sqlite` database. Use only sample data in this mode. Jobs you create and publish appear on `/jobs`. The example vacancies in the demo dashboard stay private to the demo.

For team access, copy `.env.example` to `.env.local` and set `RECRUITMENT_ADMIN_PASSWORD` to a randomly generated team password of at least 16 characters before running the app. Team data starts in a separate SQLite database. Set `RECRUITMENT_DB_PATH` to a file on a persistent volume for production and run the Node.js server behind HTTPS. Back up the database with a SQLite-aware backup. It contains job postings, enquiries, applications and uploaded CVs. The included storage works on a persistent Node.js host. A serverless deployment needs a durable store in place of the local SQLite file before enabling the workspace.

Publish a job to accept applications, use Draft to prepare it, or close it to stop receiving applications. Website enquiries go to the Enquiries inbox. Applications arrive in the Applied stage, and the team can update their stage from the Applicants view. The workspace uses one shared team sign-in.

## Audience entry gate

First-time homepage visitors choose Hiring or Job Seeker. The chosen view changes the hero, process steps, benefit order and section order without changing the URL. The navbar switcher updates the same preference. Browsers that allow local storage remember it under `er-audience`. Visitors can skip the gate to open the employer view.

Set `SHOW_ENTRY_GATE` to `false` in `data/site.ts` to disable the overlay. The navbar switcher still works. Edit the two views and their section order in `data/audience.ts`.

The full employer-first homepage, including its structured data, renders on the server. A small head script reads the stored preference before paint. Without JavaScript, the homepage and its links are available directly. Reduced-motion visitors get a short fade, and touch visitors get static illustrations on the choices.

The employer figures match the counters published on the [existing Easy Recruitz homepage](https://easyrecruiitz.com/). Add approved placement quotes to `audienceCopy.candidate.testimonials.items` in `data/audience.ts`. The testimonial section appears after the candidate process once there are quotes.

## Deploy to Vercel

1. Push the project to a Git repository and import it into Vercel. Keep the Next.js framework preset and the default build command.
2. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS canonical origin without a trailing slash. Add the domain in Vercel and complete its DNS verification.
3. Use a persistent Node.js host for the recruitment workspace, or connect durable storage before enabling it on Vercel. Review the launch items below and check the enquiry flow, map pin, robots.txt, sitemap.xml and generated share image on the production domain.
4. Keep sample job and draft policy routes on `noindex` until the client approves their live content. The sitemap includes the homepage, services and editorial articles.

## Edit the content

| Location | Content |
| --- | --- |
| `data/site.ts` | Brand, contact details, canonical URL, SEO copy, navigation and gate flag |
| `data/audience.ts` | Entry gate, employer and candidate copy, and their section order |
| `data/content.ts` | Homepage headings, calls to action, form labels and errors, benefits and process steps |
| `data/services.ts`, `data/industries.ts` | Service cards, detail copy, industries and cities |
| `data/estimator.ts` | Shortlist estimate ranges |
| `data/jobs.ts` | Role examples and filter labels |
| `data/insights.ts`, `data/legal.ts` | Editorial articles and draft policies |
| `data/faqs.ts` | Visible FAQ and its JSON-LD source |
| `lib/validation.ts` | Shared contact validation rules |

## Client review before launch

- Confirm the existing domain as canonical, the complete office address and the verified map coordinates.
- Calibrate the estimator's role ranges and industry offsets using actual completed searches.
- Confirm each vacancy is authorised before publishing it. Review indexing and add complete JobPosting markup before enabling search indexing for live job details.
- Review the three recruitment guides before publishing.
- Confirm the FAQ and sales language for pricing, target timelines and replacement eligibility, coverage and exclusions.
- Approve the privacy policy, terms, contact consent and retention rules.
- Approve the workspace’s CV storage and agree how the team will manage retention before enabling live enquiries and applications.

## Design system

| Token | Value |
| --- | --- |
| Canvas, surface, soft surface | `#F6F5F1`, `#FFFFFF`, `#EEEDE7` |
| Ink and muted text | `#0B1020`, `#5B6075` |
| Brand indigo and tint | `#4338CA`, `#6C63FF` |
| Primary action | `#C6F432` with dark ink |
| Radius | Pills at full radius, fields at 12 px, icon boxes at 12–16 px, cards at 24 px, panels at 32–40 px |
| Type | Sora display, Inter body, both served locally by Next |
| Visuals | Inline SVG brand mark and icons, solid-colour panels and an editorial service directory |

Lenis handles smooth scrolling. Framer Motion handles audience, estimator and role filter transitions, FAQ expansion and timeline progress. Scroll and interface motion respect reduced-motion preferences.

