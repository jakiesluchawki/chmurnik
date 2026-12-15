# English review on GitHub Pages

Open /chmurnik/en/ to review the 1.7 web experience in English. Compare
with /chmurnik/nowy/ via Polski in the footer. The link keeps the current
main reader route. Progress, bookmarks and offline installation stay
separate. The preview has no live translation service or native classifier.

Build after the standard Pages, proby and nowy steps in deploy-pages.yml.

    node --test pages-en/*.test.mjs
    node pages-nowy/build.mjs --english

The English build translates exact string literals and template fragments
before browser execution. This lets the search index use the translated
titles. The original source strings are keys in en.json. When changing a
Polish sentence, update the corresponding key. A missing key will fall
back to the original. Check short fragments in context, including units
and interpolated numbers. Preserve identifiers, routes, attribution,
raw reports, deliberately incorrect choices and the names of WMO terms.
Check both the main reader and pogoda.html after editing shared text.

## Review checklist

1. Open Mountain pass, complete a comparison, reload the page and check
   the result in Notebook. Check images and attribution at narrow widths.
2. Search by cloud abbreviation and plain English. Try Cu, mackerel sky,
   wind, icing and rainbow. Follow a lesson into its interactive workshop.
3. At METAR station inspect each of the six groups. Compare the raw report
   with the wind, visibility, ceiling and pressure explanations.
4. Open Sources, select International Cloud Atlas and check the WMO link.
   Use Polski to compare the original wording.
5. Check translated prompts, feedback, warnings and answer choices together
   before extending the work to any other platform.

The draft combines local machine translation with manual edits. Automated
checks cover selected terminology, scientific values, codes, sunlight
warnings and isolation. They do not establish the accuracy or fluency of
every sentence. Full editorial and meteorological review is still open.
Wait for owner acceptance before any production or Apple rollout.
