# Przed i po: Pages-only review

The four tasks at `/chmurnik/proby/` are separate from the learner app.
Their purpose is to let the owner try the same decisions, not to infer the
effectiveness of a skill or rank a model. The real 1.6 components are
mounted in **Przed** without the full application shell. They retain their
own controls and limitations. The source of truth is the 1.6 work at
`68034c4`, including its felt studies, credited photographs, type and colour
palette, with the mobile density reference in `design/approved/`.

## What to compare

- **Album** (Anthropic frontend-design): keep the visual evidence in view
  alongside the explanation. Try switching both cues in the Atlas.
- **Kroki** (Impeccable distill): reveal the next decision after the first.
  Try changing the selected code before committing a METAR correction.
- **Pracownia** (interaction-design): manipulate the material directly.
  Move the cliff, replace a code in the report, or drag the boundary
  between two photos. Buttons and keyboard controls offer alternatives.

The information dialog links to the exact three instruction revisions.
These are design directions, not installed runtime dependencies. The views
keep independent state while switching. A wide viewport starts split with
the reference. Use the same width for a full-screen comparison. A narrow
viewport uses the same toolbar with one view at a time. No timed scoring,
remote voting or analytics. A preference per task, including no difference,
is optional and stored only in this tab; copying the summary is explicit.

## Checks before publication

- After rebuilding the required archive fixtures, the existing test run
  passed 1,154 tests with one skip. Nine lesson audits passed. The separate
  five comparison tests cover deep links, storage, and the original cases.
- Checked application routes, lesson interactions and all 16 trial panels
  in browser testing. Chromium layouts included widths from 320 to 1440,
  landscape, and both sides of the 930 px split. WebKit included 320, 390,
  430, 930, 1280 and 1440. Checked for broken images and horizontal overflow.
  These were browser viewports, not physical phones or a WCAG audit.
- Compared the incus illustration and photograph, moved the mark with keys
  and touch, revealed the outline, zoomed and returned. Both landmark
  positions and attribution come from the original study.
- With 850 hPa selected, the 300 m baseline leaves 1160 m. Moving the cliff
  to 1800 m puts the line 340 m below terrain. Checked equality, switching
  levels, resetting, and keeping this state separate in each pane.
- Correct and incorrect METAR edits, explanation, corrected report, end of
  series and next set were exercised. Keep tokens such as -RA together
  even at 320 px. A separate warm-cache test retained a partially completed
  report in the regular app across all four tasks and reloads.
- The result is a labelled existing ambiguous QA example, not inference.
  Checked identical source crops in all four panes per browser, both
  candidates, additional examples, illustration, detail, and manual choice.
  The original WebKit select in Przed remains small; the alternatives use
  a larger target. No camera, microphone, user upload or journal write.
- The Pages app's 261 files matched before and after the separate build.
  The build rejects a non-Pages base, unexpected output, changed shared
  assets, on-device bridges, learner storage and service-worker registration.
  The preview has no separate offline guarantee. No Apple or production
  release is part of this comparison.

## Reproduce

After `npm ci` run `npm run build:pages`, `node --test pages-proby/*.test.mjs`,
then `node pages-proby/build.mjs`. Preview the output with the Pages base
`/chmurnik/`. The standalone entry is `/chmurnik/proby/`; the four routes
are `atlas/`, `balon/`, `metar/`, and `kadr/`. The query parameters
`widok=przed|album|kroki|pracownia` and `obok=0|1` select the comparison.
Only the Pages workflow appends this output. No ordinary application build
includes it.
