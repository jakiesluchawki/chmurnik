export const atlasExercises = [
  { lesson: "rodziny", route: "rysuj", title: "Narysuj chmurę" },
  { lesson: "lotnictwo", route: "loty", title: "Pogoda dla pilotów" },
  { lesson: "ekspert", route: "noc", title: "Po zmroku" },
];

export function atlasLessonHref(route, payload, frame, reading) {
  if (payload !== "lekcja" && frame !== "lekcja") return null;
  const lesson = atlasExercises.find(item => item.route === route)?.lesson;
  if (!lesson) return null;
  const resume = reading?.order.includes(lesson) || reading?.positions[lesson] > 0;
  return "#/learn/" + lesson + (resume ? "/czytaj" : "");
}

export function atlasDestination(detail, payload, knownIds) {
  if (detail !== "compare") {
    return { tab: ["observer", "encyclopedia", "cases"].includes(detail) ? detail : "atlas", cloudId: null, comparisonIds: [] };
  }
  const ids = [...new Set((payload || "").split(","))]
    .filter((id) => knownIds.includes(id))
    .slice(0, 3);
  if (ids.length === 1) return { tab: "atlas", cloudId: ids[0], comparisonIds: [] };
  return { tab: ids.length ? "compare" : "atlas", cloudId: null, comparisonIds: ids };
}
