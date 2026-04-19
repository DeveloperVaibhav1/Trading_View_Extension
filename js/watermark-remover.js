'use strict';

function injectCSS() {
  if (document.getElementById('tv-enh-css')) return;
  const s = document.createElement('style');
  s.id = 'tv-enh-css';
  s.textContent = `
    .tv-watermark,
    .tv-watermark-container,
    .tv-logo,
    .tv-circle-logo,
    .tv-embed-widget-wrapper__footer,
    [class*="widgetbar-footer"],
    [class*="bottombar-brand"],
    [class*="brand-bar"],
    [class*="BrandingBar"] {
      display: none !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }
  `;
  (document.head || document.documentElement).appendChild(s);
}
injectCSS();


function getBgColor(canvas) {
  const root = document.documentElement;


  for (const v of ['--tv-color-pane-background', '--tv-color-chart-background']) {
    const val = getComputedStyle(root).getPropertyValue(v).trim();
    if (val && val.length > 2) return val;
  }

  
  const pane = canvas?.closest?.('[class*="pane"], [class*="chart-container"]');
  if (pane) {
    const bg = getComputedStyle(pane).backgroundColor;
    if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg;
  }

  
  return '#131722';
}

function patchCanvas(canvas) {
  const parent = canvas.parentElement;
  if (!parent) return;
  if (parent.querySelector('[data-tv-enh-bl]')) return;

  const color = getBgColor(canvas);
  const div = document.createElement('div');
  div.setAttribute('data-tv-enh-bl', '1');
  div.style.cssText = `
    position: absolute !important;
    bottom: 0px !important;
    left: 0px !important;
    width: 175px !important;
    height: 44px !important;
    z-index: 9999 !important;
    pointer-events: none !important;
    background-color: ${color} !important;
    background-image: none !important;
    border: none !important;
    outline: none !important;
    box-shadow: none !important;
    border-radius: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    opacity: 1 !important;
  `;
  if (getComputedStyle(parent).position === 'static') {
    parent.style.position = 'relative';
  }
  parent.appendChild(div);
}

function refreshOverlayColors() {
  document.querySelectorAll('[data-tv-enh-bl]').forEach(div => {
    const canvas = div.parentElement?.querySelector(
      'canvas[data-qa-id="pane-top-canvas"], canvas'
    );
    if (canvas) div.style.backgroundColor = getBgColor(canvas);
  });
}

function injectOverlays() {
  document.querySelectorAll('canvas[data-qa-id="pane-top-canvas"]')
    .forEach(c => { if (c.width > 150 && c.height > 100) patchCanvas(c); });
  document.querySelectorAll('canvas[aria-label]')
    .forEach(c => { if (c.width > 200 && c.height > 200) patchCanvas(c); });
}

let wmQueued = false;
const wmObserver = new MutationObserver(() => {
  if (wmQueued) return;
  wmQueued = true;
  requestAnimationFrame(() => {
    wmQueued = false;
    injectCSS();
    injectOverlays();
    refreshOverlayColors();
  });
});

function init() {
  wmObserver.observe(document.documentElement, { childList: true, subtree: true });
  [300, 800, 1500, 3000, 5000].forEach(t =>
    setTimeout(() => { injectOverlays(); refreshOverlayColors(); }, t)
  );
  setInterval(refreshOverlayColors, 2000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

console.log('[TV-Enhancer] watermark-remover active ✓');




