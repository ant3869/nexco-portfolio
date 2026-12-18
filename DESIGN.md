# Nexco Dark

## Source audit

The source was [ant3869/nexco-portfolio at d2ade01](https://github.com/ant3869/nexco-portfolio/tree/d2ade01981d831aace43921bfd87dfa08e2a187d). All 22 files in public/images, the two site icons and the résumé were retained. The catalog contained 16 projects, including eight public repositories and three internal Walmart tools. Five social profiles, four YouTube videos and three artwork entries came from the footer and social page. The original site already used React, TypeScript, Tailwind and Vite. The contact handler uses Resend. The reference to Formspree in the previous README was stale. No Flask backend was present in the website.

The original full-screen introduction delayed the first project preview. The animated role, gradient shimmer and news ticker competed for attention. All three home cards took the visitor to the same page. On smaller screens the six category tabs could wrap into multiple rows. The Other tab was empty.

## Current design

The header links directly to Anthony’s résumé PDF on all screen sizes. A single tech headline sits immediately below the navigation. Source, publication age and playback controls share one line where space permits. On phones the headline gets a line of its own. The ticker rotates through dated stories from the original sources. It has a manual mode and respects reduced motion.

The introduction identifies Anthony as a software engineer and prop builder. A frequency slider adjusts a two-dimensional signal simulation. One division represents one millisecond, with an amber marker at the center sample. The field is a visual demonstration and does not collect device data.

Selected work pairs a software thumbnail index with full previews. The dedicated [project index](https://nexcomedia.com/projects) has a searchable list and a sticky preview. On phones the preview opens directly below the selected row. The page transition keeps the header in place on browsers with cross-document view transitions and respects reduced motion.

The workbench pairs the proton pack, ghost trap and PKE meter with numbered points on original photographs. Each point activates its corresponding build note. The PKE walkthrough follows the [PKE firmware](https://github.com/ant3869/PKE-EMF-Meter-Teensy-4.0/blob/main/pke_meter.ino) through sensing, 13 seconds of calibration and output. Six social profiles, the portrait, résumé and contact form follow.

## Visual system

- Obsidian, graphite and a distinct dark teal engineering section. Cyan marks actions and active selections. Amber ties the byline to the waveform sample.
- Space Grotesk for body text and moderate-weight headings, with JetBrains Mono for measurements and metadata. Both are served locally.
- Square edges, solid surfaces, separators and original project media. No decorative cards, floating objects, glass, gradient type or glow effects.
- The contact form keeps visible labels, status feedback, clipboard support and an email fallback.

## Content notes

The studio introduction and contact invitation use first-person language. The project summaries describe specific tasks. Internal projects retain the Walmart designation and stay link-free. The Technician Metrics Dashboard and Tailwind UI Showcase shared one Netlify demo URL in the original catalog. Both links are retained.
