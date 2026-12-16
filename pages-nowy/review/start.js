import { languageFor, preferredLanguage, languageHref } from "./language.js";

const target = languageFor(preferredLanguage(() => window.localStorage), navigator);
location.replace(languageHref(target, location));
