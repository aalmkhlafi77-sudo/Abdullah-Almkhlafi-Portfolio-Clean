(() => {
  const pageUrl = new URL(window.location.href);
  const localHost = ['localhost', '127.0.0.1', '[::1]'].includes(pageUrl.hostname);
  if (pageUrl.protocol !== 'https:' || localHost) return;

  pageUrl.search = '';
  pageUrl.hash = '';
  pageUrl.pathname = pageUrl.pathname.replace(/\/index\.html$/, '/');
  const url = pageUrl.href;
  const share = document.getElementById('share');
  const copy = document.getElementById('copy');
  const shareStatus = document.getElementById('share-status');
  const copyStatus = document.getElementById('copy-status');
  const manualLink = document.getElementById('public-link');

  async function copyLink(status) {
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = 'تم نسخ رابط البطاقة.';
      manualLink.hidden = true;
    } catch {
      copyStatus.textContent = 'يمكنك نسخ الرابط المحدد أدناه.';
      manualLink.hidden = false;
      manualLink.value = url;
      manualLink.focus();
      manualLink.select();
    }
  }

  share.hidden = false;
  copy.hidden = false;
  document.getElementById('preview-qr').hidden = true;
  copy.addEventListener('click', () => copyLink(copyStatus));
  share.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    await copyLink(shareStatus);
  });

  if (typeof window.qrcode !== 'function') return;
  const pageQr = window.qrcode(0, 'M');
  pageQr.addData(url);
  try {
    pageQr.make();
  } catch {
    return;
  }

  const canvas = document.createElement('canvas');
  const modules = pageQr.getModuleCount();
  const quietZone = 4;
  const scale = 12;
  canvas.width = canvas.height = (modules + 2 * quietZone) * scale;
  const context = canvas.getContext('2d');
  if (!context) return;
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#092b42';
  for (let row = 0; row < modules; row++) {
    for (let col = 0; col < modules; col++) {
      if (pageQr.isDark(row, col)) {
        context.fillRect((col + quietZone) * scale, (row + quietZone) * scale, scale, scale);
      }
    }
  }

  const pageImage = canvas.toDataURL('image/png');
  const image = document.getElementById('qr-image');
  const contactImage = image.getAttribute('src');
  const qrCaption = document.getElementById('qr-caption');
  const qrCaptionEn = document.getElementById('qr-caption-en');
  const download = document.getElementById('qr-download');
  const showPage = document.getElementById('show-page');
  const showContact = document.getElementById('show-contact');

  function showQr(isPage) {
    image.src = isPage ? pageImage : contactImage;
    image.alt = isPage ? 'رمز QR لفتح البطاقة على الويب' : 'رمز QR لبيانات جهة الاتصال';
    download.href = image.src;
    download.download = isPage ? 'abdullah-card-qr.png' : 'abdullah-contact-qr.svg';
    qrCaption.textContent = isPage ? 'امسح الرمز لفتح البطاقة.' : 'امسح الرمز لقراءة بيانات جهة الاتصال.';
    qrCaptionEn.textContent = isPage ? 'Scan to open the card.' : 'Scan to read the contact details.';
    showPage.setAttribute('aria-pressed', String(isPage));
    showContact.setAttribute('aria-pressed', String(!isPage));
  }

  showPage.addEventListener('click', () => showQr(true));
  showContact.addEventListener('click', () => showQr(false));
  document.getElementById('qr-options').hidden = false;
  showQr(true);
})();
