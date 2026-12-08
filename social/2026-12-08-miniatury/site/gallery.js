const formats = document.querySelectorAll('input[name=format]');
const selected = new URLSearchParams(location.search).get('format');
const initial = selected || (matchMedia('(max-width: 700px)').matches ? 'phone' : 'desktop');
for (const input of formats) {
  if (input.value === initial) input.checked = true;
  input.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('format', input.value);
    history.replaceState(null, '', url);
  });
}

const viewer = document.querySelector('dialog');
const cards = [...document.querySelectorAll('article')];
const picture = document.querySelector('#image');
let index = 0;
function show(i) {
  index = (i + cards.length) % cards.length;
  const card = cards[index];
  const format = document.querySelector('input:checked').value;
  const version = card.querySelector('.' + format);
  document.querySelector('#heading').textContent = card.querySelector('h2').textContent.replace(' ', ' · ');
  picture.src = version.querySelector('img').src;
  picture.alt = version.querySelector('img').alt;
  const files = viewer.querySelector('.files');
  const focused = [...files.children].indexOf(document.activeElement);
  files.replaceChildren(...version.querySelector('.files').cloneNode(true).children);
  if (focused >= 0) files.children[focused].focus({ preventScroll: true });
}

if (viewer.showModal) {
  for (const [i, card] of cards.entries()) {
    for (const link of card.querySelectorAll('.art')) {
      link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        show(i);
        viewer.showModal();
      });
    }
  }
  viewer.querySelector('#prev').onclick = () => show(index - 1);
  viewer.querySelector('#next').onclick = () => show(index + 1);
  viewer.querySelector('#close').onclick = () => viewer.close();
  viewer.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
  let start;
  picture.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  picture.addEventListener('touchcancel', () => { start = null; });
  picture.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.6)) show(index + (dx < 0 ? 1 : -1));
  }, { passive: true });
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const rect = viewer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
  });
}
