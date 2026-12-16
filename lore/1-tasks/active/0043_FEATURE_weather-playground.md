---
id: "0043"
title: "Build an isolated weather playground for owner review"
type: FEATURE
status: active
related_adr: []
related_tasks: ["0042", "0005", "0014"]
tags: ["education", "preview", "github-pages"]
history:
  - date: "2026-09-08"
    status: active
    who: codex
    note: Owner approved the weather-learning plan and authorized the two-experiment Pages prototype.
---

# Weather Playground Preview

## Two Social Themes, 15 September 2026

Owner delegated theme selection and complete production while away: exactly
two themes, ten static Stories each, Instagram covers forming a larger image,
and the established full platform pack. This pack-specific delegation replaces
the earlier repeated copy-approval stop. Themes: what clouds reveal about air,
and coastal breeze/wind/fog. No app/model change or social-account publication.

Four native ImageGen workers each produced three disjoint artworks and were
closed immediately after completion: Gibbs (cloud panorama/process/light),
Mill (atlas/horizon/comparison), Carver (coast panorama/breeze/fog), Lagrange
(dew/sailboat/learning). Coordinator owns full copy, exact fonts, two shared
panorama canvases, exports, gallery, archive verification and publication.
Total agents including coordinator: five. Twelve distinct new source images,
not twenty different motifs. Source art and generation receipts are preserved.

Instagram profile inspection was denied by automatic review because broad
origin access could expose private signed-in data. No alternate surface or
indirect account access was used. Grid previews are projects for 3:4, not
screenshots or confirmed account-specific cropping. Each theme has three
self-contained carousels, published right/middle/left to complete one row.
All twenty story texts and every platform caption remain available together.
Further QA and actual deployment receipts belong in the campaign README.

## Group Outreach, 14 September 2026

Owner requested respectful first-person posts for aviation and other Facebook
groups, with a PS seeking experienced cloud identifiers for the existing
33-photo review panel. Work is scoped to social materials and the permanent
Pages gallery. No app/model change, Apple upload, CyberFolks update or Facebook
publication is authorized by this request. See social/2026-09-14-grupy/README.md.

Four group URLs have direct public-page evidence with explicit uncertainty
about incomplete rules; the weather variant has no falsely verified recipient.
Later browser access to Google/Facebook was denied by automatic review and was
not bypassed. From plan: tailored copy, origin and opt-in expert PS. Emerged:
reuse five byte-identical approved PNGs rather than generate before copy review.
The gallery and ZIPs preserve every full post, instruction and source note.
Verification and publication receipts follow in the campaign README.

## Scope

Implement the first two approved experiments: coastal differential heating /
breeze, and lifted-parcel cloud formation. Provide free exploration, guided
prediction / observation / explanation, and saved A/B comparisons. Existing
lessons are linked rather than duplicated. This is an experimental workshop,
not a completed new multi-chapter course or an operational weather forecast.

## Acceptance Criteria

- [x] Two functional, source-backed simulations with visible assumptions.
- [x] Responsive, accessible Polish controls and existing CHMURNIK identity.
- [x] No concealed answers leak before an explicit attempt / reveal.
- [x] A/B comparison preserves the actual inputs and supports replay.
- [x] Deterministic model / persistence tests and browser checks pass.
- [x] Isolated GitHub Pages URL works publicly on phone and desktop layouts.
- [x] No change to chmurnik.cloud, Apple assets/releases, photo ML or production navigation.

## Design Decisions

### From Plan

1. Preserve four compact native tabs, direct tools and full lessons.
2. Keep the preview separate until owner acceptance; no fifth production tab.
3. Use physical conditions as inputs, not a decorative cloud / rain switch.
4. No audio, paid API, camera access or photo-review dependency.

### Emerged

5. Separate Vite entry/config and output directory; production build never
   imports the preview. A Pages-only workflow step copies its output.
6. Use a pedagogical periodic temperature cycle for the breeze, not a numerical
   forecast. Only show qualitative circulation strength; no invented m/s.
7. Forced parcel lifting and approximate condensation height do not diagnose
   natural buoyancy, cloud genus, rainfall or storm risk.

## Verification / Worklog

Started from clean e5ec93e on isolated branch codex/weather-preview. Existing
native hotfix release remains separate; no Apple action belongs to this task.

Two new felt illustrations accompany live model overlays. No decorative art
is presented as a real cloud photograph. Mobile keeps the experiment visible
while editing conditions. Saved trials and follow-up explanations are hidden
during prediction so prior results cannot reveal the answer.

Local checks: 305 tests pass; all nine existing lessons pass their audit;
separate preview and isolated production-regression builds succeed. Browser
checks cover both guided paths, wrong and correct predictions, night reversal,
zero contrast, dry high LCL, keyboard controls, play/pause, persisted A/B
restore, 320/390/820/1440 px layouts. See design/weather-preview-20260908/QA.md.

The permanent social library contains a new weather campaign with complete
five-story/carousel copy and Instagram, Facebook, LinkedIn posts. Owner copy
approval was requested; final social PNG/PDF rendering remains pending.
Nothing was posted to social accounts. No secrets or reviewer photos included.

Published through isolated cherry-pick b8ce2cf on Pages main, CI run
34256367367 succeeded. Public preview, library, weather campaign and text ZIP
return HTTP 200; browser interactions and fonts/artwork verified. Pages branch
runs 300 tests (the local branch additionally includes five native/reviewer
regressions, intentionally not shipped in this preview-only commit).

Root Pages HTML SHA256 before/after:
54a6bdd98c455f3a8bba89601a173afec43e322c3e5f8762ec86934768af5283.
chmurnik.cloud HTML SHA256 before/after:
4c44955a6c159492fb67de3bbaeef204242000aecd8dcd430877c0d3511bfd57.
Public mobile check found long URLs overflowing social-post text; the gallery
now wraps them and shows fallback text while branded fonts load.

Task remains active for owner review and social copy approval; do not continue
to native integration or production domain without that acceptance.

## Future Work

### Latest Goal: Complete And Release Autonomously

Implementation checkpoint 2026-09-09: all fourteen workshops are routed to
the rebuilt guided/transfer experiences and bundled into root, Pages and
Capacitor outputs. Final Node run: 925 passed, none skipped; nine lesson
audits and 61 source-link checks passed. Parent browser checks cover new
wind evidence/persistence and general METAR feedback, plus all fourteen
initial views at 320/390 px. Mac final development-signed QA bundle matches
all 132 root dist files; Computer Use route round trips passed for all
fourteen, and cloud prediction/action/evidence/lesson return passed.
Native iPhone full-catalogue test remains in progress after fixing a test-only
scroll limit. Mac XCTest automation initialization failed; it is not a pass.
No Apple upload and no CyberFolks deployment at this checkpoint. Four agents
and detailed roles/evidence/limits: design/workshop-expansion-20260909/verification.md.

The owner is leaving for meetings and explicitly approves completing all
modules, testing iOS and macOS, then submitting to App Store if tests pass,
and preparing a downloadable CyberFolks archive. No further owner review
stops. This supersedes the earlier Pages-only gate, but not scientific,
regression, privacy, signing or packaged-app QA requirements. An active Codex
goal records this complete objective. Never equate upload with Apple approval.
Keep browser-preview development isolated first; integrate only verified work
into shared/native assets. Do not change host security settings without the
required system approval or bypass test failures to manufacture a release.

- [ ] Complete all workshop improvements and full learning journeys.
- [ ] Verify the built web preview and production integration.
- [ ] Integrate and test packaged iPhone/iPad and Mac Catalyst applications.
- [ ] Submit verified, signed release builds and confirm processing/submission.
- [ ] Build, verify and provide the CyberFolks download package.

### Owner Authorization: Continue All Workshops

On 2026-09-09 the owner said the new pattern is better and explicitly asked
to keep building without requesting acceptance of every workshop. Continue
the entire preview without the previous first-pattern pause. Pages only;
cloud, native, Apple and recognition model remain outside this authorization.
Lead owns eight general activities and integration/browser QA; Bernoulli owns
the new sounding workshop, Kierkegaard turbulence, Maxwell the three foundation
experiments. Four agents total in this implementation round. Preserve older
results and scientific API contracts. Evidence belongs to
`design/workshop-expansion-20260909/`.

### Owner Follow-up: Workshop Quality Audit

Implementation resumed after explicit owner approval on 2026-09-09. Lead
implements a separate storm workshop; Bernoulli repairs five evidence/geometry
scenes and independently checks storm mechanics; Kierkegaard repairs assessment
copy, option patterns and decision locks. Three agents total, no native/cloud
scope expansion. Reports and fresh browser evidence belong in
`design/workshop-rebuild-20260909/`. Prior audit screenshots remain historical.

The new storm route uses three synthetic temperature profiles, continuous
condensation and a bounded illustration of initial thermal response after
release from rest. Three comparative guide trials lead to two new cases with
opposite outcomes. It does not calculate a storm, trajectory, CAPE/CIN or speed.
Predictions, explanations and help are recorded separately, locally only.
Published as 65b23c1 (local 530a421), with the lesson-entry wording follow-up
110507b (local 72724ee). Pages runs 34324140302 and 34324534917 succeeded.
Development tests pass 715/715; the isolated publication tree passes 710/710
(five unrelated native-home/review-portal tests remain development-only).
Nine lesson audits and all three builds pass. Public 390x700 QA confirms the
1500m action, prediction gate, retained wrong prediction, downward response,
14.2/18.8 degree release evidence, explanation and lesson roundtrip. All 14
built routes were checked for artwork/overflow; this is not a complete new
learning-outcome audit of every activity. New public assets are
index-I8vpNQpc.js / index-B3ltBLlx.css. Production HTML is unchanged, SHA256
4c44955a6c159492fb67de3bbaeef204242000aecd8dcd430877c0d3511bfd57.
No domain, Apple or ML release. The local preview server is stopped and browser
viewport reset. Full report, screenshots and limitations are in the folder
above. Owner review of this first complete workshop pattern remains pending;
do not mark the overall expanded-workshop task complete.

On 2026-09-09 the owner rejected the storm experience and requested an audit
of every exercise. The current preview does not meet the workshop-quality
bar. Earlier passing functional checks are not evidence of learning or owner
acceptance. Preserve the historical verification records below, but do not
interpret their completed checkboxes as acceptance of the expanded ALL14 UX.

- [x] Inspect all 14 public activities at 390x700 and 1365x900, operate at
  least one meaningful control in each, and capture 39 fresh screenshots.
- [x] Complete two independent code audits covering 49 guide steps and
  28 assessment cases; combine their findings with browser evidence.
- [x] Save the owner-facing report and explicit limitations in
  `design/workshop-audit-20260909/AUDYT.md`.
- [x] Correct misleading height geometry, hidden task evidence, implementation
  jargon in learner feedback, and assessment answer-pattern leaks.
- [x] Rebuild storm initiation around observable evidence and learner decisions;
  verify one complete pattern for owner review before reuse.
- [ ] Redesign turbulence and sounding around observable evidence and decisions.
- [ ] Improve remaining activities with topic-appropriate observation, data
  interpretation or causal interaction; retain working model relationships.

Confirmed: the height line is offset by its label block, reversing the
1500/1800m relationship on the short mobile scene; Front hides both compared
temperatures; METAR hides its report; Sounding adds wind only in the readout.
Storm is a three-condition AND plus a manually selected stage illustration.
All 28 reason questions have a uniquely longest correct option, and the first
question in all 14 A cases has the correct option in position two. Storm
feedback exposes dry/unstable/lift, helper and possible=false to learners.

The audit used 3 agents total: lead (live browser evidence/synthesis), Bernoulli
(model-to-scene mechanics), Kierkegaard (learning transfer/assessment).
Both delegates completed their reports and were closed. This audit changes
documentation only: no application patch, deployment, new artwork or native
build. Physical-device and learner testing remain unperformed, not passed.
Keep the Pages-only review gate; do not publish to cloud or Apple, or report
these findings as fixes. Necessary evidence must remain beside the current
task, and scientific geometry must not depend on label dimensions.

### Owner Follow-up: Transfer And Focused Mobile Practice

The owner rejected replaying tutorial values as independent practice and the
long mobile card stack. Three research agents reviewed learning transfer,
mobile attention/accessibility, and all fourteen activities. Findings are in
`design/learning-transfer-20260909/`. Keep the existing Pages-only gate.

- [x] Complete three independent research reports and inspect the reported flow.
- [x] Separate walkthrough, free exploration and new-case assessment in the new studio.
- [x] Add and verify two new cases per activity, with decision and reason committed together.
- [x] Preserve first submissions, help and repeated-case status in preview-only storage.
- [x] Verify compact mobile journeys, including legacy experiences and wrong answers.
- [x] Publish the reviewed Pages-only changes and inspect the public result.

Published 2026-09-09 as 7b47c09 (local 5a2527a), Pages run 34298435964
succeeded. Public preview loads index-Cnn3f-O5.js / index-DEHk9hO0.css.
At 390x700 the METAR scene, controls and primary guide action fit the initial
viewport. Its independent case accepts decisions without revealing correctness,
then explains a deliberately wrong ceiling while retaining the correct base,
TAF and principle responses. The committed result survives reload and re-entry
to Sprawdz sie; another case supplies OVC035 instead of FEW015 BKN060.
All fourteen catalog covers load after scrolling with no horizontal overflow.
Production HTML remains SHA256
4c44955a6c159492fb67de3bbaeef204242000aecd8dcd430877c0d3511bfd57.
No CyberFolks, native or Apple deployment. Physical-device and measured learning
effectiveness checks remain unclaimed. Owner acceptance remains outstanding.

The design is source-informed, not evidence that learning outcomes have already
improved. Do not call two successful cases mastery or aviation qualification.

### Owner Follow-up: Distinct Catalog Illustrations

The owner identified repeated cloud covers for wind and METAR and requested
more beautiful, varied artwork across the catalog. Replace the eight newer
mechanism/tool covers with separate tactile editorial scenes. Preserve three
authentic photo covers and three distinct original-experiment covers. Do not
change controls, equations, concealed answers or production deployment gates.

- [x] Audit repeated sources and define topic-specific compositions.
- [x] Generate and inspect eight new optimized cover illustrations.
- [x] Verify all fourteen covers are distinct, mobile crops and lesson entry.
- [x] Publish the scoped Pages-only change and verify public images.

### Owner-Approved Expansion: All Lessons

The owner now authorizes a coherent web learning expansion across all nine
lessons and the wind, METAR, hazards and sounding tools. This supersedes the
earlier two/three-experiment scope, but not the Pages-only publication gate.
No Apple build or chmurnik.cloud deployment before owner acceptance. Keep
existing navigation, lesson resume, real-photo provenance and concealed answers.

- [x] Inspect all lesson chapters and capture current mobile entry flows.
- [x] Match outcomes to authentic comparisons, causal scenes or data reading.
- [x] Implement the expanded preview, with beginner walkthroughs and sources.
- [x] Link all nine lessons and relevant tools to the experiments and back.
- [x] Verify science contracts, concealed answers, keyboard and mobile journeys.
- [x] Publish only reviewed code to Pages and verify the public result.

Priority: METAR, sounding foundations, wind and three distinct hazard scenes;
front lifting and photo/name exercises complete the lesson coverage. Do not
claim this replaces the full lessons or is an operational weather simulator.

Implementation and audit: `design/learning-expansion-20260908/REVIEW.md`.
All 38 new guide steps completed in browser. All 11 exploration views fit at
320/390/844/1365px. METAR chapter-3 round-trip and centered mobile slider focus
verified. Existing learning data, recognition models and native navigation are
unchanged. Independent meteorologist/physical-device checks remain unclaimed.

Published 2026-09-09 as 3589747 plus wording fix c414f01 (local efd8af8 and
be3d4a7). Final Pages run 34284658277 succeeded. The public catalog contains
14 activities, loads all illustrations and uses index-BZVRg1bi.js. Public
observation conceals the name, the 390px sounding action updates the level and
unlocks Next, and the full lesson links to both heights and sounding with a
working return. Production HTML remains byte-identical, SHA256
4c44955a6c159492fb67de3bbaeef204242000aecd8dcd430877c0d3511bfd57.
Owner acceptance is still required before CyberFolks or Apple integration.

### Owner Follow-up: Slider Alignment

The owner clarified that subtle focus shadows are welcome; the defect is the
misaligned/duplicate handle, not the existence of focus styling. Apply this
quality rule to new work without restyling older screens. A 49px cloud in an
implicitly sized grid inside a 40px bordered handle rendered 5.5 CSS px right of
centre. Smaller moon/drop icons fit the grid, explaining the desktop example.
Centre the cloud explicitly, keep pressed scaling around that same centre and
preserve the approved shadows. Reset WebKit appearance and hide only native
thumb painting (not its hit area or semantics) to prevent a second system knob.
The iPhone image showed a white system-style disk, but its exact Safari version
was unavailable. Do not claim physical-device QA.

- [x] Fix the shared slider geometry and record the clarified design rule.
- [x] Verify interactions and focus; see `design/weather-preview-20260908/slider-qa.md`.
- [x] Verify the Pages-only deployment.

Published f31e008 (local 64d251e); Pages run 34276764667 succeeded. Public
browser loads index-BJCXZuug.js / index-wALuUYJK.css. At 390px width the cloud
and handle centres match on both axes, with no horizontal overflow. The guided
500m action updates the range and enables the next step; artwork is loaded.
The sun/time controls were also checked on desktop with zero centre offsets.
Production HTML hash remains
4c44955a6c159492fb67de3bbaeef204242000aecd8dcd430877c0d3511bfd57.
No native release or CyberFolks update. Physical Safari verification remains
unavailable; this is not a claim of testing the owner's specific iPhone.

### Owner Follow-up: Phone Interaction Failure

- [x] Reproduce the reported cloud journey on a short phone viewport.
- [x] Make the parcel directly movable, with equivalent tap/keyboard actions.
- [x] Keep primary actions beside the scene and remove mobile sticky occlusion.
- [x] Recheck all guides, assessment locks and small/landscape layouts.
- [x] Verify the Pages deployment and unchanged production domain.

At 360x640 the old scene showed an inert upward arrow, while the height slider
started at y=683 and the target action at y=767 after opening the workbench.
The sticky illustration compounded the problem during scrolling. This is a
usability failure despite previous zero-overflow checks, not a proven Android
engine-specific defect. Record actual test environments; do not claim WCAG
conformance or physical-device verification based on resized desktop input.
326 Node tests, nine lesson audits and three builds pass. All eleven guide
steps pass browser checks; direct parcel input does not bypass assessment locks.
Six viewport sizes checked, including short portrait and landscape. See
`design/weather-preview-20260908/mobile-qa.md` for evidence and device-test limits.
Published f15d578, Pages run 34274954913 succeeded. Public target action and
artwork verified; preview HTML matches local build. Production HTML hash
remains 4c44955a6c159492fb67de3bbaeef204242000aecd8dcd430877c0d3511bfd57.

### Owner Follow-up: Continuous Interaction

- [x] Replace fog/cloud switches with continuous post-saturation rendering.
- [x] Smooth all three scenes and refine touch/keyboard slider feedback.
- [x] Verify physical boundaries, walkthroughs, reduced motion and responsive UI.
- [x] Publish only the Pages preview and confirm the production domain is unchanged.

NWS radiation-fog guidance supports thickening during further cooling after
saturation. The teaching models do not resolve liquid water content, optical
depth or visibility: opacity and cloud size remain illustrative mappings.
Keep model equations and stored input schema unchanged; animate the scene's
inputs and recalculate its readouts together so labels agree with the image.

Published as 8273d58, Pages run 34270141929 succeeded. Public preview loads
index-D0vP8fei.js / index-Bol4nwQm.css; browser verified new illustrated handles,
guide actions and zero fog at 5.5 degrees cooling before saturation. Landscape
and transparent artwork loaded. Production HTML before/after remains
4c44955a6c159492fb67de3bbaeef204242000aecd8dcd430877c0d3511bfd57.
See design/weather-preview-20260908/motion-qa.md. Owner review still pending;
this is not approval for CyberFolks or native publication.

### Owner Follow-up: Beginner Walkthroughs

- [x] Default progressive walkthrough for each experiment, with observable
  actions and expected effects rather than an unexplained control panel.
- [x] Third experiment: nighttime near-surface cooling and condensation.
- [x] Reciprocal lesson entry / return links, gated to the Pages build only.
- [x] Regression tests, phone / desktop checks, and Pages-only publication.

Published as 8f27230, run 34264573836 succeeded. 315 local tests and all nine
lesson audits passed; public lesson -> experiment -> lesson roundtrip retains
chapter 2 even after switching experiment. See
`design/weather-preview-20260908/tutorial-qa.md`. Production domain unchanged.
Task remains active for owner preview / social-copy acceptance, not for
unsolicited native or CyberFolks deployment.

The owner explicitly requested additional experiments and lesson-to-experiment
discovery. Cloud domain and Apple still require separate acceptance. Preserve
lesson resume state, old A/B records and hidden assessment answers.

Owner acceptance precedes mountain / front / stability scenes and production
lesson/native integration. These remain outside this first prototype.

### Owner follow-up: compare interactions on GitHub Pages

The owner asked to move from one private A/B screen to a playable Pages
comparison. Keep the 1.6 app, production domain, Apple releases and saved
learning progress separate. Use the same materials in the original exercise
and three alternative interactions for the atlas, height, METAR and photo
result. The photo case is a labelled interface fixture, not a new inference.
See `pages-proby/design-qa.md` for the checks and review paths. Selection of
any changes for the main product remains an owner decision.

### Owner follow-up: integrated field prototype, 14 December 2026

The owner asked for a substantial, playable successor on the same Pages
testbed and preferred the published Atlas to the split comparison. Wyprawy
uses the original 1.6 interactive plates as its primary evidence. Each of
three routes moves from a pair of drawings through a marked observation
to two new frames where both the genus and a visible cue matter. Keep
the first attempt separate from practice, with bookmarks and corrections
in a dedicated tab-only notebook. See `pages-proby/teren/design-qa.md`.

The preview lives at `/chmurnik/proby/teren/`. Previous comparison links
remain in place. No production application, native target, model, customer
data, Apple distribution or hosting change is part of this experiment.

### Owner follow-up: full web-only field edition, 14 December 2026

The owner asked for a complete site to try on Pages before considering
iOS, with a second review pass, single-line METAR example where it fits
and felt illustrations. The new `/chmurnik/nowy/` combines five field
journeys with the existing interactive Atlas, course, sky journal, maps,
weather workshops and METAR station. Keep the primary website, both
earlier experiments and their existing learner records separate. Field
results keep the first attempt even after practice. Do not infer cloud
types from uploads on the web.

The new Pages build follows the existing builds and is not part of the
production bundle. See `pages-nowy/design-qa.md` for the owner walkthrough,
before/after checks, installation scope and test limits. No native release
or production-domain rollout is included. Await owner review.

## English field edition, 15 December 2026

Owner requested a review on GitHub Pages before any wider rollout.
The 1.7 web release matches the deployed entry point, main script,
help and privacy documents. App Store Connect reports distribution
of 1.7 on iOS and macOS with Polish listing metadata on both.
The English preview shares illustrations, photographs, the course and
interactions with /nowy/. It has separate browser storage and offline
scope. Local machine translation is supplemented by edited English
copy, terminology and invariant checks. Full editorial and scientific
sign-off remains open. See pages-en/README.md for the review procedure.

### 2026-12-15 · Atlas terminology and English review on Pages

The owner requested all valid genus and species pairs, starting with
Stratocumulus castellanus. A field tester needed to learn how a species
differs from a variety. The two preview builds now share a WMO Table 1
index, 29 sheets, two-way comparisons and a short illustrated lesson with
feedback at #/atlas/gatunki/abc. Keep the 15 generated study plates out
of field-photo assessment and the native classifier. The Pages plugin
does not modify the shipping client or the 1.6 archive.

English review addressed taxonomy, wind, icing, terrain, METAR wording,
search and journal confidence compatibility. Local checks covered the
1,156 app tests, nine modules, the production build and 48 Pages tests.
Keep the English draft separate until accepted. Before production,
review the full English course, separate aviation conventions for ceiling
and vertical visibility, and check language changes with saved work and
native Apple features. No decision yet on the final language selector.

### 2026-12-15 · Field observations and weather exercises for air and water

Keep the name short. The illustrated sheets now show practical differences
between easily confused forms. The optional Nimbostratus example connects
observed evolution to a parent cloud and links to the precipitation radar
exercise. At #/atlas/loty the original pilot cases are joined by eight new
interactive exercises in four tracks. The tab stores only completed IDs,
separately for each preview. The 53 Pages tests include coverage, wind,
TAF windows and storage fallback. Use fictional data for study only.
Await the requested field review and owner acceptance for other platforms.

### 2026-12-16 · English editorial revision and shared weather corrections

The owner asked to proceed with the editorial work while the field
reviewer is unavailable. The release scope remains GitHub Pages in both
languages. Owner acceptance and field review are pending for other
platforms. The choice of automatic language with an optional remembered
override is a prototype recommendation.

The original 10,177-entry English dictionary received an editorial pass.
The bilingual review adapters apply 234 matched corrections across 32
source files, plus changes to specific activities. The Atlas supports
compound WMO names, optional origin, visible cues and two new cases for
each of the eight weather exercises. The reader distinguishes a reported
base, the SERA ceiling, vertical visibility, runway visual range and
prevailing visibility. FAA differences are explained in both languages.
Use the case examples for learning only.

The shared start address follows browser language or an explicit setting.
The previews keep journals, scores and downloads separate. Changing
language can retain a chapter, exercise controls or a report open in this
tab. The new route back from each exercise identifies the exact chapter
without copying a learner's history. Consult pages-en/README.md and the
16 December entries in both QA records for checks and limitations.

### 2026-12-16 · Owner approved the bilingual web and Apple release

The owner authorised the domain and the existing Apple listings while
the field reviewer was unavailable. The release keeps one learning record
per installation. New learners start with the device language. Known older
profiles keep Polish. A PL / EN control saves a preference and a direct
language link applies to the visit. The two Pages previews retain their
own journals and downloads.

Released the same 29 illustrated pairs, practical comparisons and eight
weather exercises in both languages. The training cases use fictional
data. Apple photo recognition remains local with the same four models.
The domain passed file verification and the upgrade checks on both
engines. Apple accepted both builds for internal testing and received
both 1.8 review submissions with automatic release after approval. No
external tester group was added. See design-qa.md for evidence and limits.
