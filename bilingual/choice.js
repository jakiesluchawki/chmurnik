import { languageFor, preferredLanguage, preferenceKey } from "../pages-nowy/review/language.js";

// 1.7 had no language setting. Preserve Polish for returning learners.
// Remember "auto" explicitly too, so today's new user is not mistaken
// for a 1.7 user after saving their first field trip.
const oldKeys = [
  "chmurnik:wyprawy:v1:wyprawy", "cloud-recognition:progress",
  "cloud-recognition:lesson-positions", "chmurnik:reading-order:v1",
  "chmurnik:onboarding:v1", "cloud-recognition:profile",
  "cloud-recognition:recognition", "cloud-recognition:journal",
];

export function startLanguage(getLocal, browser, search) {
  let choice = preferredLanguage(getLocal);
  try {
    const store = getLocal();
    if (store.getItem(preferenceKey) === null) {
      choice = oldKeys.some(key => store.getItem(key) !== null) ? "pl" : "auto";
      store.setItem(preferenceKey, choice);
    }
  } catch { /* The direct link and system preference still work. */ }
  const direct = new URLSearchParams(search).getAll("lang");
  const automatic = languageFor(choice, browser);
  const locale = direct.length === 1 && ["en", "pl"].includes(direct[0]) ? direct[0] : automatic;
  return { locale, automatic };
}
