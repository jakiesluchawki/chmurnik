// Direct downloads, the text and all sticker URLs also work without JavaScript.
for (const article of document.querySelectorAll('article')) {
  const button = article.querySelector('.copy');
  const link = article.querySelector('.url');
  const result = article.querySelector('.result');
  const details = article.querySelector('details');
  const original = button.lastChild.textContent;
  let timeout;
  button.hidden = false;
  button.addEventListener('click', async () => {
    clearTimeout(timeout);
    try {
      await navigator.clipboard.writeText(link.href);
      button.lastChild.textContent = 'Skopiowano';
      result.classList.add('sr');
      result.textContent = 'Skopiowano link do naklejki.';
      timeout = setTimeout(() => {
        button.lastChild.textContent = original;
        result.textContent = '';
      }, 2400);
    } catch {
      details.open = true;
      button.lastChild.textContent = original;
      result.classList.remove('sr');
      result.textContent = 'Przytrzymaj adres powyżej i wybierz opcję kopiowania linku.';
      link.focus();
    }
  });
}

// Prepare the files on demand. A second tap gives the share sheet fresh user activation.
const prepare = document.querySelector('#prepare');
const statusLine = document.querySelector('#share-status');
const pngs = Array.from(document.querySelectorAll('.preview'), a => a.href);
if (navigator.share && navigator.canShare && window.File && supportsImages()) {
  let files;
  prepare.hidden = false;
  prepare.addEventListener('click', async () => {
    if (files) {
      try {
        await navigator.share({ files });
        statusLine.textContent = '';
      } catch (error) {
        if (error.name !== 'AbortError') statusLine.textContent = 'Pobierz ZIP lub zapisz plansze pojedynczo.';
      }
      return;
    }

    prepare.disabled = true;
    statusLine.textContent = 'Pobieram 5 obrazów…';
    try {
      const images = await Promise.all(pngs.map(async url => {
        const response = await fetch(url);
        if (!response.ok) throw new Error('PNG not available');
        const image = await response.blob();
        if (image.type !== 'image/png' || !image.size) throw new Error('Invalid PNG');
        return new File([image], url.split('/').pop(), { type: 'image/png' });
      }));
      if (!navigator.canShare({ files: images })) throw new Error('Multiple files not supported');
      files = images;
      prepare.textContent = 'Udostępnij 5 PNG';
      statusLine.textContent = 'Na iPhonie wybierz „Udostępnij 5 PNG”, a potem opcję zachowania obrazów.';
    } catch {
      statusLine.textContent = 'Nie udało się przygotować zestawu. Pobierz ZIP lub zapisz plansze pojedynczo.';
    } finally {
      prepare.disabled = false;
    }
  });
}
function supportsImages() {
  try {
    return navigator.canShare({ files: [new File(['png'], '01.png', { type: 'image/png' })] });
  } catch {
    return false;
  }
}
