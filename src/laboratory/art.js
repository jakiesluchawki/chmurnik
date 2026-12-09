// Outside the two preview builds Vite replaces this module with an empty lookup.
const images = import.meta.env?.BASE_URL === "/chmurnik/" || import.meta.env?.MODE === "testflight"
  ? import.meta.glob("./art/*.webp", { eager: true, import: "default", query: "?url" })
  : {};

export const labArt = name => images["./art/lab-" + name + ".webp"];
