# Scientific and Image Sources

## Source Policy

Every learner-facing scientific claim belongs to a source record with:

- source organization and document title;
- stable URL and retrieval date;
- claim scope;
- whether the source is normative, operational guidance, or explanatory;
- a short plain-language reason the source is trustworthy.

Photographs additionally record:

- creator;
- license and required attribution;
- original file page;
- whether the photograph is used as identification evidence or decoration;
- any crop or color adjustment.

No WMO photograph is copied into the application without explicit reuse
permission. WMO terminology and classification are paraphrased with links to
the International Cloud Atlas.

## Primary References

1. World Meteorological Organization, *International Cloud Atlas*:
   <https://cloudatlas.wmo.int/>
2. EASA, *Easy Access Rules for Aircrew*, meteorology syllabus:
   <https://www.easa.europa.eu/en/document-library/easy-access-rules/easy-access-rules-aircrew-regulation-eu-no-11782011>
3. FAA, *Aviation Weather Handbook FAA-H-8083-28B*:
   <https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/faa-h-8083-28-aviation-weather-handbook>
4. NOAA Aviation Weather Center, METAR and TAF data help:
   <https://aviationweather.gov/help/faq/data/>
5. ICAO/WMO operational codes are introduced through official or national
   aviation-meteorology guidance and linked at the lesson level.
6. Windy help/community documentation is used only to explain the interface
   concepts users encounter. The application does not embed or reproduce Windy.

## Interface References

- Windy pressure and altitude controls:
  <https://community.windy.com/topic/39492/how-to-configure-windy-web-and-ios-to-display-wind-at-various-altitudes-instead-of-pressure>
- Windy cloud base and cloud top parameters:
  <https://community.windy.com/topic/37207/clouds-base-cloud-tops>

These references explain a product interface, not atmospheric standards. The
application teaches the underlying concepts independently and does not use a
Windy API.

## Preferred Photograph Pools

- NOAA and US National Weather Service public-domain material where the
  individual asset page confirms status.
- NASA material under NASA media usage guidance.
- Wikimedia Commons assets whose individual file pages state compatible
  Creative Commons or public-domain terms.

Each selected image is audited individually; the reputation of a host site
does not substitute for a license check.

## Atlas and layers preview (11 December 2026)

The [Polish image register](design/atlas-photo-sources.md) pairs every
WMO entry, teaching plate and gallery frame with its author, terms of
reuse, source page and the feature to inspect. The drawings are generated
teaching models. They are never used as field evidence. The photographs
are full-frame references; traces, markers and zoom are interface layers.

The new term collection adds 39 Wikimedia Commons images converted to
WebP and one [NOAA/NSSL case photograph](https://www.nssl.noaa.gov/tools/decision/cases/010529/case.html)
included as the original JPEG, with [NSSL attribution and terms](https://www.nssl.noaa.gov/disclaimer.php).
The remaining nine terms reuse checked images from the existing collections.
Historical credit matters: the original Ns1 upload was by LivingShadow,
and the distributed version uses the subsequent color adjustment by Togabi.

[Layer readings](src/warstwy/chapters.js) link specific interactions to
the WMO Cloud Atlas for definitions, NWS for explanatory examples, ECMWF
for handling below-ground values and the FAA for training context. Windy
links describe the product interface only. None of the synthetic cases
provide current conditions or operational advice.

## Version 1 Photograph Register

The atlas uses the lead photographs of the corresponding English Wikipedia
genus pages after checking each original Wikimedia Commons file page. Every
in-app cloud card exposes the author, license, original page, and perspective
note. Licenses represented in the first release are CC BY-SA 3.0, CC BY-SA
4.0, CC BY 3.0 US, and public domain.

The generated hero image is decorative and is never presented as
identification evidence.

The upper-atmosphere section uses three Wikimedia Commons photographs:

- *Nacreous clouds Antarctica.jpg* by Alan Light, licensed CC BY 2.0:
  <https://commons.wikimedia.org/wiki/File:Nacreous_clouds_Antarctica.jpg>
- *Polar Stratospheric Cloud type I above Cirrus.jpg* by François Guerraz,
  licensed CC BY-SA 3.0:
  <https://commons.wikimedia.org/wiki/File:Polar_Stratospheric_Cloud_type_I_above_Cirrus.jpg>
- *Noctilucent-clouds-msu-6817.jpg* by Matthias Süßen, licensed CC BY-SA 4.0:
  <https://commons.wikimedia.org/wiki/File:Noctilucent-clouds-msu-6817.jpg>

The 1920 px derivatives are displayed with CSS `object-fit: cover`; colors are
unchanged. The noctilucent-cloud photograph also appears on the home workshop
card.
