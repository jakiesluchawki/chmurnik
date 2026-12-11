// Static rendering in Node has no Vite glob expansion.
const images = import.meta.env?.MODE
  ? import.meta.glob("./art/*.webp", { eager: true, import: "default", query: "?url" })
  : {};

export const labArt = name => images["./art/lab-" + name + ".webp"];
