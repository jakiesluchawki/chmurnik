// Vite discovers these assets for offline use. The Node lesson renderer has no URL loader.
const files = import.meta.env?.MODE ? import.meta.glob([
  "./art/lab-warstwy-*.webp", "../sky-atlas/art/lab-plate-{st,blank,sc,incus,humilis,fib}.webp",
  "../sky-trials/lab-{deszcz,okno}.webp", "../laboratory/art/lab-{balon,pulap}.webp",
], { eager: true, import: "default", query: "?url" }) : {};

export const art = Object.fromEntries(Object.entries(files).map(([path, url]) =>
  [path.split("/").pop().slice(4, -5), url]));
