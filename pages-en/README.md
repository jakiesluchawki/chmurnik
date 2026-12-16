# English and Polish on GitHub Pages

Use [Start](https://jakiesluchawki.github.io/chmurnik/start/) for a remembered
language or the browser’s first supported language, defaulting to English.
Direct [English](https://jakiesluchawki.github.io/chmurnik/en/) and
[Polish](https://jakiesluchawki.github.io/chmurnik/nowy/) links take priority.
The 1.6 archive at the root stays in place. These previews have no live
translation service, speech synthesis or native image classifier.

## Trying the previews

- Use PL / EN in the header to choose Automatic, Polski or English. A
  direct switch is also available in the footer and in the workshops.
  Start requires a connection. Use Download atlas in each edition before
  switching offline, then open a direct link.
- The two editions have separate journals, progress and offline packs.
  Save notes before switching. Only the language preference is shared
  persistently. Changing language within the aviation reader passes the
  open report, segment and selected group once through session storage.
  The other edition removes it on entry and rejects data over 90 seconds
  old. No report text goes in the URL or to a translation service.
- Reader links carry the visible chapter into an exercise and back.
  Old links still work. Weather exercises can carry settings or the
  number of a new case. Local attempts and saved notes stay in their
  original edition. No automatic merging or deletion of older journals.
- Search for Sc cas, Sc str pe, Sc cas str, Ns asmut, aircraft icing,
  VV002 and R33/0800U. View the two details on a species illustration
  and try the evidence questions before revealing an explanation.
- In the aviation reader compare FEW010 BKN028, VV002, VV///, BKN200
  and OVC250. Try the three visibility readings in the fog example.
  Changing language never changes the ceiling definition. The separate
  [SERA](https://www.easa.europa.eu/en/document-library/easy-access-rules/online-publications/easy-access-rules-standardised-european?erules-id=ERULES-1963177438-9812)
  and [FAA](https://www.faa.gov/air_traffic/publications/atpubs/pcg_html/glossary-c.html)
  explanations refer to the same groups. The reader is for study only.
- Follow the same lesson in each language and return via the weather
  workshop. Complete a photo comparison, reload the page and check the
  Notebook. Review the sources, captions, warnings and answer choices.

## Building and editing

After the standard archive and proby steps in deploy-pages.yml run

    node --test pages-en/*.test.mjs pages-nowy/*.test.mjs pages-proby/*.test.mjs
    node pages-nowy/build.mjs
    node pages-nowy/build.mjs --english

The second build also adds /start/. Both builds check the shared artwork
and create separate offline inventories. The English build translates
exact literals and template fragments at build time. Keep the original
keys in en.json in sync with their Polish sources. If a translation is
missing, the source text remains. Check short fragments within full
sentences, including variants with decimals and units. Routes, storage
keys, authors, raw weather groups and WMO names must keep their meaning.

The Pages-only adapters in pages-nowy/review apply shared scientific
corrections and language controls before the final English text pass.
edits.mjs contains the matched pairs of revised teaching text. A changed
source must pass the exact match checks. Run the tests on both languages
and inspect the main reader and pogoda.html in a browser. Do not copy
an adapter into an Apple or production build.

## Status on 16 December 2026

The original draft used machine translation. The editorial pass covered
all 10,177 entries of the previous dictionary and included bilingual
review of aviation examples, WMO terminology, quiz feedback and search.
Tests exercise the compiled texts, calculations, controls and saved data.
They cannot establish the quality of every possible sentence or replace
field review. Before extending the work to any other platform, obtain
the requested independent review and owner acceptance, plan a shared
data model and check native permissions, localisation and upgrades.
