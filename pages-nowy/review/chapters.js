// The workshop is a separate document. Keep its tiny route manifest in
// sync with the reader via language.test.mjs, without bundling nine lessons.
export const lastChapter = {
  obserwacja: 4, rodziny: 5, procesy: 5, fronty: 5, wiatr: 6,
  lotnictwo: 7, warstwy: 6, zagrozenia: 7, ekspert: 7,
};

function supported(module, number) {
  return Object.hasOwn(lastChapter, module) && typeof number === "string" &&
    /^\d\d$/.test(number) && Number(number) > 0 && Number(number) <= lastChapter[module];
}

export function workshopChapter(search, module) {
  const params = new URLSearchParams(search);
  const number = params.get("chapter");
  return params.getAll("from").length === 1 && params.get("from") === module &&
    params.getAll("chapter").length === 1 && supported(module, number) ? number : null;
}

// Refer to the chapter visible at departure, even if the other edition's
// last bookmark differs. Old or introductory links retain their prior form.
export function exerciseHref(href, module, number) {
  if (!supported(module, number)) return href;
  const from = "?from=" + module + "#";
  if (href.includes(from)) return href.replace(from, "?from=" + module + "&chapter=" + number + "#");
  if (href.startsWith("#/") && (href.endsWith("/" + module) || href.endsWith("/lekcja")))
    return href + "/" + number;
  return href;
}

export function afterExercise(href, hash = globalThis.location?.hash) {
  const lesson = /^(#\/)?learn\/([a-z]+)(?:\/czytaj)?$/.exec(href || "");
  if (!lesson) return href;
  const module = lesson[2];
  const target = /^#\/(?:laboratorium\/[a-z-]+|layers\/(?:mapa|decoder)\/[a-z-]+)\/([a-z]+)\/(\d\d)$/.exec(hash);
  const atlas = /^#\/atlas\/(rysuj|loty|noc)(?:\/[a-z0-9-]+)?\/lekcja\/(\d\d)$/.exec(hash);
  const lessons = { rysuj: "rodziny", loty: "lotnictwo", noc: "ekspert" };
  const number = target?.[1] === module ? target[2] : atlas && lessons[atlas[1]] === module ? atlas[2] : null;
  return supported(module, number) ? (lesson[1] || "") + "learn/" + module + "/czytaj/" + number : href;
}

export function mapTwin(href, hash = globalThis.location?.hash) {
  const from = /^#\/layers\/(?:mapa|decoder)\/([a-z-]+)\/([a-z]+)\/(\d\d)$/.exec(hash);
  if (!from || !href.endsWith("/" + from[1] + "/" + from[2])) return href;
  return exerciseHref(href, from[2], from[3]);
}

export function atlasTrail(lessonHref) {
  if (!lessonHref) return "";
  const number = /\/czytaj\/(\d\d)$/.exec(lessonHref)?.[1];
  return "/lekcja" + (number ? "/" + number : "");
}
