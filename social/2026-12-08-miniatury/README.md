# Pogoda w miniaturze · 31–42

[Gallery](https://jakiesluchawki.github.io/chmurnik/premiera/miniatury/) ·
[Library](https://jakiesluchawki.github.io/chmurnik/assetySM/) ·
[Full PNGs and archives](https://github.com/jakiesluchawki/chmurnik/releases/tag/tapety-31-42-20261208)

12 distinct designs, each generated as two separate still lifes:
941 × 1672 for phones and 1672 × 941 for desktops. The 24 original-size
PNGs omit ancillary metadata. The other 24 are explicitly marked
Lanczos3 enlargements to 2160 × 3840 or 3840 × 2160. These are illustrated
wallpapers, not reference photographs or classifier training examples.

- From the repository root, `node social/2026-12-08-miniatury/build.mjs`
  regenerates the static HTML from `collection.mjs` and `site/manifest.json`.
  Fonts and wordmark come from the existing Pages library. The gallery
  includes file links without JavaScript; the dialog adds keyboard, touch
  and swipe navigation. Use `?format=phone` or `?format=desktop` to link a format.
- Only if rebuilding the media: place `<id>-phone.png` and
  `<id>-desktop.png` in the ignored `build/niebo-grudzien/art/` directory.
  The original-size release downloads with the dimensions removed from
  the filenames are pixel-identical replacements. Run
  `node social/2026-12-08-miniatury/export.mjs`, then the HTML build.
  Release assets and checksums are in `build/niebo-grudzien/downloads/`.
  Do not overwrite an existing Release with files from a different build.
- `node social/library/build.mjs` checks the other campaigns and refreshes
  the parent library. Run `node --test tests/social-miniatures.test.mjs`.
  Only `site/` goes to Pages. No social downloads enter the app bundle.

QA: decoded all original-size PNGs and compared their pixels to the sources.
Verified 48 PNGs and each of the 72 ZIP members against SHA-256, including
the two orientation-specific ZIPs. Checked 320, 390, 700, 768, 844, 1030 and
1360 px in WebKit and Chromium, including zoom, switching formats, synthetic
swipes, keyboard navigation, focus restoration and each displayed download
URL. The automated accessibility scan covered 390 and 1360 px in Chromium;
this is not a physical-device or screen-reader result.
