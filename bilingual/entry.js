import { startLanguage } from "./choice.js";

// Both builds live on the same origin. Only load the selected programme.
// The cached shell and the packaged app contain the same pair of entries.
const { locale, automatic } = startLanguage(() => localStorage, navigator, location.search);
const english = locale === "en";
document.documentElement.lang = locale;
if (locale === automatic && new URLSearchParams(location.search).has("lang")) {
  const clean = new URL(location.href);
  clean.searchParams.delete("lang");
  history.replaceState(history.state, "", clean.href);
}
if (english) {
  document.title = __WORKSHOP__ ? "Weather workshop · Chmurnik" : "Chmurnik · Cloud atlas";
  const loading = document.querySelector("#teren > p");
  if (loading) loading.textContent = "Opening Chmurnik…";
}

// A direct link overrides the device preference for just this visit.
// Preserve that choice when moving between the workshop and main reader.
if (locale !== automatic) {
  document.addEventListener("click", event => {
    const link = event.target.closest?.("a[href]");
    if (!link || link.hasAttribute("download")) return;
    const url = new URL(link.href, location.href);
    if (url.protocol !== location.protocol || url.host !== location.host ||
      !["/", "/index.html", "/pogoda-preview/index.html"].includes(url.pathname) ||
      url.pathname === location.pathname || url.searchParams.has("lang")) return;
    url.searchParams.set("lang", locale);
    link.href = url.href;
  }, true);
}

import(english ? __EN_MODULE__ : __PL_MODULE__).catch(() => {
  const box = document.getElementById("teren") || document.getElementById("root");
  if (!box) return;
  const message = document.createElement("p");
  message.textContent = english ? "Could not open Chmurnik." : "Nie udało się otworzyć Chmurnika.";
  const retry = document.createElement("button");
  retry.textContent = english ? "Try again" : "Spróbuj ponownie";
  retry.onclick = () => location.reload();
  box.replaceChildren(message, retry);
});
