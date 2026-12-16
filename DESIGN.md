# Nexco Dark

## Source audit

The source was [ant3869/nexco-portfolio at d2ade01](https://github.com/ant3869/nexco-portfolio/tree/d2ade01981d831aace43921bfd87dfa08e2a187d). All 22 files in public/images, the two site icons and the résumé were retained. The catalog contained 16 projects, including eight public repositories and three internal Walmart tools. Five social profiles, four YouTube videos and three artwork entries came from the footer and social page. The original site already used React, TypeScript, Tailwind and Vite. The contact handler uses Resend. The reference to Formspree in the previous README was stale. No Flask backend was present in the website.

The original full-screen introduction delayed the first project preview. The animated role, gradient shimmer and news ticker competed for attention. All three home cards took the visitor to the same page. On smaller screens the six category tabs could wrap into multiple rows. The Other tab was empty.

## Design decisions

The opening headline and particle study share the first viewport. Selected work starts immediately below. Open a card to see details or use the corner arrow to reach its source. The archive supports technology search and four subject filters. The engineering section follows one physical build through sensing, calibration and feedback. The studio section keeps the portrait, résumé and media close to the contact form.

| Element | Treatment |
| --- | --- |
| Surfaces | #07080B, #0D1017 and #131722 with 8% white hairlines |
| Focus | #00F0FF for controls and focus, electric blue point sprites, two gold markers |
| Type | Space Grotesk headings, Inter text, JetBrains Mono metadata, all served locally |
| Motion | Spring translation on buttons, pointer position on cards, observer-triggered reveals and three parametric fields |
| Interaction | Native dialog, Escape and focus return, visible keyboard focus, reduced motion, mail draft fallback |

## Copy changes

- Replaced the rotating job titles with “Software tools. AI systems.” and a short first-person description of the work.
- Condensed each project to a specific task. Moved implementation detail into the project view and removed unsupported comparative claims. Internal tools retain the Walmart designation.
- Replaced the long biography and inventory of skills with the studio introduction, résumé and [PKE firmware walkthrough](https://github.com/ant3869/PKE-EMF-Meter-Teensy-4.0/blob/main/pke_meter.ino). The firmware identifies the LIS3MDL sensor and a 13,000 ms calibration interval.
- Replaced the global news ticker and social embeds with direct profiles, artwork and video links. Hard-coded popularity counts and response-time promises were dropped.
- The Technician Metrics Dashboard and Tailwind UI Showcase share the same Netlify demo URL in the source catalog. Both original links are retained. Verify the intended destination before changing either.

## Visual review and validation

The four design concepts established the layout. The delivered page uses original project assets, including the Mission Control emblem, the LLM artwork, the PKE prototype photo and Anthony’s own portrait. All visible controls and text are HTML. The field renders live, so shapes and particle positions vary with time and pointer movement.

| Review point | Result |
| --- | --- |
| Hero at 1586 × 992 | Compared the rendered browser capture and opening concept. Kept the headline, introduction, CTA order and navigation labels. Increased type and button sizes on wide screens. |
| Artwork | Reduced overlap between points, adjusted additive blending and removed dark fringes. Verified the 2D fallback with WebGL disabled. |
| Work | Used the requested asymmetric 7/5 and 5/7 grid. The source images replace invented dashboard examples and the archive count comes from the catalog. |
| Navigation | Shortened the contact control at 320 px and restored focus after closing the project dialog. |
| Engineering | Reframed the original portrait-format prototype photo to show the LCD, then changed the crop and caption with each stage. |
| Contact | Kept visible labels and added an editable mail fallback. Confirmed errors keep the draft and a successful response clears it. |

The built-in browser timed out on localhost. Playwright Chromium loaded the production files through local request interception and the separate HTML preview directly from disk. Checked widths of 320, 360, 390, 430, 640, 767, 768, 820, 1024, 1280, 1440, 1586 and 2560 CSS pixels. Exercised motion controls, mobile menu, archive filters, empty results, detail views, Escape, focus return, stage selection, media disclosure, legacy URLs and the contact flow. GitHub activity and mail responses were simulated during interaction tests. No deployment, live inbox delivery or external demo uptime check was performed.
