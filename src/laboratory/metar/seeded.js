// Reopening a draft must not reshuffle its reports or answer buttons.
export function seeded(index) {
  let n = Math.imul(index + 1, 0x9e3779b9);
  return () => {
    n ^= n << 13;
    n ^= n >>> 17;
    n ^= n << 5;
    return (n >>> 0) / 4294967296;
  };
}
