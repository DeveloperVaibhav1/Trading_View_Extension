
'use strict';

const STORAGE_KEY = 'tvEnhancer_indices';


export const INDIAN_INDICES = {
  NIFTY: {
    label:       'Nifty 50',
    symbol:      'NSE:NIFTY50',
    altSymbols:  ['NSE:NIFTY', 'TVC:NIFTY'],
    color:       '#2962ff',
    defaultInterval: '15',
  },
  BANKNIFTY: {
    label:       'Bank Nifty',
    symbol:      'NSE:BANKNIFTY',
    altSymbols:  ['NSE:BANKNIFTY'],
    color:       '#ff6d00',
    defaultInterval: '5',
  },
  FINNIFTY: {
    label:       'Fin Nifty',
    symbol:      'NSE:FINNIFTY',
    altSymbols:  [],
    color:       '#00897b',
    defaultInterval: '15',
  },
  MIDCPNIFTY: {
    label:       'Midcap Nifty',
    symbol:      'NSE:MIDCPNIFTY',
    altSymbols:  [],
    color:       '#7b1fa2',
    defaultInterval: '30',
  },
  SENSEX: {
    label:       'BSE Sensex',
    symbol:      'BSE:SENSEX',
    altSymbols:  ['TVC:SENSEX'],
    color:       '#c62828',
    defaultInterval: '15',
  },
};


function buildDefaultStorage() {
  const profiles = {};
  for (const [key, meta] of Object.entries(INDIAN_INDICES)) {
    profiles[key] = {
      symbol:    meta.symbol,
      interval:  meta.defaultInterval,
      label:     '—',         
      updatedAt: null,
    };
  }
  return {
    activeIndex: 'NIFTY',
    profiles,
  };
}


export async function loadStorage() {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  const saved  = result[STORAGE_KEY] || {};
  const defaults = buildDefaultStorage();

  
  return {
    ...defaults,
    ...saved,
    profiles: {
      ...defaults.profiles,
      ...(saved.profiles || {}),
    },
  };
}


async function saveStorage(data) {
  await chrome.storage.local.set({ [STORAGE_KEY]: data });
}



export async function saveIndexProfile(indexKey, interval, label = '') {
  if (!INDIAN_INDICES[indexKey]) {
    throw new Error(`Unknown index key: ${indexKey}`);
  }

  const data = await loadStorage();
  data.profiles[indexKey] = {
    ...data.profiles[indexKey],
    symbol:    INDIAN_INDICES[indexKey].symbol,
    interval,
    label:     label || interval,
    updatedAt: Date.now(),
  };

  await saveStorage(data);
  console.log(`[TV Enhancer] Saved profile: ${indexKey} → ${interval} (${label})`);
}


export async function setActiveIndex(indexKey) {
  if (!INDIAN_INDICES[indexKey]) {
    throw new Error(`Unknown index key: ${indexKey}`);
  }

  const data = await loadStorage();
  data.activeIndex = indexKey;
  await saveStorage(data);
  console.log(`[TV Enhancer] Active index set to: ${indexKey}`);
}


export async function getIndexProfile(indexKey) {
  const data = await loadStorage();
  return data.profiles[indexKey] || null;
}


export async function getAllProfiles() {
  const data = await loadStorage();
  return data.profiles;
}


export async function reapplyOnLoad(switchIntervalFn) {
  if (!isChartPage()) return;

  const data = await loadStorage();
  const activeKey     = data.activeIndex;
  const activeProfile = data.profiles[activeKey];

  if (!activeProfile?.interval) {
    console.log('[TV Enhancer] No saved profile to reapply.');
    return;
  }

  console.log(
    `[TV Enhancer] Reapplying saved profile: ${activeKey} → ${activeProfile.interval}`
  );


  await waitForChartReady();


  const currentSymbol = detectCurrentSymbolFromURL();
  if (currentSymbol && !symbolMatchesIndex(currentSymbol, INDIAN_INDICES[activeKey])) {
    console.log(`[TV Enhancer] Current symbol (${currentSymbol}) differs from saved (${activeKey}). Skipping auto-reapply.`);
    return;
  }


  if (typeof switchIntervalFn === 'function') {
    const result = await switchIntervalFn(activeProfile.interval);
    console.log('[TV Enhancer] Reapply result:', result.message);
  } else {

    console.warn('[TV Enhancer] switchIntervalFn not provided. Interval not reapplied.');
  }
}



export function watchStorageChanges(onProfileChange) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (!changes[STORAGE_KEY]) return;

    const newData = changes[STORAGE_KEY].newValue;
    const oldData = changes[STORAGE_KEY].oldValue || {};

    const newActiveKey = newData?.activeIndex;
    const newProfile   = newData?.profiles?.[newActiveKey];
    const oldProfile   = oldData?.profiles?.[newActiveKey];

    
    const intervalChanged = newProfile?.interval !== oldProfile?.interval;
    const indexChanged    = newActiveKey !== oldData?.activeIndex;

    if ((intervalChanged || indexChanged) && newProfile) {
      console.log(`[TV Enhancer] Storage change detected: ${newActiveKey} → ${newProfile.interval}`);
      onProfileChange(newProfile, newActiveKey);
    }
  });
}


function isChartPage() {
  return window.location.hostname.includes('tradingview.com') &&
         (window.location.pathname.includes('/chart') ||
          window.location.search.includes('symbol='));
}

function detectCurrentSymbolFromURL() {
  try {
    const url = new URL(window.location.href);
    const sym = url.searchParams.get('symbol');
    return sym ? decodeURIComponent(sym) : null;
  } catch (_) {
    return null;
  }
}

function symbolMatchesIndex(currentSymbol, indexMeta) {
  const normalized = currentSymbol.toUpperCase();
  const allSymbols = [indexMeta.symbol, ...indexMeta.altSymbols].map(s => s.toUpperCase());
  return allSymbols.some(s => normalized.includes(s.split(':')[1]));
}


function waitForChartReady(timeoutMs = 10000) {
  const CHART_SELECTORS = [
    'canvas.chart-markup-table',
    '[class*="chart-markup-table"]',
    '.chart-container canvas',
  ];

  return new Promise((resolve) => {
    const start = Date.now();

    const poll = () => {
      const found = CHART_SELECTORS.some(sel => document.querySelector(sel));
      if (found) {
        console.log('[TV Enhancer] Chart canvas ready.');
        resolve();
      } else if (Date.now() - start < timeoutMs) {
        setTimeout(poll, 300);
      } else {
        console.warn('[TV Enhancer] Chart canvas not found after timeout — proceeding anyway.');
        resolve();
      }
    };

    poll();
  });
}


if (typeof window !== 'undefined' && !window.__tvEnhancerStorageLoaded) {
  window.__tvEnhancerStorageLoaded = true;
  window.tvEnhancer = window.tvEnhancer || {};
  Object.assign(window.tvEnhancer, {
    INDIAN_INDICES,
    saveIndexProfile,
    setActiveIndex,
    getIndexProfile,
    getAllProfiles,
    reapplyOnLoad,
    watchStorageChanges,
    loadStorage,
  });
  console.log('[TV Enhancer] index-storage.js loaded.');
}
