
'use strict';

const CONFIG = {
  AUTO_REFRESH_INTERVAL_MS: 0,

  SYMBOL_PING_DELAY_MS: 800,

  CHART_CONTAINER_SELECTORS: [
    '.chart-container',
    '[class*="chart-container"]',
    '.layout__area--center',
    '#tv_chart_container',
    '.tv-embed-widget-wrapper__body',
  ],

  DUMMY_SYMBOL: 'NASDAQ:AAPL',
};



export async function softRefreshLevel1() {
  const originalSymbol = detectCurrentSymbol();

  if (!originalSymbol) {
    console.warn('[TV Enhancer] Could not detect current symbol. Falling back to Level 2.');
    return softRefreshLevel2();
  }

  console.log(`[TV Enhancer] Soft refresh L1 — symbol ping for: ${originalSymbol}`);

  try {
    await navigateToSymbol(CONFIG.DUMMY_SYMBOL);
    await sleep(CONFIG.SYMBOL_PING_DELAY_MS);

    await navigateToSymbol(originalSymbol);

    return {
      success: true,
      method: 'symbol-repin',
      message: `Re-subscribed to ${originalSymbol}`,
    };
  } catch (err) {
    console.error('[TV Enhancer] Level 1 refresh failed:', err);
    return softRefreshLevel2();
  }
}


export async function softRefreshLevel2() {
  const container = findChartContainer();

  if (!container) {
    console.warn('[TV Enhancer] Chart container not found. Falling back to Level 3.');
    return softRefreshLevel3();
  }

  const parent      = container.parentElement;
  const nextSibling = container.nextSibling;

  console.log('[TV Enhancer] Soft refresh L2 — container remount.');

  container.style.transition = 'opacity 0.2s';
  container.style.opacity    = '0';

  await sleep(200);

  parent.removeChild(container);

  await sleep(300);

  parent.insertBefore(container, nextSibling);

  
  requestAnimationFrame(() => {
    container.style.opacity = '1';
    setTimeout(() => { container.style.transition = ''; }, 300);
  });

  return {
    success: true,
    method: 'container-remount',
    message: 'Chart container remounted — data connection refreshed.',
  };
}


export function softRefreshLevel3() {
  console.warn('[TV Enhancer] Soft refresh L3 — hard page reload.');
  window.location.reload();
  return { success: true, method: 'hard-reload', message: 'Page reloaded.' };
}


function detectCurrentSymbol() {
  // Source 1: URL query parameter
  try {
    const url    = new URL(window.location.href);
    const symbol = url.searchParams.get('symbol');
    if (symbol) return decodeURIComponent(symbol);
  } catch (_) {}

  try {
    const titleMatch = document.title.match(/^([A-Z0-9&]+)\s*[—–-]\s*([A-Z]+)/);
    if (titleMatch) return `${titleMatch[2]}:${titleMatch[1]}`;
  } catch (_) {}

  const tickerSelectors = [
    '[class*="pane-legend-title"]',
    '[class*="ticker-name"]',
    '[data-symbol-short]',
    '.tv-circle-logo-widget__name',
  ];
  for (const sel of tickerSelectors) {
    const el = document.querySelector(sel);
    if (el?.textContent?.trim()) return el.textContent.trim();
  }

  return null;
}



async function navigateToSymbol(symbol) {
  const url = new URL(window.location.href);
  url.searchParams.set('symbol', encodeURIComponent(symbol));

  window.history.pushState({}, '', url.toString());
  window.dispatchEvent(new PopStateEvent('popstate', { state: {} }));

  if (window.tvWidget?.setSymbol) {
    await new Promise(resolve => {
      window.tvWidget.setSymbol(symbol, window.tvWidget.symbolInterval(), resolve);
    });
  }
}


function findChartContainer() {
  for (const sel of CONFIG.CHART_CONTAINER_SELECTORS) {
    const el = document.querySelector(sel);
    if (el) return el;
  }
  return null;
}


let autoRefreshTimer = null;


export function startAutoRefresh(intervalMs = CONFIG.AUTO_REFRESH_INTERVAL_MS) {
  if (autoRefreshTimer) stopAutoRefresh();
  if (!intervalMs || intervalMs < 5000) {
    console.warn('[TV Enhancer] Auto-refresh interval must be >= 5000ms.');
    return;
  }
  console.log(`[TV Enhancer] Auto-refresh started — every ${intervalMs / 1000}s`);
  autoRefreshTimer = setInterval(() => softRefreshLevel1(), intervalMs);
}

export function stopAutoRefresh() {
  clearInterval(autoRefreshTimer);
  autoRefreshTimer = null;
  console.log('[TV Enhancer] Auto-refresh stopped.');
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}


if (typeof window !== 'undefined' && !window.__tvEnhancerRefreshLoaded) {
  window.__tvEnhancerRefreshLoaded = true;
  window.tvEnhancer = window.tvEnhancer || {};
  Object.assign(window.tvEnhancer, {
    softRefreshLevel1,
    softRefreshLevel2,
    softRefreshLevel3,
    startAutoRefresh,
    stopAutoRefresh,
  });
  console.log('[TV Enhancer] market-refresh.js loaded.');
}
