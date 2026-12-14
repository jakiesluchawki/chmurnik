# Wyprawy: integrated Pages prototype

**Final result: passed** for the scoped in-browser prototype. This is a
design proposal for review, not a usability study or a release candidate.

- [Start](https://jakiesluchawki.github.io/chmurnik/proby/teren/):
  choose a landscape, examine one cue on each drawing, mark a real photo,
  and identify two different frames. Check a name *and* supporting detail.
- [Atlas](https://jakiesluchawki.github.io/chmurnik/proby/teren/#/atlas):
  try the numbered anvil, its field example, both views, and the slider.
  The index contains 16 plates and 49 terms. Try searching for volutus.
- [Workshop](https://jakiesluchawki.github.io/chmurnik/proby/teren/#/pracownia):
  move the cliff, build a cloud, inspect the labelled example result, or
  explore night phenomena and the pilot decks.
- [METAR](https://jakiesluchawki.github.io/chmurnik/proby/teren/#/metar):
  inspect the six example groups and switch presentation partway through
  the correction. The two presentations share a draft, not two scores.
- [Notebook](https://jakiesluchawki.github.io/chmurnik/proby/teren/#/notes):
  return to an unfinished trip, retry a missed frame and reopen a saved plate.
  First answers do not change when a learner succeeds on a later attempt.

## Visual evidence

The source of truth for the Atlas was the
[released incus plate](https://chmurnik.cloud/#/atlas/plansza/incus),
not the side-by-side Album trial. Compared with the built
[prototype plate](https://jakiesluchawki.github.io/chmurnik/proby/teren/#/atlas/plansza/incus)
in the in-app browser, no browser chrome, same 390 x 844 CSS viewport.
The two full 390 x 844 captures were inspected at one output pixel per
CSS pixel. Browser-session capture pairs: `mobile01` (full), `pins`
(anvil and base) and `real` (the attributed Krakow photo). These are
review references, not exported files. Reproduce the pairs by opening
the plate in illustration mode, selecting Kowadło, then Zdjęcie.

- Full view: the original drawing occupied approximately 360 x 240 px
  starting at y=314; the prototype shows 355 x 237 px from y=236.
  The scene and aspect ratio are preserved. Reducing the header makes
  room for the first explanation and practice action above navigation.
- Detail: the numbered leaders terminate at the same features on the felt
  plate, and point to the matching features on the photograph. The photo
  is untextured, with its own aspect ratio, author and source.
- Observed layouts: 320 x 640, 375 x 667, 390 x 844, 768 x 1024,
  1280 x 720 and 1366 x 820. At 768 x 1024 the earlier half-width
  landscape became a full-width panorama above the opening question.
  At laptop widths the illustration and question sit side by side.

## Interaction checks and fixes

- Completed all three journeys with a mix of correct, incorrect and
  partly correct answers. Marked the practice photo with mouse and
  keyboard. A point is compared visually, not scored by pixel distance.
  Reload between choosing a name and a reason and return via the Atlas
  retained the active step. The final route leads to all results.
- P1: the balloon's result had dark text on a transparent dark surface.
  Restored the missing paper token. Verified the result is now #493756
  on #fff7f1 at 320 px, and updated correctly above and below the terrain.
- P1: a phone hint could change a drawing outside the visible area.
  Verified the changed feature reappears after a hint at 320 x 640.
  The Tallinn question's next button was partly behind navigation; after
  reducing redundant labels and spacing it ends at y=767, above the
  390 x 844 viewport's navigation at y=780. Keep touch targets >= 44 px.
- P2: Escape closed both zoom and gallery. Verified Escape now keeps
  the selected photo and restores focus to its enlargement control.
  In the integrated result fixture the suggested reference no longer
  repeats the source of the crop. The original comparison still has
  all three frames. No model is run and no camera access is requested.
- Verified direct notebook retry, first-attempt score after retry (4/6
  with all six now correct), bookmark reopening, cancel and confirm on
  clearing this test notebook. Confirmed 4500 to 6000 at EPKT and
  07/06 to 07/05 at EPWA after switching correction views. No browser
  console warnings or errors observed in these test paths.

## Scope and reproducibility

Run `npm run build:pages`, `node --test pages-proby/*.test.mjs`, and
`node pages-proby/build.mjs`. Serve dist at the /chmurnik/ base path.
13 prototype tests passed. Main suite: 1,154 passed, 1 skipped. Lesson
audit: 9 modules passed. Compared all 261 non-proby files with the
previous Pages build: byte-for-byte identical. The experiment adds
about 1.48 MB compared with the previous testbed.

Only `proby.chmurnik.teren.v1` in session storage is used for the notebook.
When storage is blocked the exercises still work until reload. Sketches
and side games are memory-only. The separate build rejects learner storage,
camera access, native bridges and service worker registration. The three
generated felt landscapes are illustrative covers, not photo evidence.
Field records keep the original Atlas attributions and source links.

No physical-device, VoiceOver or fresh WebKit pass was performed. No
offline guarantee. No domain, App Store, native binary or app data changes.
