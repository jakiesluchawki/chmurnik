# CHMURNIK Field Companion QA

## 2026-12-16 · Bilingual field guide, version 1.8

The owner approved the production website and both Apple platforms.
The existing field companion layout, colours, controls and photograph
proportions remain. The compact language control opens a choice of
Automatic, Polski and English. The first launch goes straight to the
guide. Device preferences and explicit web links were checked separately.

- On Chromium at 375 × 812 and WebKit at 1024 × 768, opened 307 local
  production destinations per language. No script errors, missing image
  responses, wrong document languages or horizontal page overflow were
  observed. The two Pages readers passed the same route list in Chromium.
- On both engines at 390 × 844, followed chapter 2 into the icing workshop,
  switched languages and returned to chapter 2. Compared both forms of
  Stratocumulus, retained the radar frame at 14:10 UTC and took a METAR
  through PL, EN and PL without putting its contents in the URL.
- Replayed the domain upgrade with the 261 files recorded from the old
  site. Both local persistent profiles kept the observation, image, note,
  favourite and saved state. An unsaved change blocked the language switch.
  Both versions worked offline, including 30 atlas photographs. WebKit
  used a disconnected loopback server and omitted HTTP to HTTPS upgrading
  only in the local fixture. No live server settings changed.
- Xcode UI tests exercised two languages, search, trips, species comparison,
  METAR, radar and gusts on an iPhone 17 Pro Max, iPhone Duo and iPad Pro
  13-inch simulator. Selecting Polish survived a restart. A separate
  iPhone 16e simulator preserved two real sample photos, their selected
  areas and chapter 2 of 6 across an in-place 1.7 to 1.8 upgrade.
- The Mac system UI test timed out while enabling automation. Hosted
  XCTest on Mac Catalyst passed on a Mac Studio in both launch languages.
  It ran in an isolated signed test host with the submitted web resources.
  It opened the native observation vault, ran classification and region
  proposals on a bundled image, checked the language setting and captured
  15 views per run. It did not exercise the system file picker or menus.
- 1,161 app tests and 128 preview tests passed with no skips after staging
  the built packages. All nine lessons and 234 external links passed their
  checks. The 297 published files matched the production build over HTTPS.
  Hardware camera use, VoiceOver and independent field review remain
  outside this verification. No recognition accuracy claim follows from
  running a model on a fixture.

## 2026-12-16 · Polish and English review on Pages

The approved 1.7 field design, pink paper, olive navigation, type,
photograph proportions and existing artwork remain in use. The language
control fits the compact toolbar. PL and EN can be selected without a
first-launch dialogue. The footer provides a direct alternative.

- Checked 307 local views per language at 320 px and offline at 1440 px.
  At 390 px, followed 214 exercise routes in each edition and checked the
  lesson links against the originating chapter. The icing workshop returned
  to chapter 2 even when the other edition had a bookmark at chapter 7.
- Tried every illustrated species clue. All 116 controls across both
  editions toggled the intended contour, title and explanation. The artwork
  and real photographs are labelled separately. Checked the alternative
  text, credit links and the flumen observation on a narrow screen.
- Tested the METAR and TAF examples, selected groups, quiz feedback,
  photo trip, keyboard marker and language switch in the in-app browser.
  With the test server stopped, a missing second edition left the original
  report intact. With both editions saved, switching worked offline.
- Passed 1,156 application tests, 128 Pages tests and nine lesson checks.
  The web builds passed. No speech or native camera workflow is enabled
  here. These browser checks do not cover assistive technology or physical
  Apple devices. See pages-nowy/design-qa.md and pages-en/README.md.

## 2026-12-15 · English Pages preview

- Retained the 1.7 illustrations, photographic proportions, navigation and
  mobile density. At 320 px a narrower logo and reduced spacing keep the
  Notebook label and four toolbar controls on one row.
- Checked 256 local English URLs at both 390 and 1440 px. No page-level
  horizontal overflow detected. This does not cover every interaction.
- Completed the mountain trip, checked reload and Notebook, searched for
  English terms, opened all six METAR groups and checked the WMO link in
  the source dialog. See pages-en/README.md for the remaining review.
- The separate build adds no camera, speech or external translation API.
  The original Polish reader and offline manifest matched the previous
  local build byte for byte. Production and Apple remain out of scope.

## 2026-12-14: Wyprawy, local search and Apple 1.7

- The web release starts with Wyprawy. Apple retains the camera and library
  actions on Dziś, the private Moje niebo collection and a dedicated Warstwy
  tab. The magnifier searches the teaching catalogue, not personal data.
  At compact widths, Więcej opens the extra destinations. At large widths
  the sidebar keeps its shortcuts. The small felt objects in Stacja METAR
  fit whole. The six report groups stay on one line at 390 px and on
  larger screens, or form two rows of three in the narrow Duo safe area.
  Real photographs take their own proportions, with the loupe and markers
  relative to the image.
- WebKit and Chromium each passed 120 route/width combinations, including
  the temperature graph and its round trip to Windy. Additional checks
  covered compact resizing, safe areas, hidden daily answers, keyboard
  search and resuming a lesson. The packaged WebKit reader passed all
  eight Windy topics at 390 and 1440 px, plus 28 guided METAR readings
  at 390 px. The public website and the Pages preview use separate storage.
- iPhone 17, iPhone Duo and iPad Pro simulators on 27.2: found volutus, saved it to
  Notes, resumed a trip at the photograph after relaunch and decoded a
  METAR before entering the duty. WebKit exposes some dialog openers to
  XCTest as Other, so the test matches the exact accessible name.
- The iPad's fixed Dziś link starts at y=44, outside the old test's
  60-point cut-off for scrolling phone links. Check its actual frame and
  tap it directly. One later simulator launch timed out in WebKit. With
  the same saved duty and no data reset, help, search, three subsequent
  relaunches at question two and all three return links passed. A final run
  on a fresh iPad simulator also passed the full sequence from the first
  answer through rotation, relaunch, resumption and return to Dziś.
- In an isolated iPhone simulator, saved two example photos and chapter 2
  on 1.6. Installed 1.7 without deleting the app. Verified both observations,
  their selected regions and hypotheses, the chapter, the illustrated
  volutus entry and the Windy route. Repeated the system photo picker
  round trip on 1.7. No personal photographs were used.
- Both signed archives matched 276 bundled files. The universal Mac build
  contains arm64 and x86_64. The packaged Mac content in isolated WebKit
  handled ⌘K, baranki, QNH, volutus, aparat, bookmarks and trip resumption
  without external requests. This does not certify the physical camera,
  an Intel machine, VoiceOver or public App Store availability.
- Passed 1,156 project tests and 36 preview tests, all nine lesson audits
  and 234 link checks. See [website QA](pages-nowy/design-qa.md). After the
  support pages changed, all 292 website responses matched. A local
  rollback reproduced all 260 prior public files. Reapplying the release
  restored 261 current files while retaining 29 for old tabs.

## 2026-12-11: Windy and Warstwy 1.6 release candidate

- The layer control names its action and current layer. Both views have
  a direct link to the same layer in the other view. The toolbox groups
  illustrated routes with a short purpose, including the related lesson.
- The reader starts with a question on the map. Eight guided comparisons
  and 24 further exercises use the same local data for the question, pins,
  key, time, model, levels, feedback and explanations. The maps are not
  actual forecasts. Missing fields are distinct from a measured zero.
  Hidden readings use both colour and a countable pattern.
- 1,155 tests passed with the refreshed Apple resources (1,154 and one
  native-only skip in the clean web build). Nine lesson audits and 234
  reference links passed. Verified 61 routes in each of four runs:
  Pages WebKit 390, root Chromium 1440, native WebKit 390 and 1024.
- Completed the 32 tasks and all eight free maps on narrow and wide
  screens. Checked assisted attempts, recovery after reload, changing
  the level above terrain, the return link, and keyboard and touch input.
  Tested the reader from 320 to 1440 CSS pixels up to 200% zoom. Verified
  offline upgrades from the previous Pages preview and the 1.5 root site.
- iPhone simulator: verified the layer picker, Windy shortcut, changing
  the level, explaining the difference, restoring a completed comparison,
  retrying and returning to Wind. The signed iOS candidate matched all 262
  native files including 108 teaching images. No store availability or
  production deployment is implied by these checks.

## 2026-12-11: Atlas and Warstwy 1.6, GitHub Pages preview

This is a public preview on the Pages subpath, not an Apple or
chmurnik.cloud release. The Pages header and page title identify the preview.
The production host and the already submitted Apple packages stay separate.

- 1,149 tests passed with the existing local iOS package. In a clean export
  with the Pages downloads rebuilt, 1,148 passed and the read-only check
  for an existing native package was skipped. All nine lesson audits passed.
  Checked 234 reference links. See the [photo register](design/atlas-photo-sources.md)
  for sources, credits and transformations.
- Opened all 49 terms and 16 plates in Chromium (1360 px) and WebKit
  (390 px), including the ten genus cards. Each run checked 520 image
  states and 65 independent attempts. Started from the drawing via the
  WMO index, searched by clues, changed species, compared two photographs
  and returned to their illustrations. Also ran a 320 px sample at 200%
  text size. The gallery and naming checks passed at 320, 390 and 1100 px.
- Completed the eight map topics in mobile WebKit: 24 guided steps,
  32 cases and eight repeats. Checked the links with course lessons, both
  views of Stratus and the six previous layer tools in WebKit and Chromium.
  Reopened all eight map topics offline. Checked simultaneous tabs.
- Rehearsed the Pages upgrade from 1.5 in clean Chromium and WebKit
  profiles. The update notice appeared and storage, the journal photo,
  the illustrated index, comparisons and METAR exercises survived offline.
  Only disposable test profiles or the local test server went offline.
- Passed 135 automated accessibility scans in the Atlas and 38 in Warstwy.
  Rechecked the learning path in both browsers at 320, 390, 768 and
  1440 px, and the Laboratory at phone and desktop sizes. These checks
  do not replace testing with VoiceOver or on physical devices.

## 2026-12-11: iOS 1.5 launch, lesson continuity and upgrade checks

The iOS 27.2 simulator could stall before drawing the first screen. Two
samples showed WebKit waiting for a synchronous configuration prompt
during script injection. The problem also appeared when preparing data
on earlier app versions. Updated the iOS SDK and the Catalyst source pin
to Capacitor 8.6.3 ([startup change](https://github.com/ionic-team/capacitor/pull/8688)).
The native bundle check now rejects the blocking configuration read and
compares the packaged script to the installed SDK. This source update
does not retroactively change the earlier Mac build.

- 1,111 automated tests passed. All 197 packaged web files matched the
  iOS release build. Verified the bridge in the signed iOS archive, simulator
  and a new local universal Catalyst build. No data migration or model change.
- On compact phones, wait one frame after focusing a chapter before aligning
  it. Reproduced a wrong tap offset when moving between chapters of different
  heights. Rechecked consecutive chapters, a saved chapter and three round
  trips from lessons to drawing, night sky and pilot practice on iPhone 17
  and iPhone Duo simulators. On Duo, the sketch, night and flight tools use
  the side inset once. Rechecked the margin on both sides in Chromium.
- On Duo chose a cloud family while closed, selected an anvil while open,
  closed and reopened the device, then rotated while naming the drawing.
  WebKit and Chromium also checked an unfinished answer through the same
  viewport changes and submitted it for grading.
- The first capture showed the expected screen on 130/130 simulator starts:
  30 fresh installs and 15 relaunches each on iPhone 17 and Duo, and two
  batches of 10 fresh installs and 10 relaunches on 11-inch iPad Pro. The
  second tablet batch used the iPad-specific icon and splash catalogs.
  Captures occurred 7.1 to 9.3 s after invoking launch, not a time-to-paint
  measurement. An app-only screenshot clipped a rotated tablet view; a
  full-screen capture confirmed the entire Cirrus plate and both controls.
- Passed 20 distinct iOS UI scenarios. Upgraded separately from 1.3 and
  1.4 with two saved observations on each test device. Checked the index,
  photographs, crops, suggestions and return to chapter 2 of 6. Added two
  more photographs after the 1.4 upgrade and verified the old entries again.
  Exercised manual selection on an image with no proposed regions.
- Rehearsed offline updates on both web base paths in WebKit and Chromium
  (18 checks per run). No automated accessibility violations reported in
  225 atlas and 33 METAR scans of the tested states. This is not a manual
  VoiceOver test or a claim about a physical camera, Mac UI or Intel runtime.

## 2026-12-11: Illustrated edition, production release checks

The reference is the 1.5 illustrated atlas and field companion below.
Both web roots now include the tactile atlas and learning paths. Only
native builds include the camera cover. No model, account, voice, analytics
or data-collection changes. The two static help pages explain the current
photo workflow and distinguish versions.

- All 1,110 tests passed, with all nine lesson contracts. The link audit
  resolved 128 external sources. Built the domain root, Pages and the native
  payload separately. Reviewed the root build at desktop size and phone
  screenshots. Exercised the main routes including the journal, backup
  round trip, METAR/TAF, wind, maps, information pages and illustrated atlas.
- Found and fixed a missing lesson return in the three new atlas activities.
  Verified the original chapter gets focus again for all 14 workshops,
  12 lab links and three atlas trips in WebKit at 390 px and Chromium at
  1440 px, including a different night scene and a visit to a pilot deck.
  Checked drawing, quiz and comparison at 320 px and manually followed a
  bookmark into the sketchbook, chose an anvil and returned to chapter 2.
- Rehearsed the production root update from the exact previous 1.4 site in
  fresh Chromium and WebKit profiles. Each passed 18 checks, including the
  previous note, favourite and photo, 30 cached atlas photographs, new
  illustrated activities, night sky, flight practice and first-install retry.
  Disconnected only the test server. For WebKit the HTTP loopback fixture
  omitted CSP's HTTPS upgrade directive. The deployed policy is unchanged.

## 2026-12-11: Illustrated atlas, Pages and internal TestFlight 1.5

The visual reference is the existing pink, olive and violet field companion,
with Romie titles, Roobert labels and softly lit wool. The daytime plates use
one lake, horizon and viewing direction. Key contours and internal shadows
change. They are teaching drawings, not photos or a geometric scale. Photos
keep their real colours and have a source and licence. The noctilucent,
auroral and nacreous subjects are separate from the ten cloud genera.

- All 1,109 tests passed locally after the opt-in Capacitor sync. Nine
  lesson contracts passed. The source check resolved 128 links including
  the new WMO, aviation, optical and photo references. Compared the
  three added photos byte for byte with their public Commons sources
  (two originals and the 1280 px version of the aurora).
- Used a clean install to build the standard root and Pages targets. The
  former excludes the preview artwork and activities. The latter includes
  the course and the atlas but excludes the native camera cover. No audio,
  analytics exports, test photographs from devices or store credentials.
  Rehearsed the Pages upgrade from 8faea77 using isolated persistent
  Chromium and WebKit profiles. Disconnected the local test server only;
  checked the previous observation, practice, real photo library, new
  lessons, drawings, night and pilot routes with the server offline.
- Both browser engines passed the illustrated atlas and trial paths at
  13 widths. The Chromium axe runs covered 407 atlas and 156 trial states.
  Also checked compact, enlarged text, keyboard and desktop layouts.
  Moved from an illustration to an attributed photograph, compared
  similar skies with a draggable divider and tap controls, then switched
  between both photos and a close-up. The same two subjects stay selected
  across views, including within a genus (120 distinct pairs checked in
  data tests). Drew and named examples, tried invalid input, changed an
  incorrect answer and kept the initial puzzle record across an atlas
  visit. At 390 px a full round reached all 16 valid examples before a
  repeat. Checked all three night-sky photographs and four scenarios
  per pilot track. These are study examples with invented data, not a
  briefing or exam certification.
- Replayed the course tour, direct start and illustrated placement on
  both engines. Checked bookmark recovery and a second tab, the METAR
  guide, journal, wind, maps, laboratory and the original photo gallery.
  The Apple viewport suite exercised 64 layout/route combinations per
  engine, including asymmetric safe areas and desktop shortcuts.
- In the native-layout test harness, checked the crop against the pixels
  of the JPEG sent to the classifier, plus keyboard, undo, wider context,
  save and reload. The editor discards a previous result after a change.
  A 16 px minimum for the atlas search prevents automatic zoom in the
  following iPhone dialog. The picker returns just the selected image.
  Abandoned previews are removed on relaunch without touching the vault.
- Both signed release archives and the iOS simulator app matched all
  197 files of the internal bundle, including 53 teaching assets. Compared
  the local Capacitor settings, consent strings, privacy manifests, four
  sets of model weights and signing teams with the 1.4 archives. Verified
  iPhone/iPad targets, arm64 iOS, arm64 and x86_64 Mac Catalyst, including
  the signed Capacitor and Cordova frameworks. Model weights did not change.
- Rehearsed the 1.4 to 1.5 upgrade on an isolated iPhone 17 simulator:
  two public test photographs with different frames, the same observation
  index and photo hashes after the upgrade, and chapter 2 of 6 reopened.
  Verified the library picker, cancel, denied/unavailable camera, local
  inference, pinch, undo, keyboard controls and recovery after relaunch.
  A WebKit fixture run hit its 15-second save timeout. Three consecutive
  fresh runs passed with the same timeout, including persistence and delete.
- On the iPhone Duo simulator checked the builder, naming, night sky, pilot
  example, concealed daily report and a real no-proposal input. Selected
  the area manually, ran the model, discarded the draft and returned.
  The photo comparison test initially flicked a control under the status
  bar. Switched that test to short, bounded drags and verified both photos,
  each close-up and the return to illustrations on Duo and iPhone 17.
- On the 11-inch iPad Pro simulator checked portrait and landscape, photo
  and TAF routes, interrupted METAR practice and the rainbow workshop.
  After an interrupted XCTest accessibility snapshot, the same photo
  comparison passed in isolation on iPad without changing the app or test.
- Checked Mac import and detector geometry with 32 public images before
  and after conversion. One provided no proposed region in either form;
  this was the manual selection case on Duo. Models are experimental:
  these are integration checks, not an accuracy study. No physical camera,
  physical device, Mac GUI or Intel execution was tested for this preview.

## 2026-12-09: Internal iPhone and iPad preview, 1.4

The approved mobile layout stays portrait-first on phones. Dziś keeps the
photo and journal actions first, then offers the illustrated Stacja METAR.
The header opens Laboratorium. On small screens the station takes over the
viewport and has its own return link; the original METAR/TAF reader and
the concealed daily exercise remain separate. Moje niebo offers both
recognition and a manual entry, including when there are no observations.

- `npm run ios:sync:testflight` selects the local-root preview. The standard
  root build has no Laboratory JS chunk or art. In Chromium and WebKit,
  verified ordinary web and native layouts, Pages and the opt-in iOS build.
  The Apple workspace checks include nine header widths and the return
  path to Dziś. The compact screen and enlarged-text checks below still
  apply, with the beginner path also exercised in the iOS layout.
- Compared both built apps with `dist` using
  `scripts/check-native-bundle.mjs --laboratory`. All 159 web files
  matched, including the 22 illustrations; the two empty Cordova shims
  are extra. No wallpaper archive, gallery, development fixture or
  analytics report in the app. Verified the signed device archive,
  local Capacitor configuration, iPhone and iPad targets, privacy manifest,
  usage descriptions and unchanged model inputs and weights against 1.3.
- Xcode 27.2, iOS 27.2 simulators: iPhone 17, iPhone Duo and iPad Pro 11.
  Opened the guide from Dziś, chose 14/09 and 14°C, checked the explanation
  and reopened the second question after a cold launch. On the compact
  devices checked navigation and the hidden daily answer. The iPad kept
  the Atlas selection through rotation and distinguished METAR and TAF.
  Confirmed the selected temperature in landscape and read its explanation
  after rotating back to portrait. On iPhone 17 and iPad, test15 opened
  Tęcza → Swobodnie. Moving the sun from 12° to 13° lowered the displayed
  primary arc from 30° to 29°. Removing and restoring the rain hid and
  restored the arc without changing the new reading.
- Exercised the native picker with two licensed atlas photos in a disposable
  iPhone simulator. A missing camera and denied permission have distinct
  messages. Checked the full image, suggested and manual regions, move and
  resize, clearing a stale result after reframing, wider context and
  reopening both photos with their frames and saved results.
- Upgrade rehearsal on a separate iPhone 17 simulator: built 1.3 using the
  unchanged native sources and verified archived 1.3 web assets. Ran
  test03 and test06 with two fixtures, then installed 1.4 over that app
  without uninstalling. Ran test13 and test14 with
  `TEST_RUNNER_CHMURNIK_QA_UPGRADE=1`. Both photos, saved hypotheses and
  frames opened, and the previous lesson offered chapter 2 of 6. The vault
  index and both JPEGs had unchanged SHA-256 digests. Both simulator bundles
  matched their respective archives' public assets byte-for-byte.
- 1,082 local tests passed, nine lesson contracts passed. The root and Pages
  field journeys passed with mobile and desktop routes, attribution, backup,
  lessons, METAR/TAF, wind and maps. Rehearsed the Pages cache upgrade in
  isolated Chromium and WebKit sessions: no lost observations or practice,
  30/30 atlas photos available offline. No system connectivity changes.

Internal TestFlight only. These checks do not establish physical-device
behavior, camera quality, model accuracy or comprehension by a particular
learner. For the latter, try the unsaved link described below without
explaining the code first. Neither the App Store nor the comparison domain
is a publication target for this preview.

## 2026-12-08: Reading a METAR without pilot training, Pages only

The previous guide opened with wind direction, eight groups and a dial.
The new first screen asks “Ile stopni jest na lotnisku?”. A worked example
uses different numbers. Choose one of two codes, then read the temperature
on the instrument or tap one of three values. The test waits for both
choices and an explicit check. Beginning and experienced players keep the
same pink paper, olive headlines, violet actions and tactile instruments
as in the approved mobile design. The airfield scene illustrates the
exercise; it is not evidence about the weather.

- Open `#/laboratorium/metar/na-probe` directly for an unsaved attempt.
  Reloading starts from temperature. Played a full trial and entered the
  next report while a normal guide had a pending choice. The saved station
  record was unchanged. For saved play use `#/laboratorium/metar` and
  “Zacznij od zera”. Restarting a saved guide is a separate, explicit action.
- Four training reports, seven questions each. Checked the first report
  with independent expected readings, then negative temperature, dew point,
  leading zeros, average wind vs gust, a visibility lower bound, midnight
  and multiple cloud layers. Order and grading of old saves are preserved.
  A wrong code and reading lead to separate corrections; reopening the
  first missed explanation from the summary cannot replace the first grade.
- Ran `npm run check:study -- --engine chromium --beginner` and WebKit
  at 320, 390, 640, 641, 768 and 1440 px, with touch or mouse, normal
  and reduced motion and text enlargement up to 200%. The beginner pass
  included 126 local axe scans per engine without reported violations.
  Short screens can scroll vertically. Also ran the lab journey on both
  engines, including keyboard, instrument input and interrupted practice.
- Checked all 22 daily question variants, the six reverse-encoding steps,
  the codebook, paired detective notes, ceiling comparisons and handovers.
  Played 90 stamp claims at 320 and 390 px with enlarged text. Checked
  that help never reproduces the exact target code over the full solo and
  machine cycles and a separate 365-day sample of daily comparisons.
  METAR, ceiling, dew point and conversion references are in the source
  drawer. These examples are for practice, not operational observations.
- Ran the unit suite (1,079 passed, none failed; the packaged iOS audit
  skipped because no package is present), nine lesson contracts, 156
  chapter/viewport checks, chapter returns, rotation, and the standard
  and Pages field UI journeys. The standard build excludes the new games.
  No voice feature or changes to native on-device recognition, photo
  consent, Apple distribution or the separate comparison domain.
- Offline upgrade: `scripts/check-offline-upgrade.mjs` with `--legacy-guide`
  from d110df4b5cbd and `--legacy-metar` from baf6b3863b30. Each passed
  16 checks and retained 30/30 atlas photos in Chromium offline mode
  and in WebKit with only the local test server disconnected.

Still to evaluate with a first-time reader: open the trial without naming
the correct code. Can they identify the first action, explain which number
they used, and apply the rule to a different temperature below zero?
Automated checks do not establish comprehension or real-device usability.

## 2026-12-08: More decisions at Stacja METAR, Pages only

The comparison site remains a separate release. No change to native
recognition, App Store, TestFlight or the contents of the hosting ZIPs.

- New solo shifts rotate 52 prepared weather combinations, excluding
  the example from the guided shift.
  Enumerated the full cycle: 120,120 distinct reports and 120,120 distinct
  sets of seven requested readings. Tested against the local reader, dial
  ranges and code choices. These are generated examples, not that many
  hand-written scenarios, real observations or operational guidance.
- “Depesze dnia” uses 22 question variants in seven topics. Simulated
  365 local dates starting 2026-12-08 without a history of mistakes.
  All 1,095 combinations of question and two required codes were distinct,
  even ignoring A/B order and the other groups. This is a fixed test
  window, not a guarantee of lifetime uniqueness. With every decision
  wrong and the local history restored each day, six question/evidence
  combinations recurred, all at least four weeks later with different
  surrounding fragments. Checked midnight, ties, indeterminate comparisons,
  wrong evidence with a correct verdict and assistance. The third slot
  can deliberately revisit a weak skill.
- The seven-day notebook records the first series only. Checked 100
  more series after both perfect and unsuccessful starts. The automatic
  next series always brings in at least one different topic; a chosen
  topic comes first. Hints, further practice and review do not overwrite
  first attempts. No account, telemetry or network feed is required.
- “Maszyna depesz” reverses the task: compose six parts from notes,
  with keys or from memory. The reader interprets the learner's input
  separately from the answer. Checked 720,720 generated steps across
  the cycle for reassembly, choices and read-back in a separate sweep.
  Checked keyboard submission, malformed input, a mobile minus sign,
  corrections, QNH change, assistance on one group and returning to a draft.
  The new felt typewriter is decorative, not a reference photograph.
- Stamp cards: 30 reports, 90 distinct claims in 18 hands of five.
  Ceiling: 24 sets of six distinct pairs, including counterexamples
  where the lower layer moves in the opposite direction to the ceiling.
  Checked replay after the last set, restoration, and unfinished games
  across two tabs. Repair after a wrong solo reading retains the corrected
  half on reload, but does not award a retrospective point.
- Chapter bookmarks now survive portrait/landscape changes and returns
  from the labs or workshops. Checked 11 two-way illustrated links,
  14 workshop and 12 laboratory returns, chapter selection by scrolling,
  the second paragraph, recap, reload and four phone rotations. Checked
  three ceiling and three height exercises with independent first scores,
  partial corrections, explicit reveal, restart and source drawers.
- Rebuild with `npm run build:pages`. Run
  `npm run check:study -- --engine chromium --daily` and repeat separately
  with `--machine`, `--packs`, `--chapters`, `--practice`, `--returns` and
  `--rotate`. In Chromium, WebKit and Firefox both new games passed at
  320, 390, 640, 641, 768 and 1440 px, including up to 200% text size.
  Daily and machine journeys had 62 and 84 local axe scans per engine,
  respectively, with no reported violations. These repeated views do not
  substitute for testing on a physical device or with a screen reader.
- Local unit run: 1,076 passed, zero failed. The read-only packaged iOS
  audit was skipped because the package is absent here. All nine lesson
  contracts, 156 chapter/viewport checks and the separate standard and
  Pages field UI runs passed. The standard build has no lab artwork or
  new games. The Pages app includes one new decorative WebP; all 22
  laboratory images are in the offline shell.
- Offline upgrade from the previous verified preview (baf6b3863b30):
  use `scripts/check-offline-upgrade.mjs` with `--legacy-metar`. Chromium
  offline mode and WebKit with only the local test server disconnected
  each passed 16 checks, kept the fixture data and 30/30 photos, and
  finished a shift and a hand begun on the earlier deck. Also checked
  a chapter round trip, a partial correction, daily and typewriter input
  after reload, and recovery after a failed first cache installation.

## 2026-12-08: From an observation to a lesson, Pages only

The approved mobile reference and the live Pages build were the baseline.
Retained the pink paper, olive type, violet actions, Romie and Roobert,
the tactile teaching models and the licensed cloud photography. No rollout
to the separate domain, change to native recognition or Apple submission.

- In the old 390 × 844 observer the first choice left the next action at
  y ≈ 1258. The first result heading started at y ≈ 1194, the journal
  action at y ≈ 4554. Back from comparison lost all five answers. Checked
  the new sticky action, side-by-side photos, visible contrast and draft
  action, including Back, switching a candidate, changing a frame, reload,
  returning to a specific answer and opening the same photo in the atlas.
  At 320 px and on tablets, checked clearance from navigation separately.
- The observer keeps answer ids and position for this tab and local day.
  Exhaustive checks of 8,820 combinations cover weak evidence, ties, drift,
  absent rain and the difference between a halo and a sharp solar outline.
  A weak, tied or conflicting lead is not preselected in the journal. This
  checks the consistency of a teaching aid, **not** identification accuracy.
  All 45 pairings have a contrast; every genus has three credited frames.
- Checked guided start, dismissal, replay, placement correction, returning
  to the last chapter, completion and the next lesson. Tested sequential
  changes in two tabs, a refused write then recovery, conflicting text
  drafts (including a second tab reverting its edit), blocked storage
  and unavailable photographs. An edited, unsaved copy must not claim to
  have been autosaved. These are not guarantees of atomic writes or a
  backup of private data.
- In the METAR station, tested correction of a reading or its supporting
  code and returning to the full handover after a short review. In
  “O jedną ósmą” the prediction precedes the change; the practice checks
  both the direction and the supporting group. The six fictional pairs
  agree with the reader. Opening the lesson takes the learner to chapter
  03, even with a different bookmark. Consulting the model or the lesson
  during a pair marks that attempt as assisted; replay preserves first
  attempts. These are teaching examples, not operational flight guidance.
- Checked the first frame and settled geometry of long cloud names and
  sampled foreground/background contrast during control transitions.
  A 0.001 ms transition still exposed old dimensions in reduced motion.
  The Pages view now suppresses these transitions entirely in that mode.
  Touch checks turn the viewport during a selection, prediction and pair.
  At 568 × 320 the five steps move to the edge; in landscape the runway
  and the control for the lower layer can be seen together.
- Run `npm run build:pages` then `npm run check:study -- --engine chromium`
  and repeat with `--engine webkit` and `--engine firefox`. Run separately
  with `--observer` for five intermediate sizes, `--tour` for onboarding,
  and `--rotate` for four phone sizes in both orientations. Add
  `--axe /path/to/axe.min.js` for local scans and `--playwright-path` for
  an external installation. Profiles and generated screenshots are
  disposable and must stay out of Git.
- For this Pages build, the four study suites reported 100, 50, 12 and
  12 axe scans per engine (Chromium, WebKit and Firefox). No violations
  reported in 522 scans of repeated states and viewports. This is not a
  count of distinct pages or a manual accessibility certification. Also
  ran the main and rotation suites on a second WebKit build. The laboratory
  and station checks passed at 320, 390, 768 and 1440 px in all three engines.
- CI-style unit run: 1,043 passed, none failed; skipped the read-only
  audit of an absent iOS package. All nine lesson contracts passed.
  The separate standard build completed without the new interactive
  routes and copy. No new image downloads were added to the offline shell.
- The pre-update HTML and worker hashes matched live Pages. Simulated
  upgrade from cache 108ec9afe66d to baf6b3863b30 on localhost with
  Chromium offline mode and a disconnected test server in WebKit. Both
  retained fixture data, opened all 30 photos, the comparison, METAR
  station and ceiling exercise offline, and retried a failed installation.
  No system network changes. Not a physical iPhone, installed Apple app,
  real screen reader or real-user migration test.

## 2026-12-07: Laboratory and METAR, GitHub Pages preview

Scope: the Pages build at `/chmurnik/`. No upload to the separate domain,
native build, model change or Apple submission. Reference for the visual
review: `design/approved/chmurnik-mobile-density-v1.png`.

- Retained the pink canvas, olive display type, violet actions, Romie and
  Roobert, five-item mobile navigation and tactile illustrations. Compared
  phone and wide views of Start, Nauka, Atlas, Warstwy, Pracownia and the
  METAR exercises. The catalog now shows the first three illustrated
  starting points at 390 px instead of spending the screen on its preamble.
  Detail views put the active scene or instrument above the explanation.
- 24 original WebP illustrations (1,706,608 bytes) provide covers, scenery,
  lesson miniatures, journal and game artwork. Model output, anchors, dials and
  changes between A and B are drawn separately. The new lab chunk and its
  21 Pages-only illustrations are absent from the root build. All photographs for
  identification remain credited real images. The 30 atlas points are
  manually chosen examples, not masks, ground truth or scored answers.
- Exercise both engines after `npm run build:pages` with
  `npm run check:laboratory -- --engine chromium` and `--engine webkit`
  (supply `--playwright-path` for an external installation). Passed at
  320, 390, 768 and 1440 px, including reduced motion, concealed tests,
  predictions, evidence, comparisons, METAR guide/solo/retry, finding
  and fixing a mismatch, the handover, sounding levels and old workshops.
  Checked keyboard, pointer cancellation and narrow-screen touch separately.
- Verified 9,240 synthetic report indices against the existing decoder,
  including answer ranges and the replacement cases. Assistance, corrections,
  first and best independent results, handover and side games are distinct.
  The reports are fictional; no live aviation data or competence rating.
- Separate browser runs covered 42 route/size visits, 156 lesson chapter
  checks, 177 atlas checks, all 30 locator points and the daily rotation
  across a year change. Automated accessibility scans of 34 route profiles
  at phone and desktop widths and 40 additional states were clean after
  repairs. These are not a physical-device or screen-reader certification.
- Follow-up: text-only zoom originally pushed the third lab tab off the
  right edge and overlapped labels on the home screen and in the atlas.
  At 320 and 390 px the lab script now measures the controls and atlas
  labels at 150% and 200%, not just the width of the document. An additional
  Chromium scan of 34 views at 320/200%, 390/200%, 768/150% and 1440/100%
  found no further overflow among the tested labels outside scroll areas.
  Checked ordinary phone layouts again, including horizontal layer tabs.
- Simulated offline upgrade from Pages commit `9530d07` in Chromium and
  WebKit retained the journal entry, favourite and 30 downloaded photos.
  Tested missing photo, blocked storage, offline reload and recovery. No
  device network setting was changed. A first online visit is still needed
  for offline access, and a complete atlas download is opt-in.
- A live warm update uncovered a stale entry document on the next offline
  visit. Reproduced for both HTML files and the workshop manifest by
  simulating the Pages ten-minute HTTP cache in
  `scripts/check-offline-upgrade.mjs`. The test now compares all three
  waiting entries to the build before activating it while offline.
  Upgrades from `9530d07` passed in Chromium and WebKit. Both also rejected
  a deliberately mismatched document and kept the existing offline app.
  Accepting a release in one tab leaves the other tab's exercise alone;
  verified that its own refresh button still works in both engines.
- Fifth station: Balon i klif shares the selected standard pressure level
  and terrain with the Windy reader and Warstwy. Checked all six levels,
  including the exact terrain crossing at 1,460 m for 850 hPa, by pointer
  and keyboard. The illustration has a movable surface and balloon,
  a fixed sea horizon and a common scale for A/B. It is not a forecast.
- Atlas: the WMO index starts with search (at 330 px instead of 3,788 px
  down the page on a 390 px phone). Verified all 49 terms, the separate
  five-step name builder, selecting a photo, correcting a contradiction,
  undoing the correction and keeping the search when changing views.
- METAR: Co wiesz na pewno? checks both a verdict and evidence. Tested
  30 statements against the decoder, all 32 first-pass error patterns
  per five-card deal, a different statement for each retry, persistence,
  reload and temporary storage failure. On a phone, the controls stay
  in place when selecting the longer stamp. No bonus for guessing fast.
- Rechecked 38 routes and additional interactions with automated
  accessibility checks at 390 and 1440 px. No reported violations in
  these scans. Rechecked heading, label and button overflow in Chromium
  and WebKit, including text enlargement to 200% and tablet widths.
  With the atlas downloaded, 19 routes opened offline in an isolated
  browser profile without a missing image. A live Pages update from
  `c7f1d96` to `1899ecb` retained a METAR setting and a virga prediction
  after a reload without a network connection.
- Wind: checked all eight directions, touch, drag, cancellation, keyboard,
  reversal, and independent settings for three cloud levels. After confusing
  the two directions on duty, practised in Warstwy and returned to the
  same marked reading. Checked the six source lists and three hazard links.
- Journal: an ephemeral WebKit profile rejected IndexedDB photo Blobs.
  Verified byte-for-byte export, deletion and reimport with both the original
  and fallback storage paths, including the note and favourite. Unit tests
  cover mixed formats, migration, quota failure and transaction rollback.
  A private window is still temporary. A text draft excludes photos and IDs.
  Checked immediate close and reopen, automatic text recovery, an old draft
  versus the field guide, a rejected draft write and comparing two notes.
  Rechecked four journal states at nine widths and three text sizes in each
  engine. No automated accessibility violations reported in those states.
- After downloading the atlas, tested 47 routes offline in a separate
  Chromium profile. The simulated upgrade from `6e38d4c` preserved a
  favourite, its note, its photograph and all 30 atlas images in Chromium
  and persistent WebKit. Used a disconnected loopback test server for
  WebKit; no system network change.
- Interrupted the first offline installation on a second local origin with
  an HTTP 503. Previously an Atlas download could wait indefinitely for
  a registration that no longer existed. Retrying now fetches all 30 photos
  without a page refresh. Verified the count again after an offline reload
  in Chromium and persistent WebKit, in the same suite as upgrades from
  `9530d07` and `73438a8`. A separate Pages test covered 47 offline routes
  on `73438a8` after the opt-in download.
- Interrupted one photograph after shell installation in Chromium. A
  focus event did not mask the error; the count stayed at 17/30 before
  retry and reached 30/30 on retry and the next offline visit.
- Keyboard-only route through a solo shift, three corrections and five
  stamps: 219 tab stops before, 108 after grouping the choices, with
  36 arrow presses to choose codes and stamps on that same route.
  These are navigation counts, not a time or learning outcome measure.
  Reached 7/7, 3/3 and 5/5 without pointer input in Chromium and WebKit
  (Option-Tab for the macOS WebKit test). Checked visible focus, wrap,
  Home/End, independent groups, reload and explicit submission. Rechecked
  taps and six exercise states with automated accessibility scans in
  each engine and label widths at seven sizes with up to 200% text.
- Local preflight: 1,025 node tests passed, one packaged-app-only check
  skipped; nine lessons, 88 source URLs, root and Pages builds passed.
  No voice feature or web photo classification added. Native-only inference,
  camera behaviour, real-life identification accuracy and operational
  meteorology are outside these tests.

## 2026-09-06: Daily Exercise Answer

- The answer-specific training button is absent until explicit reveal, and
  disappears again on hide. Photo alt text and captions do not name the genus.
- The actual-render regression fails before and passes after the fix. All280
  JS tests, nine lesson audits and61 source links pass. Root and Pages builds
  each pass42 route/viewport visits plus the complete functional browser suite,
  including reveal/hide and following the training action. No JS/CSP errors.
- Inspected the concealed daily card and desktop home: approved identity and
  layout are retained. No native model or Apple release was changed.
- The owner's previous root upload matches all81 public files; fresh-profile
  offline navigation and30 downloaded atlas photos pass. This new exercise
  patch requires a separate root upload. See `daily-answer-qa.md` in task0042.

## 2026-09-06: Dialog Keyboard Patch, Not Yet Published

- Reproduced focus escaping behind newly opened onboarding/photo dialogs on
  Shift+Tab. The shared handler now enters the first/last control correctly
  from the container or after lost focus. No visual redesign or copy change.
- Chromium and WebKit each pass 28 focused checks across 390/1440 widths,
  including nested atlas sources, Escape, trigger focus and scroll restoration.
  Inspected the before/final wide photo screenshots; focus is now inside.
- All 273 app tests, nine lesson audits, repeated photo fixture workflow,
  production build and full production browser harness pass. No JS/CSP errors.
- This patch is not yet in the Apple 1.2 submission or live website. It does not
  certify native VoiceOver, physical cameras, large text or model accuracy.
  Evidence: `lore/1-tasks/active/0042_FEATURE_recognition-first-v4/dialog-focus-qa.md`.

## 2026-09-05: Recognition-First V4 In Progress

- Approved pink/olive/violet, Romie/Roobert, felt artwork and licensed atlas
  photos remain. New photo proposals use numbered targets, not framing sliders;
  users can point at a missed region and retain the original photo. Targets
  indicate analysis areas, not exact cloud outlines or confirmed cloud types.
- Five phone simulator flows and one final iPad rotation flow pass. Inspected
  native proposal, photo/atlas comparison, collection, lesson-resume and tablet
  screenshots. Landscape visual evidence uses full-screen XCTest capture;
  earlier application-only attachments were cropped and are not accepted.
- All ten monographs, thirty photo comments and 49 terms pass 354 browser
  card/viewport checks across native-layout and WWW at 320, 390 and 1100 pixels.
  Photo recall still conceals the explanation until requested. WMO origin names
  and selected scientific errors are corrected with reviewable sources.
- All nine complete lessons pass content audits and 156 chapter/viewport checks
  per browser variant. A last-chapter/shorter-lesson blank-screen regression is
  fixed and tested; saved chapter navigation also passes native relaunch.
- 270 JavaScript tests and production WWW flows with deployment CSP pass.
  Final Apple development builds use `index-Da02l6Kr.js`. The full phone suite
  predates the final atlas copy; final iPad and browser checks include it.
- Current Mac runtime/file picker, physical cameras, VoiceOver and large-text
  acceptance are still outstanding. A simulator or ad-hoc build is not a store
  release. Recognition accuracy/precision still fail the release gate; neither
  the copy edit nor segmentation quality is a classifier-accuracy improvement.
- Full evidence and residual warnings:
  `lore/1-tasks/active/0042_FEATURE_recognition-first-v4/native-and-copy-qa.md`.

## 2026-09-03: iPad And Mac Implementation

- Universal iPhone/iPad target, scene lifecycle, iPad orientations and indirect
  input. Catalyst uses a 760 x 600 minimum window. Native views gain a two-column
  home and a sidebar from 1100 CSS pixels. Command-1 through Command-7 preserve
  text editing and modal focus. The approved identity and lessons remain.
- Official Capacitor 8.4.1 binary frameworks lack Catalyst. Its pinned official
  source builds arm64/x86_64 frameworks in an isolated generated Mac project,
  leaving the iPhone dependency graph and installed npm packages untouched.
- Five iPad simulator tests pass: report distinction, tools, privacy, real photo
  picker/local model/persistent observations, and orientation/route continuity.
  Two iPhone simulator regression tests pass. Physical iPad camera acceptance
  and hardware-specific release checks remain in task 0035.
- 184 Node tests and nine lesson audits pass. Browser checks pass 42 viewport/
  route combinations and keyboard behavior. The full native-layout browser
  flow passes against an isolated production build: backup round trip, report
  timelines, wind vectors, map controls and all lessons.
- Two development-server runs timed out at different routes with no JS errors;
  failures remain recorded. The successful production run avoids development
  transforms. Later the exec/apply_patch service hit EMFILE; an independent
  Node runtime completed work without changing SSH or Remote. This does not
  prove the earlier timeout cause.
- Initial iPad tests exposed translated/overlapping header hit targets and a
  tablet mastery-grid overflow; fixed. The rotation test also needed to close
  the atlas dialog before navigating. Assertions were not weakened.
- Real arm64 Mac testing verifies launch, image import, Core ML, observation
  save/edit/relaunch, lesson answers, keyboard navigation, TAF classification
  and the postcard sharing panel. No photo or message was sent externally.
  One clearly labeled atlas-fixture observation remains in the local test app.
- Mac backup export uses a Save panel. The resulting 233955-byte JSON passes
  the normal parser; native import displays successful restoration and keeps
  exactly one entry, without overwriting it. The selected original still exists.
  Native JSON import follows the image-picker pattern; it replaced a stalled
  WebKit input during QA, not a proven WebKit-wide defect.
- Evidence: ignored `build/apple-workspace-qa/`,
  `build/apple-field-production-qa/`, `build/ipad-final-tests.xcresult`,
  `build/ipad-final-attachments/`, `build/iphone-regression-tests.xcresult`
  and `build/chmurnik-macos-qa-backup.json`.
- Ad-hoc Mac builds and unsigned iOS archives are not App Store releases.
  No Apple account, DNS, hosting or social account changed in this task.
- Final Release device archive rebuilt successfully after the last native
  import changes. UIDeviceFamily is 1,2; iPad icons/orientations and final
  index-Bl612cgV.js are present. All three handoff ZIPs pass CRC; paths and
  SHA-256 values are recorded in completed task 0034. A fresh 184-test run
  and nine-module lesson audit pass. A redundant Node-REPL test run timed
  out and is not counted as successful. Mac runtime tested the final import
  handler; the broad browser/simulator suites precede that narrow change.

## 2026-09-03: Browser Launch And Social V3

- Owner requested complete LinkedIn and Facebook posts centered on
  `https://chmurnik.cloud/`, while keeping the accepted fast iPhone Stories.
  Both posts retain the family origin, exact METAR/TAF explanation, atlas,
  lessons, independent Windy workshop and apparent-wind simulation. Browser
  access is primary; App Store remains an additional option. No live Windy
  integration, measured wind or native photo recognition on WWW is claimed.
- All ten MP4s, twenty Story/carousel JPGs, approved Story copy, Instagram
  caption and ten-page LinkedIn PDF are byte-for-byte unchanged. Only the
  Facebook artwork was rerendered, with the domain and browser/iPhone footer.
  Exact-copy OCR passes for all 49 decoded film shots and 21 final JPGs.
- The web learning home keeps its shortcuts and receives a compact App Store
  note below them, not a new blog or a replacement landing page. The note is
  excluded from the native layout. Static canonical/Open Graph metadata and
  a 1200 x 630 JPEG use the existing fonts, palette and felt artwork. Both new
  images and desktop/mobile home captures were inspected.
- All 182 Node tests, nine lesson audits, 58 provenance links, root and Pages
  builds and the complete root-production browser flow pass. The V3 gallery
  passes 320/390/1440 layouts, 38 media/archive hashes, ten video decoding,
  seeking and playback checks, complete text, ZIP/PDF downloads and simulated
  file sharing. The original launch gallery also passes regression checks.
- Caption TXT downloads now use the same revision as the manifest and media.
  Six ZIPs are rebuilt from canonical full captions; archive contents and
  hashes are tested. Gallery revision is `20260903-web-v3`; film edit stays V2.
- The initial live domain inspection found an older August 23 build. A
  separate root-hosting release is prepared under ignored
  `build/domain-20260903/site/` and
  `release/chmurnik-cyberfolks-20260903-web-v3.zip`. It must not be confused
  with the `/chmurnik/` Pages build. Hosting authentication and actual public
  deployment are verified separately; local build success is not publication.
- Evidence: ignored `build/domain-20260903/qa/`,
  `build/social-full/qa/` and `build/social-full/promo/copy-audit.json`.
  No social account posting, physical-device acceptance or DSA change made.

### Publication Verification

- Commit `a1f824e` is live on Pages; workflow `33692193674` completed
  successfully. The public V3 gallery passes the entire media, archive,
  complete-copy and browser-interaction suite. The full public application
  flow also passes, including the pasted METAR/TAF reader and new launch note.
- Both older galleries pass regression checks. The separate native-layout
  browser run passes all application flows and verifies the launch note is
  absent there; this is not a new iOS binary or physical-device acceptance.
- The live apex domain still returns `index-DeD26LFn.js`, Last-Modified
  August 23, with no Open Graph image. Opening `/#/practice/metar` returns
  the old home rather than the new report reader. Publication of the WWW-first
  feed posts should wait for the actual root-hosting upload, not just Pages.
- The root ZIP passed every CRC test. Its SHA-256 is
  `cd3858fd4922eb48d72d43f4d9ed1473f4d1f87cc03940826a982214419ee375`.
  Hosting SSH responds but rejects the existing key. The legitimate panel
  login remains behind the owner's iCloud verification. No password reset,
  access-key creation, DNS change or hosting-file modification was performed.
- Public evidence is in ignored `build/social-full/qa-live/` and
  `build/domain-20260903/pages-live-qa/`; native-layout evidence is in
  `build/domain-20260903/native-layout-qa/`.

## 2026-09-02: Fast Social Edit V2

- The owner rejected the first ten-film edit as too slow and found approved
  text missing from visible frames. Earlier checks of caption events were
  insufficient to establish the final viewing experience. The reading-time
  pacing below is superseded by this correction, not treated as accepted.
- All ten films are now 6-8 seconds, with 49 shots overall and 4-6 shots per
  film. Genuine captured app pixels are edited into action-led cuts and
  close-ups. Four reading cards become product montages; no soundtrack is
  added. Original typography, colors, licensed photos and training limits stay.
- Every approved lead, body sentence and final CTA is composited on every
  frame. Changing underlines emphasize words without replacing them. Exact
  DOM-copy and line-bound checks pass; all body copy fits at 38 px. The full
  METAR-observation / TAF-forecast paragraph is present throughout Story 05.
- Every shot midpoint was decoded from the final H.264 and visually reviewed.
  Vision OCR checks 49 decoded shots plus all 21 JPGs against canonical copy.
  Joined words and Cyrillic look-alike OCR output were inspected and handled
  without relaxing missing-word thresholds or changing approved text.
- Explicit sRGB input and Rec.709 video metadata correct a gamma shift found
  during QA. Decoded background samples are within five RGB levels of the
  source palette. Video dimensions, 30 fps, duration and absent audio pass.
- All 179 Node tests, nine lesson audits, Pages production build, full app
  flow and both older galleries pass. The corrected gallery passes at
  320/390/1440 px, including 38 media/archive hashes, ten decode/seek/end
  checks, seven ZIP/PDF downloads, complete captions and ten sticker links.
- The unchanged ten-page LinkedIn PDF was rechecked for every approved
  visible character, embedded fonts, source and App Store links and rendered
  again. Existing carousel and Facebook exports retain their full copy.
- Six archives were rebuilt. The full pack is about 51 MB. Gallery, manifest,
  MP4, share and archive URLs use revision `20260903-fast-v2` to avoid cached
  slow media. Physical iPhone sharing and Instagram uploads remain untested.
- Evidence: `social/2026-09-03-full/captures/promo-edit.json`, its manifest,
  and ignored `build/social-full/promo/copy-audit.json`, `sheets/`, `qa/`.

Result: V2 technical and content checks pass; creative acceptance stays with
the owner. No app behavior or social account was changed.

## 2026-09-02: Complete Ten-Part Social Package

- The owner approved the entire ten-part copy before production and requested
  an Instagram carousel, LinkedIn and Facebook package from that narrative.
  The latest pilot wording, all approved sentences and practical romantic
  tone are preserved. Canonical copy: `social/2026-09-03-full/copy.mjs`.
- Original Romie/Roobert, wordmark, pink/olive/violet/cream and felt identity
  remain intact. Atlas photographs are genuine and retain visible credit,
  license/source links and a complete downloadable attribution inventory.
- Twenty-one JPGs were inspected at 1080 x 1920 or 1080 x 1350. Font,
  geometry and safe-area assertions pass. The ten Story sticker rectangles
  remain blank at x=240, y=1510, w=600, h=120.
- Ten silent H.264 Stories run at 30 fps: six real interactive walkthroughs
  and four reading-time cards. Genuine taps, swipes, form input, feedback
  and slider changes are recorded continuously; narrative is outside the app.
  Atlas, a lesson excerpt, METAR parsing, cloud-base interpretation, terrain
  height and apparent wind are demonstrated. No course completion is claimed.
- Visual QA found and corrected two framing issues and a recording gesture:
  lesson feedback and both pressure/ground lines now remain visible; vertical
  wind-demo swipes use the gutter instead of changing a range control. Final
  sailing values are verified after the return swipe, with true wind unchanged.
- All ten PDF pages were structurally checked, rendered by Poppler and
  inspected. Full approved text, self-contained font glyphs, clickable photo
  source and final App Store link are present. PDF is static, not a video.
- The new gallery passes 320/390/1440 px checks. All 38 media/archive hashes,
  ten video decode/seek/end-playback checks, complete copy, ten sticker links,
  clipboard fallback and seven ZIP/PDF downloads pass. Browser File Sharing
  is simulated; physical iPhone sharing and platform uploads are not claimed.
- All 178 Node tests, nine lesson audits, Pages build, both older galleries
  and the complete production app flow pass. Only a QA onboarding timing
  race was adjusted; no app behavior, lesson or embedded iOS asset changed.
- The complete gallery lives at `/premiera/historia/`. Older pack links remain
  available. Captures/provenance and the hashed manifest are committed;
  private analytics and working frames remain excluded from publication.
- Local evidence: `build/social-full/qa/`, `build/social-full/pdf/`,
  `build/social-full/sheets/`, `build/social-full/app-qa/`.

Historical result: initial technical checks passed, but owner review rejected
the video pacing and text presentation. The V2 correction above supersedes it.

## 2026-09-02: Origin-Story Social Pack

- Owner requested five Stories for September 3 and explicitly approved the
  existing `/premiera/` download-gallery format. The dated addition preserves
  the original pack, app UI, selected mobile design and embedded iOS assets.
- Source of truth: the approved Romie/Roobert, pink/olive/violet/cream and felt
  identity, authentic store screenshots, and the owner's first-person origin.
  No relative's name, exact relationship, trip location or PPL completion added.
- All five 1080 x 1920 JPGs inspected; deterministic font/bounds checks pass.
  Each reserves x=240, y=1510, w=600, h=120 for an actual Instagram Link sticker.
  All headlines, credits and training caveats remain outside that area.
- The TAF screenshot is explicitly labeled as TAF alongside METAR training.
  Windy remains an independent educational exercise; no live data or physical
  wind measurement is claimed. The Cirrus photo retains its visible license.
- Both H.264 MP4s use genuine workshop controls, 30 fps, no audio, 12/10.6 s.
  AVFoundation decodes the final frames; Chromium plays, seeks and verifies
  distinct start/middle/end states. These are not physical iPhone recordings.
- Gallery QA at 320/390/1440 px passes with no overflow/page errors. All JPG,
  MP4 and ZIP hashes match. Caption/clipboard fallback and all sticker links
  pass; JPEG/MP4 File Sharing is simulated, not native-device certification.
- Existing launch-gallery regression passes. Complete production app routes,
  collection, backup, METAR/TAF, training, wind and maps still pass. All 169 Node
  tests and nine lesson audits pass. No app feature or lesson was changed.
- Local evidence: `build/social-2026-09-03/qa/`, `build/field-ui-qa/`.
  Export sources/hashes: `social/2026-09-03/`. No private analytics published.

Result: media/gallery checks passed; Instagram posting stays with the owner.

## 2026-08-26: App Store Release Candidate

- Candidate: `1.0 (20260826214336)`, task 0033. Approved felt artwork,
  authentic cloud photography, Romie/Roobert and pink/olive/violet identity
  are preserved; this is release hardening, not a visual redesign.
- Added readable in-app and standalone help/privacy information. Public
  routes passed at 320, 390 and 1440 px, including production CSP.
- Fixed native date-filter overflow, scrolled content beneath the clock and
  a legacy `field-method` class collision. New workshop disclosures use
  `field-disclosure`; the existing observer panel is unchanged.
- Reviewed five actual Release screenshots at 1320 x 2868 from an isolated
  iPhone 17 Pro Max / iOS 26.5 simulator. Evidence and SHA-256 hashes:
  `design/app-store/screenshots/`. Screens are unretouched, opaque sRGB PNGs.
- The screenshots show Today, a real saved photo/hypothesis, the Cirrus
  monograph, apparent-wind controls and the KLVM TAF timeline. Model results
  are genuine and uncertain; no fictitious weather or marketing UI is added.
- Full XCTest run `build/app-store-ui-13.xcresult` passed all four cases.
  Native library selection, the real model, two saves and relaunch persistence
  passed. A real library-to-vault file-boundary bug was fixed without loosening
  the native path guard. Nine stored test JPEGs have no source GPS/capture EXIF.
- 162 Node tests, nine lesson audits and 58 source links passed. The complete
  root-production browser flow has no page errors or CSP violations; this
  includes collection backup/edit/share/delete, reader and training flows.
- Archive signature and all 80 embedded web files were verified. Upload to
  Apple succeeded. No physical-camera, low-storage or VoiceOver pass is
  inferred from the simulator. Device acceptance remains open in 0032/0033.
- Live GitHub Pages passed the complete public-browser flow after deployment
  of 6497e51. Apple subsequently reports all five screenshots COMPLETE with
  matching source checksums, dimensions and order. No public App Store release
  or external TestFlight promotion was performed.

## 2026-08-26: METAR / TAF Reader

- User-approved extension: recognize copied TAF without a heading, explain
  observation versus forecast, and make forecast periods interactive.
- Visual identity remains the approved pink/olive/violet, Romie/Roobert and
  restrained outlined controls. No cloud photographs or artwork changed.
- Inspected production captures in `design/qa/2026-08-26-taf/`: mobile
  probability detail and desktop timeline. Selected periods use both a visible
  outline and `aria-pressed`; temporary/probability periods have dashed markers.
- The user's exact KLVM input selects TAF, preserves four separate groups,
  shows 25 kt / gusts 40 kt only within PROB30, and has no fake observed
  temperature, pressure, or current crosswind. FM and PROB groups can be selected.
- Eight METAR/TAF scenarios now teach type, probability, FM and BECMG alongside
  the existing four cases. Incorrect answers can be replayed independently.
- Full browser flow passed in development, native-layout mode, and production
  at `/` and `/chmurnik/`, with production CSP and no page errors. Existing
  collection, backup, map, wind, atlas, all nine lessons and source routes pass.
- 320, 390 and 1440 px layouts passed overflow/control checks. Native-layout
  QA is a browser rendering, not a physical-device or new TestFlight test.
- 154 unit tests, nine lesson checks and 58 primary/provenance link checks pass.
- Scope: common TAF groups up to 30 hours; no live retrieval or operational
  clearance. Unsupported groups remain visible or stop an ambiguous timeline.
- iOS follow-up: signed archive `1.0 (20260826193304)`, SDK iOS 26.5,
  passed system signature validation and all 78 embedded web files matched
  the tested root build. Apple reports `VALID` and internal `IN_BETA_TESTING`;
  owner access verified. This does not close physical-device acceptance.
- Public App Store readiness was assessed read-only; missing metadata and
  owner/device checks are recorded in `design/app-store-readiness-2026-08-26.md`.

## 2026-08-26: iOS-First Field Companion

- Selected identity: `design/approved/chmurnik-mobile-density-v1.png`.
- Approved interaction direction: `design/ios-next-2026-08-26.md`, task 0032.
- Current captures: `design/qa/2026-08-26-field-companion/`.
- Evidence: isolated headless Brave, iOS-layout mode at 390 x 844 and
  320 x 740; web desktop at 1440 x 1000. These are not hardware-camera tests.
- Production web checks used both `/` and `/chmurnik/` with the actual
  `public/.htaccess` response headers. No page errors or CSP violations.

### Visual Findings

- The three-destination native navigation is an approved departure from
  the original five-destination concept, not a fidelity defect. The website
  keeps all five destinations and all existing lessons.
- The original Romie/Roobert, pink/olive/violet palette, outlined controls,
  licensed cloud photographs, and felt observer object remain in use.
- Home now privileges capture and a private collection. Tool/training tabs
  put controls ahead of lengthy explanation. Sources remain one tap away.
- Fixed default browser button borders in the photo grid, oversized native
  workshop headings, overly small compass labels, and wrapping source actions.
- Interactive controls remain within the viewport at 320 px. Disclosure
  sections preserve detailed scientific explanations without flattening lessons.
- Reference and current viewport images were inspected directly. A combined
  pixel-match board is not applicable to the explicitly approved navigation change.

### Functional Evidence

- Persistent photo, edit, favorite, postcard preview, export, delete and
  backup restoration passed through visible controls.
- METAR variable wind never creates a precise crosswind; missing sky data
  never becomes an absent ceiling. Wind from-direction and north references
  stay explicit. Calm air has no fabricated wind arrow.
- Twelve synthetic cases have unique answers, feedback, and retry paths.
  A wrong-answer round followed by retrying only the missed case passed.
- Two repeated photo-fixture cycles preserve the whole frame and model
  hypothesis while leaving user confirmation empty after reload.

### Remaining Acceptance

Physical iPhone camera, permission changes, backgrounding, real low storage,
VoiceOver, large text, and sunlight checks remain unverified. Internal beta
preparation is allowed; external promotion awaits that acceptance.

Current result: automated layout/function gates passed; physical acceptance open.

## Historical QA: Compact Guided Experience (2026-06-21)

- Source visual truth path: `design/approved/chmurnik-mobile-density-v1.png`
- Implementation screenshot path: `design/qa/2026-06-21-compact-guided/08-home-ios.png`
- Viewport: iPhone 17 simulator, 402 x 874 CSS px at 3x density
- State: native iOS home, first-run onboarding completed
- Full-view comparison evidence: `design/qa/2026-06-21-compact-guided/14-home-comparison.png`
- Focused region comparison evidence: not needed; the 2420 x 2622 combined comparison keeps the wordmark, typography, hero crop, action grid, guide object, and bottom navigation legible at inspection scale.

**Findings**
- No actionable P0, P1, or P2 mismatches remain.
- [P3] The production CTA is intentionally narrower than the concept CTA.
  Location: Home / `.hero-actions`.
  Evidence: the source uses a nearly full-width button; the implementation uses a compact intrinsic-width button.
  Impact: none to task completion; it gives the still life and title more air and matches the user's request for less oversized UI.
  Fix: none planned; classified as an intentional density improvement.
- [P3] The production guide area includes a second contextual recognition card.
  Location: Home / `.home-guidance-row`.
  Evidence: the source shows only the onboarding guide; the implementation adds “Sprawdź się” beside it.
  Impact: preserves access to recognition after removing Test from the primary five-item navigation.
  Fix: none planned; required by the navigation decision.

**Required Fidelity Surfaces**
- Fonts and typography: Romie is used for display text and Roobert for UI/body text. Weight, line height, wrapping, and scientific-name no-break behavior remain intact. The rendered title is slightly smaller than the concept by design and fits without collision.
- Spacing and layout rhythm: the home hierarchy, still-life crop, three-column action grid, guidance row, and five-item navigation fit inside the first iPhone viewport. Subpage headers are shorter; Layers and lessons expose their first action without ceremonial scrolling.
- Colors and visual tokens: production uses the approved pink `#ffe1eb`, olive `#6d6435`, violet action color, ivory surfaces, and restrained blue only for functional educational panels.
- Image quality and asset fidelity: the existing felt atmosphere still life remains sharp and correctly cropped. The new observer guide is a project-bound generated raster asset with AVIF/WebP delivery. Real cloud photography remains exclusive to atlas, comparison, recognition, and evidence contexts.
- Copy and content: home promise and labels match the approved direction. Onboarding copy explicitly distinguishes explanatory felt models from photographic cloud evidence.

**Patches Made Since Previous QA Pass**
- Replaced the six-item mobile navigation with five primary destinations and contextual recognition access.
- Rebuilt Home around one CTA, a compact felt still life, three destinations, and the observer guide object.
- Added optional, skippable, replayable four-step onboarding with local persistence.
- Fixed a native-only `onSources` render error found during simulator QA.
- Deferred first-run onboarding until after the first application paint.
- Moved the Windy workbench ahead of its reading protocol on mobile.
- Collapsed lesson timing and objectives behind a compact disclosure on mobile.
- Shortened native subpage headers while preserving the CHMURNIK wordmark.
- Updated PWA colors, offline cache contents, and cache version.

**Implementation Checklist**
- [x] Source and implementation compared in one combined image.
- [x] Home, onboarding, Layers, Observer, and lesson entry checked on iOS.
- [x] Fonts, spacing, colors, image quality, copy, navigation, and responsive hierarchy checked.
- [x] P0/P1/P2 findings fixed and recaptured.

**Follow-up Polish**
- Consider code splitting the largest educational workshops in a later performance-only task; it is not a visual or functional release blocker.

final result: passed

## Offline Preservation Patch (2026-09-06)

No redesign or copy change. The existing wordmark and italic WOFF2 are now
available after an offline update. Inspected the full WebKit observation and
Chromium mobile/desktop home captures in `build/v4-offline-preservation-webkit/`
and `build/v4-offline-preservation-field-ui/`. Approved palette, real atlas
photography, typography and navigation are retained. Full browser checks pass
without horizontal overflow or candidate runtime/CSP errors. Physical-device
accessibility limits remain unchanged. Details: active Lore0042,
`offline-upgrade-preservation.md`.

## 2026-12-15 · Pages atlas in Polish and English

The felt plates remain separate from observation photos. For WMO Table 1,
14 existing plates and 15 new AI-assisted illustrations cover 29 pairs.
Examples of arrangement and transparency reuse the atlas detail panels.
On the local preview at 390 px, all 29 sheets per language opened with
loaded main images, nonempty alternative text and no horizontal document
overflow. Checked the Polish Sc cas marker, term dialog, comparison and
language links, plus the two versions of the introductory exercise.
Added a compact side-by-side reference above the mobile comparison and
moved the guide link above the main atlas plate after the first pass.
Expert review of drawings, physical-device VoiceOver and review of all
English learning material remain open. No Apple or public-site update.

## 2026-12-15 · Field clues and interactive weather

The two previews use the original felt images, shared charts and labelled
controls. Checked default answers on all eight routes in Polish (390 px)
and English (335 px). Changing a slider cleared feedback and no document
overflow was observed. Rechecked the radar follow-up, Polish and English
session separation, a following wind, changes to the lower cloud layer,
a TAF boundary and search links. Nimbostratus origin selection is optional.
The radar frames are schematic training data. No live reports or navigation.
