# SIGNAL 24 — Film & Content Studio (concept site)

A bilingual (English / Arabic) one-page site for **SIGNAL 24**, a fictional film and
content studio: commercials, music videos, brand films, post and colour.

> SIGNAL 24 is not a real studio. Clients, films, awards, people, budgets and contact
> details on the site are illustrative only, and no video is hosted.

## Live

- Site: https://signal24-studio.vercel.app

## What is in it

- **Full-bleed hero** with a masked three-line headline, a slow-push background still,
  animated counters and a scrolling cue.
- **Showreel** — a lime progress-bar reel of stills (concept reel: stills only, no video).
- **Work grid** — six projects with category filters; the lead project runs full width.
  Every card opens a project panel with client, year, format, role and the brief.
- **Services** — direction, edit, motion/VFX, colour and sound as hover-fill rows.
- **Film strip**, **client marquee**, **studio block** (stage, suites, camera kit) and a
  four-person **team**.
- **Brief form** — project type, budget band, delivery target, validation and a reference
  number on submit. It validates and confirms locally; nothing is transmitted.
- **Arabic / English toggle** with full RTL and El Messiri, **dark / light theme**
  (dark by default), both remembered between visits.

## Tech

React 18 + Vite + TypeScript, hand-written CSS (no UI framework), Anton + Inter +
JetBrains Mono with El Messiri for Arabic, IntersectionObserver reveals, CSS keyframe
motion, `prefers-reduced-motion` respected.

All photography is AI-generated for this concept.

## Screenshots

| Desktop | |
| --- | --- |
| ![Hero](readme-assets/01-desktop-hero.jpg) | ![Work](readme-assets/02-desktop-work.jpg) |
| ![Services](readme-assets/03-desktop-services.jpg) | ![Studio](readme-assets/04-desktop-studio.jpg) |
| ![Team](readme-assets/05-desktop-team.jpg) | ![Arabic](readme-assets/06-desktop-arabic.jpg) |

| Mobile | |
| --- | --- |
| ![Mobile hero](readme-assets/07-mobile-hero.jpg) | ![Mobile work](readme-assets/08-mobile-work.jpg) |

## Run locally

```bash
npm install
npm run dev
npm run build
```

## Structure

```
src/App.tsx      page sections, work grid, project and reel panels, form
src/content.ts   all EN/AR copy, projects, services, team
src/styles.css   design system, motion, RTL and theme
public/img       AI-generated stills and portraits
```
