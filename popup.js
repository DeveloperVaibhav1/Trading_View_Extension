'use strict';

const urlGrid    = document.getElementById('urlGrid');
const openBtn    = document.getElementById('openTiledBtn');
const statusBar  = document.getElementById('statusBar');
const statusText = document.getElementById('statusText');
const layoutBtns = document.querySelectorAll('.toggle-btn');

let currentLayout = 2; 

const DEFAULT_URLS = {
  2: [
    'https://www.tradingview.com/chart/',
    'https://www.tradingview.com/chart/',
  ],
  3: [
    'https://www.tradingview.com/chart/',
    'https://www.tradingview.com/chart/',
    'https://www.tradingview.com/chart/',
  ],
  4: [
    'https://www.tradingview.com/chart/',
    'https://www.tradingview.com/chart/',
    'https://www.tradingview.com/chart/',
    'https://www.tradingview.com/chart/',
  ],
};

function setStatus(msg, type = 'inf') {
  statusText.textContent = msg;
  statusBar.className = `status-bar ${type}`;
}
function clearStatus() {
  statusBar.className = 'status-bar hidden';
}

function renderUrlInputs(count) {
  urlGrid.innerHTML = '';

  const labels = {
    2: ['Left', 'Right'],
    3: ['Left (full)', 'Right-Top', 'Right-Bottom'],
    4: ['Top-Left', 'Top-Right', 'Bottom-Left', 'Bottom-Right'],
  };

  for (let i = 0; i < count; i++) {
    const row = document.createElement('div');
    row.className = 'url-row';

    const badge = document.createElement('span');
    badge.className = 'url-badge';
    badge.textContent = i + 1;
    badge.title = (labels[count] || [])[i] || `Chart ${i + 1}`;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'url-input';
    input.placeholder = (labels[count] || [])[i] || 'https://tradingview.com/chart/...';
    input.dataset.index = i;
    input.addEventListener('input', saveUrls);

    row.appendChild(badge);
    row.appendChild(input);
    urlGrid.appendChild(row);
  }
}

async function saveUrls() {
  const urls = [...urlGrid.querySelectorAll('.url-input')].map(el => el.value.trim());
  await chrome.storage.local.set({ [`urls_${currentLayout}`]: urls });
}

async function loadUrls(count) {
  const result = await chrome.storage.local.get(`urls_${count}`);
  const saved  = result[`urls_${count}`] || DEFAULT_URLS[count];
  [...urlGrid.querySelectorAll('.url-input')].forEach((el, i) => {
    el.value = saved[i] || '';
  });
}

async function switchLayout(count) {
  currentLayout = count;
  layoutBtns.forEach(btn => {
    btn.classList.toggle('active', Number(btn.dataset.layout) === count);
  });
  renderUrlInputs(count);
  await loadUrls(count);
  clearStatus();
}

async function openTiled() {
  const urls = [...urlGrid.querySelectorAll('.url-input')]
    .map(el => el.value.trim())
    .filter(Boolean);

  if (urls.length !== currentLayout) {
    setStatus(`Please fill all ${currentLayout} URL fields.`, 'err');
    return;
  }

  const invalid = urls.filter(u => !u.includes('tradingview.com'));
  if (invalid.length) {
    setStatus('All URLs must be on tradingview.com', 'err');
    return;
  }

  openBtn.disabled = true;
  setStatus('Opening windows…', 'inf');

  try {
    const response = await chrome.runtime.sendMessage({
    action: 'OPEN_TILED',
    payload: {
    urls,
    layout:       currentLayout,
    screenWidth:  window.screen.availWidth,   
    screenHeight: window.screen.availHeight,  
    },
  });
  
    if (response?.error) {
      setStatus(`Error: ${response.error}`, 'err');
    } else {
      const ok = response.results.filter(r => r.success).length;
      setStatus(`✓ Opened ${ok} / ${urls.length} windows.`, 'ok');
    }
  } catch (err) {
    setStatus(`Failed: ${err.message}`, 'err');
  } finally {
    openBtn.disabled = false;
  }
}

layoutBtns.forEach(btn => {
  btn.addEventListener('click', () => switchLayout(Number(btn.dataset.layout)));
});
openBtn.addEventListener('click', openTiled);

(async () => { await switchLayout(2); })();