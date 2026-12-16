import { lastChapter, workshopChapter } from "./chapters.js";

// The two Pages previews share a preference for /start/ only. Published
// readers keep their own preference on the device, separate from Pages.
const release = typeof __CHMURNIK_RELEASE__ !== "undefined" && __CHMURNIK_RELEASE__;
export const preferenceKey = release ? "chmurnik:language:v1" : "chmurnik:pages:language:v1";
const readerKey = release ? "chmurnik:reader-once:v1" : "chmurnik:pages:reader-once:v1";
const allowed = value => value === "pl" || value === "en";
export const isReader = hash => /^#\/?practice(?:\/metar)?\/?$/.test(hash || "");

export function preferredLanguage(getLocal) {
  try {
    const saved = getLocal().getItem(preferenceKey);
    return allowed(saved) ? saved : "auto";
  } catch { return "auto"; }
}

export function languageFor(choice, browser) {
  if (allowed(choice)) return choice;
  if (release && allowed(globalThis.__CHMURNIK_APP_LANGUAGE__)) return globalThis.__CHMURNIK_APP_LANGUAGE__;
  for (const language of [...(browser?.languages || []), browser?.language]) {
    const base = String(language || "").trim().split(/[-_]/)[0].toLowerCase();
    if (allowed(base)) return base;
  }
  return "en";
}

// A numbered link is consumed on entry and replaced by /czytaj. Resolve
// the visible chapter in this tab, never a bookmark written in another tab.
export function readingHash(hash, chapter) {
  if (!chapter || !/^[a-z0-9-]+$/.test(chapter.module) ||
      !/^[0-9]{2}$/.test(chapter.number)) return hash;
  const current = "#/learn/" + chapter.module + "/czytaj";
  return hash === current ? current + "/" + chapter.number : hash;
}

export function languageHref(locale, { hash = "", pathname = "", search = "" } = {}, chapter) {
  const parent = locale === "pl" ? "../nowy/" : "../en/";
  // Do not copy private journal IDs or arbitrary query strings to another
  // edition. The explicit return link in the workshop has a module ID.
  const path = /^#\/?journal(?:\/|$)/.test(hash) ? "#/journal" :
    hash.startsWith("#") && hash.length <= 2048 ? readingHash(hash, chapter) : "";
  const workshop = release ? /\/pogoda-preview\/(?:index\.html)?$/.test(pathname) : pathname.endsWith("/pogoda.html");
  if (!workshop) return release ? "/?lang=" + locale + path : parent + path;
  const modules = new URLSearchParams(search).getAll("from");
  const from = modules.length === 1 && Object.hasOwn(lastChapter, modules[0]) ? modules[0] : null;
  const number = workshopChapter(search, from);
  if (release) return "/pogoda-preview/index.html?lang=" + locale +
    (from ? "&from=" + from : "") + (number ? "&chapter=" + number : "") + path;
  return parent + "pogoda.html" + (from ? "?from=" + from : "") +
    (number ? "&chapter=" + number : "") + path;
}

export const validIndex = (index, length = 6000) =>
  Number.isSafeInteger(index) && index >= 0 && index < length ? index : 0;

// The only in-progress content that can cross languages is the reader.
// Copy the whitelisted fields only, never a component tree, URL or journal.
// The destination consumes the message once and re-decodes it locally.
export function reportFields(state) {
  if (!state || typeof state.text !== "string" || state.text.length > 6000) return null;
  return {
    text: state.text, opened: state.opened === true, example: state.example === true,
    segment: validIndex(state.segment), token: validIndex(state.token),
    panel: state.panel === "training" ? "training" : "tool",
  };
}

export function languageStorage(getLocal, getSession) {
  return {
    preference: () => preferredLanguage(getLocal),
    select(choice) {
      try {
        if (choice === "auto" && release) getLocal().setItem(preferenceKey, choice);
        else if (choice === "auto") getLocal().removeItem(preferenceKey);
        else if (allowed(choice)) getLocal().setItem(preferenceKey, choice);
        else return false;
        return preferredLanguage(getLocal) === choice;
      } catch { return false; }
    },
    pass(state, target, time = Date.now()) {
      const report = reportFields(state);
      if (!report || !allowed(target)) return false;
      try {
        const payload = JSON.stringify({ report, target, time });
        const store = getSession();
        store.setItem(readerKey, payload);
        return store.getItem(readerKey) === payload;
      } catch { return false; }
    },
    receive(locale, hash, now = Date.now()) {
      try {
        const store = getSession();
        const value = store.getItem(readerKey);
        if (!value) return null;
        store.removeItem(readerKey);
        if (!isReader(hash) || !allowed(locale) || value.length > 38000) return null;
        const { target, report, time } = JSON.parse(value);
        if (locale !== target || !Number.isSafeInteger(time) || time > now || now - time > 90000) return null;
        return reportFields(report);
      } catch { return null; }
    },
  };
}
