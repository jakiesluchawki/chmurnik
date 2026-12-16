// In production only the brand-new field book and drawings need these
// keys. The reader, journal, lessons and labs still use their 1.6 storage.
import { published } from "./platform.js";
import { languageStorage } from "./review/language.js";

export const keyFor = name => (published ? "chmurnik:wyprawy:v1:" : "chmurnik:nowy:v1:") + name;
export function separate(getStorage) {
  return {
    getItem: key => getStorage().getItem(keyFor(key)),
    setItem: (key, value) => getStorage().setItem(keyFor(key), value),
    removeItem: key => getStorage().removeItem(keyFor(key)),
  };
}

const device = () => window.localStorage;
const tab = () => window.sessionStorage;
export const local = separate(device);
export const session = separate(tab);
export const languageStore = languageStorage(device, tab);
export const journalDB = {
  open(name, version) { return window.indexedDB.open(keyFor(name), version); },
};

// Existing readers subscribe by their original keys, including across tabs.
const handlers = new WeakMap();
export const changes = {
  add(listener) {
    if (handlers.has(listener)) return;
    const handle = ({ key }) => {
      if (key === null) listener({ key });
      else if (key.startsWith(keyFor(""))) listener({ key: key.slice(keyFor("").length) });
      else if (published) listener({ key });
    };
    handlers.set(listener, handle);
    window.addEventListener("storage", handle);
  },
  remove(listener) {
    if (!handlers.has(listener)) return;
    window.removeEventListener("storage", handlers.get(listener));
    handlers.delete(listener);
  },
};
