// The narrow reader shows one chapter. At 641 px it becomes a continuous
// article, so the old document scroll offset can point to another chapter.
export function followReading(chapters, reveal, remember) {
  const bar = document.querySelector(".lesson-mobile-progress");
  const tail = [...document.querySelectorAll(".lesson-recap, .lesson-check, .lesson-practice, .study-follow")];
  const inset = () => Math.max(24, bar.offsetHeight);
  let width = window.innerWidth;
  let anchor, frame, settled;

  function read() {
    if (frame || width !== window.innerWidth) return;
    clearTimeout(settled);
    const line = Math.min(window.innerHeight * 0.4, 240);
    const crosses = node => {
      const rect = node.getBoundingClientRect();
      return rect.top <= line && rect.bottom > line;
    };
    const index = chapters.findIndex(crosses);
    const section = chapters[index] || tail.find(crosses);
    if (!section) {
      anchor = null;
      return;
    }

    // Keep only a DOM reference and a fraction of the current block in
    // memory. The shared bookmark remains a chapter, not a pixel offset.
    const top = inset();
    const body = section.querySelector(".lesson-chapter-body");
    const node = body && section.getBoundingClientRect().top < 0
      ? [...body.children].find(child => child.getBoundingClientRect().bottom > top + 8) || section
      : section;
    const rect = node.getBoundingClientRect();
    const fraction = Math.max(0, (top - rect.top) / rect.height);
    anchor = { node, section, index, fraction };
    // Skimming to the contents or passing the quiz isn't reading a chapter.
    if (index >= 0) settled = window.setTimeout(() => remember(index), 240);
  }

  function align() {
    const { node, section, fraction } = anchor;
    const rect = node.getBoundingClientRect();
    const y = rect.height ? rect.top + fraction * rect.height : section.getBoundingClientRect().top;
    window.scrollBy({ top: y - inset(), behavior: "instant" });
  }

  function resize() {
    if (width === window.innerWidth) return;
    width = window.innerWidth;
    clearTimeout(settled);
    if (!anchor) return;
    if (width <= 640) reveal(anchor.index < 0 ? chapters.length - 1 : anchor.index);
    window.cancelAnimationFrame(frame);
    // Wait for the chapter and the responsive lesson plan to be laid out.
    // Ignore scroll events caused by the browser's own scroll anchoring.
    frame = window.requestAnimationFrame(() => {
      align();
      frame = window.requestAnimationFrame(() => {
        align();
        frame = null;
        read();
      });
    });
  }

  window.addEventListener("scroll", read, { passive: true });
  window.addEventListener("resize", resize);
  read();
  return () => {
    clearTimeout(settled);
    window.cancelAnimationFrame(frame);
    window.removeEventListener("scroll", read);
    window.removeEventListener("resize", resize);
  };
}
