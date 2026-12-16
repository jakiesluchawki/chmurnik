# CHMURNIK

A field guide to clouds and weather in Polish and English, from first
observations to aviation and sailing exercises.

## Language in version 1.8

Open [Chmurnik](https://chmurnik.cloud/) or follow a direct link in
[Polish](https://chmurnik.cloud/?lang=pl) or [English](https://chmurnik.cloud/?lang=en).
New installations use the first supported language on the device, with
English as fallback. The website and app keep Polish when they find the
earlier learner profile. **PL / EN** opens Automatic, Polski and English.
A direct link applies to that visit. Selecting a preference saves it.

The two languages use the same illustrations, photographs, observations
and progress within an installation. Save open notes before switching.
User text stays as written. The setting does not change units, reporting
conventions or airspace rules. The reader can pass an open report to
the new language once in the same tab, without adding the text to a URL.

- [Compare Stratocumulus castellanus and stratiformis](https://chmurnik.cloud/?lang=en#/atlas/gatunki/sc-cas/sc-str).
  The atlas illustrates 29 genus and species pairs. Compare outlines,
  arrangement and transparency. Keep origin optional.
- [Weather for pilots and sailors](https://chmurnik.cloud/?lang=en#/atlas/loty)
  includes eight exercises with two new cases each. There are two more
  cases about cloud classification in the atlas. Radar frames, gusts and
  reports are examples for practice. Use official sources for a real trip.

## Wyprawy and search

Open [Wyprawy](https://chmurnik.cloud/#/wyprawy) to compare a pair of felt
illustrations and find the same details in real photographs. Choose the
magnifying glass or press **Ctrl K / ⌘K**. Try **baranki**, **volutus** or
**QNH**. Search runs locally over the learning materials, not private notes.
In the Apple app, **My Sky** keeps photographs and observations.
**Notebook** holds bookmarks and practice. See the [release checks](design-qa.md).

## Compare the GitHub Pages previews

[Choose a language](https://jakiesluchawki.github.io/chmurnik/start/) or open
[Wyprawy](https://jakiesluchawki.github.io/chmurnik/nowy/#/wyprawy) and
[Field trips](https://jakiesluchawki.github.io/chmurnik/en/#/wyprawy).
These two previews keep independent progress, journals and offline files.
See the [preview guide](pages-en/README.md).

[The original Pages view](https://jakiesluchawki.github.io/chmurnik/) remains available.
Check for **Podgląd 1.6** below the wordmark. If you have an older version
open, use **Odśwież** in the update notice. Do not clear the site's storage.

- [Is the roll attached?](https://jakiesluchawki.github.io/chmurnik/#/atlas/encyclopedia/volutus/pokaz)
  Choose **Wolne niebo**, then **Oba**. Find the gap on the photograph,
  then open **arcus** to see a connected edge. All 49 index entries
  and 16 plates start with a drawing. The index also accepts cue names.
- [How does a Cirrus strand end?](https://jakiesluchawki.github.io/chmurnik/#/atlas/zestaw/fib,unc)
  Move the divider across the felt models and switch to the two real
  photographs. [Image register](design/atlas-photo-sources.md).
- [One cloud, three viewpoints](https://jakiesluchawki.github.io/chmurnik/#/layers/mapa/cloud-base)
  Explore a local cloud base at the airstrip, pass and ridge. The eight
  map topics offer 24 guided steps and 32 training cases. Select
  **Wybierz warstwę** to change topic or **Narzędzia** for related tools.
- [How to read Windy](https://jakiesluchawki.github.io/chmurnik/#/layers/decoder/wind).
  Enter from any valley topic with **Jak czytać Windy**. Predict, change
  one control and explain the two readings. Explore freely with **Własna mapa**,
  then try three other cases per layer: pick a location, justify a conclusion
  and read the scale with the values hidden. Match either colours or stitches.
  This is a fictional learning map, not a live forecast or Windy's own colour key.

## Explore the illustrated atlas

- [Compare the tops of two similar clouds](https://chmurnik.cloud/#/atlas/zestaw/congestus,calvus).
  Move the divider across illustrations on a common horizon. Switch to
  attributed photographs and look for the same feature in a real sky.
- [Build and name a cloud](https://chmurnik.cloud/#/atlas/rysuj). Choose
  a shape and visible details, then try a name before revealing the answer.
  The builder offers 16 curated examples across the ten genera.
- [Look at the twilight sky](https://chmurnik.cloud/#/atlas/noc).
  Compare noctilucent and nacreous clouds with an aurora, a light
  phenomenon rather than another cloud genus.
- [Practice aviation weather](https://chmurnik.cloud/#/atlas/loty).
  SPL, PPL and ATPL each get four fictional cases. These are learning
  exercises, not a flight briefing.
- [Try the three observation exercises](https://chmurnik.cloud/#/learn/spojrzenia)
  or [open the METAR station](https://chmurnik.cloud/#/laboratorium/metar).

## Other features

- adaptive knowledge placement instead of forcing everyone through lesson one;
- a WMO-based encyclopedia with 10 genera, 49 formal taxonomy terms, and one
  ranked search across names, codes, Polish aliases, morphology, diagnostic
  clues, and classification levels;
- an interactive WMO nomenclature workshop that constructs complete names,
  catches contradictory varieties, and separates visible morphology from
  origin claims requiring observation history;
- a three-frame diagnostic gallery in every genus monograph, with observation
  before explanation and complete photograph provenance;
- an evidence-based field observer with three transparent hypotheses;
- a differential comparison laboratory for two or three cloud genera;
- nine full lessons with honest time plans, sourced chapters, worked examples,
  chapter-by-chapter mobile focus, active recall, module-specific practice,
  checks, and an adaptive recognition review map;
- aviation weather: complete METAR anatomy, active METAR/TAF decoding,
  three-station briefings, transparent local spaced review, ceilings, icing,
  turbulence, convection, and thunderstorms;
- an independent laboratory for AGL, MSL, pressure levels, geopotential
  height, and the vertical layers used in Windy;
- a practice map for eight common Windy layers, with 8 walkthroughs
  and 24 transfer tasks using time, elevation, units, model and legend;
- an interactive Skew-T laboratory with four contrasting vertical profiles,
  log-pressure projection, parcel paths, cloud layers, wind, aviation readings,
  uncertainty notes, and interpretation checks;
- an experimental private, on-device Apple-platform photo assistant that presents
  evidence-led cloud families and uncertain genus hypotheses. Choose an
  area manually or from a suggestion, adjust the crop, undo the change
  and compare the result against a wider view;
- visible sources and confidence notes throughout the learning experience;
- a mobile-first installable web app with offline learning support.

Photo analysis is available only in the native app, never uploads an
image, and is never presented as an authoritative diagnosis. The application
includes no voice or audio system.

## Development

In a clean checkout with its own dependency directory:

```sh
npm ci
npm run weather:bundle
npm run dev
```

Run `npm run weather:bundle` again after changing the standalone
workshops in `weather-preview/`. The development server reads these
files from a separate build directory. Production builds do this step
automatically.

## Quality gate

```sh
npm test
npm run check:lessons
npm run check:links
npm run build
```

The versioned `build-quality-lesson` skill under `.codex/skills/` defines the
content contract for every new or revised lesson.

## iPhone And iPad

The universal iPhone/iPad application packages the complete experience in a native
Capacitor shell. It uses the same Romie/Roobert typography, pink and olive
palette, content, and interactions as the public application; it does not load
the website at runtime.

iPhone stays portrait-first. iPad supports both orientations, resizable windows,
and a two-column home screen; wide windows gain persistent navigation. The
collection remains local to each installation, with explicit backup/import,
not automatic synchronization between devices.

```sh
npm run ios:assets
npm run ios:build
npm run ios:open
```

An iOS Simulator build cannot be installed on a physical iPad. Signing,
device acceptance and a new TestFlight/App Store build remain separate release
steps; enabling iPad support in source does not publish an App Store update.

### Verify the native bundle

Both web targets and the native app include the illustrated atlas,
the Laboratory and the beginner METAR path. The native build adds
the photo workflow and its cover. The separate wallpaper and social
galleries stay on Pages, outside the app bundles.

`npm run ios:sync` builds in native mode at the local root and syncs
Capacitor. The iOS build, archive and upload tasks and the default Mac
build use this step. With native dependencies already synced,
`npm run ios:sync:testflight` can instead refresh the web assets with
`cap copy ios`. Neither sync command uploads a build.

Keep the matching native `dist/` until the checks are complete. Before
building either web target, compare the actual simulator or archived
app against that directory, including the atlas and camera assets:

```sh
node scripts/check-native-bundle.mjs --app path/to/App.app --atlas
```

With `--atlas`, the check also reads the actual bridge inside the app.
On iOS 27, a synchronous configuration prompt can block the first screen.
If the check fails, use the locked dependencies in a clean checkout and
resync iOS before rebuilding. See the [Capacitor startup fix](https://github.com/ionic-team/capacitor/pull/8688).

The Vite mode does not restrict distribution. For an authorized
internal-only upload, set the Xcode export option
`testFlightInternalTestingOnly` to true. Verify the audience and group
separately in App Store Connect. An [internal-only build](https://developer.apple.com/tutorials/develop-in-swift/test-your-beta-app)
cannot be used for an App Store release.

## macOS (Mac Catalyst)

```sh
npm run macos:build
open build/macos/Build/Products/Debug-maccatalyst/App.app
```

Requires macOS, Xcode with the iOS SDK, Node dependencies, and network access
for the first dependency checkout. The script pins official Capacitor 8.6.3
source because its binary Swift package does not contain a Catalyst slice.
It builds local Capacitor/Cordova frameworks and generates `build/mac-app`
without patching the iOS package graph or `node_modules`. On a Capacitor upgrade,
review the pinned source revision before changing it.

The resulting `.app` is an ad-hoc signed **local development build**, not a
notarized download or Mac App Store submission. The Mac app uses a system file
picker instead of requiring a camera or Photos library access. Selected images
are limited to 30 MB, downsampled and analyzed locally. The sandbox permits
user-selected files and outgoing connections for explicitly opened map sources.
Backup export uses the Mac Save panel. Import uses a native JSON picker with
the existing 50 MB limit and non-overwriting merge validation.

In the native app, Command-1 through Command-7 open Today, My Sky, Atlas,
Lessons, METAR/TAF, Wind and Layers. Shortcuts do not run inside text fields or
while a modal is open. The Mac window has a 760 x 600 minimum size; the persistent
sidebar appears from 1100 px. Its local collection is independent of iPhone/iPad.

### Distribution

The release target is `cloud.chmurnik.app` for Apple team
`78N6WG8P57`. A TestFlight release requires either an Apple Account with App
Store Connect access in Xcode or all three App Store Connect API variables:

```sh
CHMURNIK_ASC_KEY_PATH=/path/to/AuthKey_ABC123.p8 \
CHMURNIK_ASC_KEY_ID=ABC123 \
CHMURNIK_ASC_ISSUER_ID=00000000-0000-0000-0000-000000000000 \
npm run release:ios:testflight
```

## Publishing

The public application is deployed at:

<https://chmurnik.cloud/>

Publish new learning activities to the GitHub Pages preview first. It can
be ahead of the domain. Publish the domain with the corresponding App Store
version only after release approval. A Pages push is not that approval.
The Pages workflow does not deploy to the domain or to Apple:

<https://jakiesluchawki.github.io/chmurnik/>

On a clean checkout, first rebuild the three sets of generated media used
by the tests. This matches the Pages workflow.

```sh
node social/2026-09-04-astra/rebuild-downloads.mjs
node social/2026-09-15-dwie-opowiesci/build.mjs
node social/2026-12-10-laboratorium/build.mjs
```

Build and check both web targets with the following command.

```sh
npm run release:web
```

This checks both editions and prepares `release/chmurnik-cyberfolks.zip`.
The domain uses Wyprawy at the root (`npm run build:cloud`, output in
`build/web-wyprawy/`). It retains the existing journal, progress keys,
workshop URLs and service worker. The final `dist/` is the Pages build
with the `/chmurnik/` prefix, including the isolated previews. Do not copy
that `dist/` or the standalone `npm run build` output to the domain root.

For an approved domain release, back up the existing site outside the
public directory. Deploy only the root package contents to
`domains/chmurnik.cloud/public_html`. Stage new assets before replacing
the entry points and service worker. Keep the previous hashed files for
already open tabs and verify the live responses against the root build.

The project is tracked with the Lore Framework under `lore/`.
