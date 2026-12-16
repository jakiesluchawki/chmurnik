# Chmurnik: the full Pages field edition

## 2026-12-16 · Production and preview boundaries

The same illustrated pairs and exercises ship in both languages on the
domain and Apple targets. Only the two Pages previews keep separate local
journals and offline downloads. Their launcher and both readers compile
out the production links and storage preference. Checked all 614 preview
destinations locally in Chromium. The production round trip, narrow phone,
tablet and hosted Mac checks are in [the release QA record](../design-qa.md).

## 2026-12-16 · Two languages, one review

- The [shared entry](https://jakiesluchawki.github.io/chmurnik/start/)
  offers a remembered language. The direct links retain their language.
  At 320 px the main navigation, dialog and deep links remained usable.
  When neither browser language is supported, the shared entry uses EN.
  The choice, direct routes, blocked storage and offline fallback have tests.
- Checked the visible chapter and reverse link for 83 weather workshops,
  67 laboratory links, 45 maps and 19 atlas links per language, including
  all 52 chapters. Checked the lesson → map → Windy explanation → lesson
  path, plus pilot cases and the icing workshop with a language switch.
- Compared both atlases, all 29 genus and species pairs and the explanation
  of species, varieties and origins. Tried mixed abbreviations, incompatible
  names, 58 illustrated details per language and a two-photo field trip.
  A flumen note preserves context offline. NSSL case and usage links were
  accessible via web lookup but returned HTTP 410 from one network.
  Retained the original credit and the WMO source.
- Checked 11 report choices in all 110 ordered changes per language.
  The visibility comparison separates a runway distance in metres,
  prevailing visibility in metres and vertical visibility in feet.
  The user can distinguish a missed case from one solved with help.
  The first try remains recorded separately.
- With both downloads saved and the local server stopped, all 614
  routes opened at desktop width. The same routes opened at 320 px
  online. No page-level horizontal overflow, broken headings or
  unintended cross-language links were observed in the final checks.
  Independent journals and progress can produce different suggestions.
  Each offline package contains 259 files and is about 45 MB.

The review is confined to the Pages previews. A physical-device audit,
native data migration and independent meteorological review remain open.

## 2026-12-14: chmurnik.cloud

The approved field edition now runs at the domain root. The Pages
sandbox remains separate. Checked 213 local routes at phone and desktop
widths, all 30 sky photos, a completed two-frame trip after reload,
and offline navigation from a lesson to its workshop and back. A local
1.6 upgrade preserved the journal photo, note and lesson chapter.
On the public domain, 261 release files, 29 older cached files and two
alternate entry points matched their expected SHA-256 contents.
Checked the update action and search for volutus in a live browser.

## Earlier Pages review

**Final result: passed** for the web preview and the checks below. This is
a working proposal for its owner to explore, not a usability study, native
release, or change to the production domain.

## Walkthrough

- [Start](https://jakiesluchawki.github.io/chmurnik/nowy/):
  try the cable car or the rainy city. Find the indicated detail in both
  drawings, mark a real photograph, then identify two other photographs.
  A correct guess without supporting evidence is not a complete answer.
- [Field notes](https://jakiesluchawki.github.io/chmurnik/nowy/#/notes):
  return to an unfinished observation, a saved term or an incorrect frame.
  [Review](https://jakiesluchawki.github.io/chmurnik/nowy/#/learn/powtorki)
  distinguishes missing evidence from a mistaken name. Retry does not
  revise the original score. The personal sky journal is a separate action.
- [Atlas](https://jakiesluchawki.github.io/chmurnik/nowy/#/atlas):
  try illustration, real photograph, both, and comparison. Follow a plate
  to its expedition. Use the index for a specific term such as volutus.
- [Course](https://jakiesluchawki.github.io/chmurnik/nowy/#/learn):
  open a chapter, return to its saved position, or try a photo test.
  From the expedition findings, go to the corresponding chapter and back.
- [METAR](https://jakiesluchawki.github.io/chmurnik/nowy/#/metar):
  inspect the pressure group, change views during a correction, start a
  shift and resume it. All data are teaching examples.
- [Workshop](https://jakiesluchawki.github.io/chmurnik/nowy/#/pracownia):
  predict, change the rainbow's height, leave and return via the progress
  link. Try the other workshops and the interactive
  [map](https://jakiesluchawki.github.io/chmurnik/nowy/#/layers).

## Visual comparison

The reference was the [earlier field test](https://jakiesluchawki.github.io/chmurnik/proby/teren/)
at commit `666e9db`, the released interactive Atlas and the owner's METAR
crop. Inspected full in-app browser captures of the old and new home at
1280 x 720 CSS pixels and focused pairs of METAR controls. These were live
browser comparisons, not exported snapshots. The older test route now
receives the same METAR repair. Use the parent commit to reproduce the bug.

- Keep the warm pink paper, olive ink, generous serif questions and tactile
  panoramas. The larger site still opens on an observation, with the
  drawing, next action and destination visible together at laptop width.
  Five new felt scenes: alpine pass, city in the rain, study desk, airfield,
  mountain weather station. Real photographs are not felt illustrations.
- Before: the first five groups shared y=247 and Q0988 fell to y=300.
  After: all six shared y=297. Sizing now follows the available *column*.
  Rechecked the same control in both editions. At 360, 375 and 390 px with
  default text, all six groups fit. At 320 px they split 3 + 3. Larger text
  reflows into even rows instead of shrinking indefinitely or clipping.
  Measured 98 widths from 320 to 1600 px at 100%, 125%, 150% and 200%
  text settings in the test build. No page overflow or orphaned group;
  buttons remain at least 44 px. No text-sizing fixtures ship.
- A second pass on the deployed preview found that the duty action
  extended 14 px under the bottom bar at 375 x 812. Trimmed the intro,
  kept the "training" label, and let both actions share the row. At that
  size the default action now ends 28 px above the bar. Across all six
  groups the smaller clearance is 24 px (21 px at 360 x 800). Shorter
  screens and larger text need vertical scrolling. The highlighted pieces
  of every explanation reconstruct its code, in order. Checked that
  “18 węzłów (KT)” no longer splits at the right edge on a laptop.
- At 375 x 812 a long credit originally pushed the action behind the bottom
  bar. Retained the author and licence, changed their layout and verified
  the action ended at y=720, with navigation starting at y=748. Adjusted
  the Atlas title and drawing shortcut at 320 px, the contrast of the
  altitude label in the storm workshop, and the focus outline in search.
- At laptop widths long destination labels broke mid-word. Adjusted their
  layout and reserved the checkmark for completed trips, separate from
  selection. Rechecked the trip strip at different text sizes.

## Interaction evidence and fixes

- Completed both new routes with keyboard and pointer, including a partial
  answer and two correct answers. Moved the photo marker, zoomed, compared
  and restored the learner's own point. Marking is visual practice, not a
  pixel score. Interrupted a retry, reloaded and resumed the right frame;
  resolving it removed the review prompt without changing the first 1/2.
  All five routes are covered by state and evidence tests.
- Opened all 16 plates and all 49 terms on a phone-sized viewport, including
  the photograph and paired views. Checked attribution and the comparison
  slider. Saved a plate and a term, reloaded, reopened both. Tested the
  cloud builder, a signed drawing, a drawing puzzle and a journal draft
  from the observer. Confirmed a synthetic journal entry survived reload.
- Followed 52 chapter links and checked reader headings, resume, placement,
  recommendations and the three sky exercises. Fixed a mismatch between
  the photo of the day and the opening quiz frame. Compared a selected
  point with the Atlas marker and restored the original one.
- Checked search by short code, Polish name and QNH. Short cloud codes
  now rank the matching plates first. Tested keyboard selection, Escape
  and focus return. The pressure result opens Q0988 directly (988 hPa).
- Opened all six sample groups and checked reload. Switched correction
  views after choosing EPKT, corrected 4500 to 6000 and confirmed the same
  progress in both. Left an active guided shift and resumed question two.
- Checked 8 layers x 3 modes x 2 maps, related tools and Windy links.
  Separated movement of clouds from wind components in the workshop.
  Tested the rainbow return action at the slider, all five station routes,
  the 14 weather workshops and the return to a lesson. The result screen
  for a camera photo is explicitly a demonstration; it performs no
  classification or camera access.
- After the explicit Atlas download reported 30 of 30, stopped the local
  server, reloaded the page and opened an Atlas photo, the five landscapes
  and all 14 workshop views. Only packaged public resources belong to the
  offline inventory. Learner photos do not. This checks a local outage,
  not storage eviction or network behaviour on every device.

## Reproduction and limits

Run `npm test`, `npm run check:lessons`, `npm run build`, then, in this order:

```sh
npm run build:pages
node --test pages-proby/*.test.mjs
node pages-proby/build.mjs
node --test pages-nowy/*.test.mjs
node pages-nowy/build.mjs
```

Serve dist at the /chmurnik/ base path. Local main suite: 1,154 passed,
1 skipped. Lesson checks: 9 modules. Earlier preview suite: 13 passed.
Field edition: 19 passed. The main 261 files outside /nowy/ and /proby/
compared byte-for-byte identical with the previous Pages build. The new
edition adds about 4.84 MB, reusing verified identical artwork. Its build
checks asset identities, storage access, adapter targets and offline size.

The first Pages deployment passed its 1,182 runnable tests. Two Apple-only
checks and three optional package checks were skipped by the Linux runner.
All 244 items in the published offline inventory and four entry URLs were
read back over HTTPS and matched the local build (including asset hashes).
The older preview also passed the 98-width layout check at default size.

Progress, photos, workshop state and bookmarks use separate browser keys
and databases from the existing site. The sketchbook is tab-scoped.
Tested the worker's own scope and cache family and storage notifications.
No transfer of previous progress. No physical iPhone, separate Safari
engine, VoiceOver or native build was tested. The research question for
owner review is whether starting with the sky and returning to a specific
missed observation makes it easier to learn than starting with a list.

## Header and artwork follow-up, 14 December 2026

References: the owner's two navigation crops, the METAR exercise grid
at `8ee1cca`, and the lighter navigation in the released web edition.
This pass only affects the separate `/nowy/` experience.

- Kept the five section names, but removed the desktop icons and bold
  selected label. At 1582 CSS px, gaps increased from about 25 to 40 px
  and text went from 18.72 px to regular 16 px. The underline follows the
  label. On phones the five labelled tabs remain at the bottom, with both
  search and photo quiz available above. Tested Enter, Escape and focus
  return for both tools. Checked 47 widths (320–1920 px) at default,
  125%, 150% and 200% root text size. No overlapping navigation controls,
  targets below 44 px or horizontal page overflow on the METAR screen.
- The previous grid cropped square objects into 462 × 308 px scenes at
  1582 px. The six exercises now use intact objects up to 104 px wide,
  in two columns or one below 801 px. The section including its heading
  dropped from 1009 to 524 px at 1582 px and from 896 to 695 px at 390 px.
  Followed all six links to their actual activity headings and operated
  all six report groups. At 360 px the default report still fits one row;
  at 320 px it splits evenly. Larger text can occupy additional rows.
- Checked the binoculars and badge in Notes, landscape framing in the
  workshop and the full-width cloud plates in review thumbnails. The
  cliff illustration uses the balloon, cliff and sea from the exercise.
  A 320 px check at 200% exposed an overlong course label. Reflowed the
  copy below its image and retested five listings across 15 widths and
  four text sizes. No text-sizing fixtures enter the clean build.
- Opened 191 linked destinations at both 1280 and 390 px in the in-app
  browser, including all 52 chapter links, 16 plates and 49 term sheets.
  Checked for missing headings, route errors and horizontal overflow.
  This is a navigation check, not an assessment of every answer. Checked
  the Cumulus illustration and credited photograph, the example-only
  recognition screen, and the temperature profile and its sources.
  The six sample heights and temperatures matched the released profile.
- Local checks for this revision: 1,155 main tests, 13 earlier preview
  tests, 20 field edition tests and 9 lesson modules passed. Production
  and Pages builds succeeded. The clean preview contains 39 files;
  the optional offline inventory covers 244 items. No physical device,
  native build or production deployment was involved.

## Real sky photographs, 14 December 2026

Reference: the owner's Wyprawy screenshot at `25ea421`, showing frame 8
of 30 (Famartin). At 1583 × 890 CSS px the image had about 28.5 px of
coloured padding on **each** side. The same 1280 × 960 photograph now
occupies 721.56 × 541.17 px. Its corners, pointer target, controls and
credit align with the image. No part of the sky was added or cropped.

- A local date selector cycled all 30 frames through the daily view and
  into the actual quiz at 320 × 600 and 1583 × 890. Verified the same
  image, natural aspect and no empty bands in each case. On desktop 28
  photos sit beside the answers; both panoramas use the full row. Checked
  answers, feedback, focus return and switching between personal and
  atlas points. Tested four representative frames at 100–200% text size
  on three widths. The date and text controls are not in the build.
- Rechecked all 30 originals in the Atlas gallery at both widths. The
  image and the loupe surface matched in every case. At 320 and 1583 px
  opened the real photo for each of the 49 WMO terms and checked the 98
  marker centres, image bounds and credit links. These are geometry
  checks, not a new scientific evaluation of the markers.
- Checked two- and three-cloud comparisons with three sets of photos at
  17 widths from 320 to 1920 px. Also checked the Observer, zoom on a
  portrait next to a landscape, the full views on the example comparison
  slider and the observation lesson through its final case. The slider's
  split view still intentionally compares two fragments. No camera used.
- In the clean in-app browser preview, 209 destinations opened at 1280
  and 390 px without a missing heading, route error or horizontal page
  overflow. All 1,155 main tests, 13 earlier preview tests, 21 field
  edition tests and 9 lesson modules passed. Production and Pages builds
  passed. The root and earlier preview files matched their previous
  builds byte for byte. Browser viewport checks, not physical devices.
