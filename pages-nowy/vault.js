// Both Pages editions run on the same origin. Never read or migrate the old books.
export const keyFor = name => "chmurnik:nowy:v1:" + name;
export function separate(getStorage) {
  return {
    getItem: key => getStorage().getItem(keyFor(key)),
    setItem: (key, value) => getStorage().setItem(keyFor(key), value),
    removeItem: key => getStorage().removeItem(keyFor(key)),
  };
}

export const local = separate(() => window.localStorage);
export const session = separate(() => window.sessionStorage);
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
