const urlInput    = document.getElementById('urlInput');
const loadBtn     = document.getElementById('loadBtn');
const copyBtn     = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const previewBtn  = document.getElementById('previewBtn');
const statusEl    = document.getElementById('status');
const codeBox     = document.getElementById('codeBox');
const previewFrame= document.getElementById('previewFrame');

let currentHtml = '';
let previewOn = false;

loadBtn.addEventListener('click', loadHtml);
urlInput.addEventListener('keydown', e => { if (e.key === 'Enter') loadHtml(); });

async function loadHtml() {
  let url = urlInput.value.trim();
  if (!url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

  setStatus('Загрузка...');
  disableButtons(true);
  codeBox.textContent = 'Загрузка...';

  try {
    // Публичные CORS-прокси (пробуем по очереди)
    const proxies = [
      u => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
      u => `https://corsproxy.io/?${encodeURIComponent(u)}`,
      u => `https://r.jina.ai/${u}`
    ];

    let html = null;
    for (const p of proxies) {
      try {
        const res = await fetch(p(url));
        if (res.ok) { html = await res.text(); if (html) break; }
      } catch (_) {}
    }

    if (!html) throw new Error('Не удалось загрузить');

    currentHtml = html;
    codeBox.textContent = html;
    setStatus(`✅ Загружено (${html.length} символов)`);
    disableButtons(false);
  } catch (err) {
    codeBox.textContent = '❌ Ошибка: ' + err.message;
    setStatus('Ошибка загрузки');
  }
}

function setStatus(t) { statusEl.textContent = t; }

function disableButtons(disabled) {
  copyBtn.disabled = disabled;
  downloadBtn.disabled = disabled;
  previewBtn.disabled = disabled;
}

copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(currentHtml);
    setStatus('📋 Скопировано!');
  } catch {
    setStatus('Не удалось скопировать');
  }
});

downloadBtn.addEventListener('click', () => {
  const blob = new Blob([currentHtml], { type: 'text/html' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'page.html';
  a.click();
  URL.revokeObjectURL(a.href);
  setStatus('⬇️ Скачано');
});

previewBtn.addEventListener('click', () => {
  previewOn = !previewOn;
  if (previewOn) {
    previewFrame.srcdoc = currentHtml;
    previewFrame.style.display = 'block';
    previewBtn.textContent = '🙈 Скрыть предпросмотр';
  } else {
    previewFrame.style.display = 'none';
    previewBtn.textContent = '👁️ Предпросмотр';
  }
});