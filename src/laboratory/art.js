const images = import.meta.env?.BASE_URL === "/chmurnik/"
  ? import.meta.glob("./art/*.webp", { eager: true, import: "default", query: "?url" })
  : {};

export const labArt = name => images["./art/lab-" + name + ".webp"];
