function localDateParts(date) {
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) throw new TypeError("Invalid date");
  return [value.getFullYear(), value.getMonth() + 1, value.getDate()];
}

export function localDateKey(date = new Date()) {
  return localDateParts(date).map((part) => String(part).padStart(2, "0")).join("-");
}

export function millisecondsUntilNextLocalDay(date = new Date()) {
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) throw new TypeError("Invalid date");
  const tomorrow = new Date(value.getFullYear(), value.getMonth(), value.getDate() + 1);
  return tomorrow.getTime() - value.getTime();
}

export function dailyIndex(date, length) {
  if (!Number.isInteger(length) || length < 1) return -1;
  const key = localDateKey(date);
  let hash = 2166136261;
  for (const character of key) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % length;
}

// Alternate cloud families and heights, with a different example for each
// pass through the genera. Keep the 7 December cutover frame from the old draw.
const rotation = ["Ac", "Sc", "Cb", "Cs", "Ns", "Cu", "Cc", "As", "St", "Ci"];
const rotationStart = Date.UTC(2026, 11, 7);

export function selectDailyPractice(cloudList, date = new Date()) {
  const rank = code => rotation.includes(code) ? rotation.indexOf(code) : rotation.length;
  const groups = cloudList.filter(cloud => cloud.images?.length)
    .sort((a, b) => rank(a.code) - rank(b.code));
  if (!groups.length) return null;
  const passes = Math.max(...groups.map(cloud => cloud.images.length));
  const deck = [];
  for (let pass = 0; pass < passes; pass++) {
    groups.forEach((cloud, i) => {
      const { images } = cloud;
      if (pass < images.length) {
        deck.push({ cloud, image: images[(pass + i + 2) % images.length] });
      }
    });
  }
  // Only the local calendar fields matter. Elapsed local hours vary around DST.
  const [year, month, day] = localDateParts(date);
  const days = (Date.UTC(year, month - 1, day) - rotationStart) / 86_400_000;
  const index = ((days % deck.length) + deck.length) % deck.length;
  return { ...deck[index], dateKey: localDateKey(date), index, total: deck.length };
}

export function selectDailyCloud(cloudList, date = new Date()) {
  const candidates = cloudList.flatMap((cloud) =>
    (cloud.images || []).map((image) => ({ cloud, image })),
  );
  const index = dailyIndex(date, candidates.length);
  if (index < 0) return null;
  return {
    ...candidates[index],
    dateKey: localDateKey(date),
    index,
    total: candidates.length,
  };
}
