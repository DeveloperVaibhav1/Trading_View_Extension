

'use strict';


export const INDIAN_INTERVALS = {
  '1m':   { label: '1 Min',   value: '1',   status: '✅' },
  '3m':   { label: '3 Min',   value: '3',   status: '✅' },
  '5m':   { label: '5 Min',   value: '5',   status: '✅' },
  '10m':  { label: '10 Min',  value: '10',  status: '✅' },
  '15m':  { label: '15 Min',  value: '15',  status: '✅' },
  '30m':  { label: '30 Min',  value: '30',  status: '✅' },

  '2m':   { label: '2 Min',   value: '2',   status: '⚠️' },
  '7m':   { label: '7 Min',   value: '7',   status: '⚠️' },
  '25m':  { label: '25 Min',  value: '25',  status: '⚠️' },
  '75m':  { label: '75 Min',  value: '75',  status: '⚠️' },  
  '125m': { label: '125 Min', value: '125', status: '⚠️' },  

  '1h':   { label: '1 Hour',  value: '60',  status: '✅' },
  '4h':   { label: '4 Hour',  value: '240', status: '✅' },
  '1D':   { label: 'Daily',   value: 'D',   status: '✅' },
  '1W':   { label: 'Weekly',  value: 'W',   status: '✅' },
  '1M':   { label: 'Monthly', value: 'M',   status: '✅' },

  '1S':   { label: '1 Sec',   value: '1S',  status: '❌' },
  '5S':   { label: '5 Sec',   value: '5S',  status: '❌' },
  '15S':  { label: '15 Sec',  value: '15S', status: '❌' },
};



function pressKey(key, overrides = {}) {
  const base = {
    key,
    code:       overrides.code      ?? `Key${key.toUpperCase()}`,
    keyCode:    overrides.keyCode   ?? key.charCodeAt(0),
    which:      overrides.keyCode   ?? key.charCodeAt(0),
    bubbles:    true,
    cancelable: true,
    composed:   true,   // crosses Shadow DOM boundaries
  };

  ['keydown', 'keypress', 'keyup'].forEach(type => {
    document.dispatchEvent(new KeyboardEvent(type, { ...base, ...overrides }));
  });
}


function typeString(text, delayMs = 60) {
  return new Promise(resolve => {
    let i = 0;
    function next() {
      if (i >= text.length) { resolve(); return; }
      pressKey(text[i], { keyCode: text.charCodeAt(i) });
      i++;
      setTimeout(next, delayMs);
    }
    next();
  });
}


export async function switchToInterval(intervalKey) {
  const interval = INDIAN_INTERVALS[intervalKey];

  if (!interval) {
    return { success: false, status: '❓', message: `Unknown interval key: ${intervalKey}` };
  }

  if (interval.status === '❌') {
    return {
      success: false,
      status: '❌',
      message: `${interval.label} is a seconds interval. This is blocked server-side and cannot be unlocked by any extension.`,
    };
  }

  focusChart();

  await sleep(120);

  await typeString(interval.value, 55);

  await sleep(40);
  pressKey('Enter', { code: 'Enter', keyCode: 13, which: 13 });

  console.log(`[TV Enhancer] Interval switch → ${interval.label} (${interval.value})`);

  return {
    success: true,
    status: interval.status,
    message: `Switched to ${interval.label}${interval.status === '⚠️' ? ' (may trigger upgrade popup on free accounts)' : ''}`,
  };
}


function focusChart() {

  const selectors = [
    'canvas.chart-markup-table',     
    '.chart-container',              
    '[class*="chart-markup-table"]', 
    '.layout__area--center',         
  ];

  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el) {
      el.click();
      console.log(`[TV Enhancer] Focused chart via: ${sel}`);
      return;
    }
  }

  console.warn('[TV Enhancer] Chart canvas not found; clicking body as fallback.');
  document.body.click();
}


function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}


if (typeof window !== 'undefined' && !window.__tvEnhancerIntervalsLoaded) {
  window.__tvEnhancerIntervalsLoaded = true;
  window.tvEnhancer = window.tvEnhancer || {};
  window.tvEnhancer.switchToInterval = switchToInterval;
  window.tvEnhancer.INDIAN_INTERVALS = INDIAN_INTERVALS;
  console.log('[TV Enhancer] indian-intervals.js loaded — window.tvEnhancer.switchToInterval() ready.');
}
