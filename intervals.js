'use strict';

const INTERVAL_MAP = {
  '1': '1',
  '2': '5',
  '3': '15',
  '4': '30',
  '5': '60',
  '6': '240',
  '7': 'D',
  '8': 'W',
};

function makeKeyEvent(type, key, options = {}) {
  return new KeyboardEvent(type, {
    key,
    code: options.code || `Key${key.toUpperCase()}`,
    keyCode: options.keyCode || key.charCodeAt(0),
    which: options.keyCode || key.charCodeAt(0),
    bubbles: true,
    cancelable: true,
    composed: true,
    ...options,
  });
}

function pressKey(key, extraOptions = {}) {
  ['keydown', 'keypress', 'keyup'].forEach(type => {
    document.dispatchEvent(makeKeyEvent(type, key, extraOptions));
  });
}

function switchInterval(intervalStr) {
  const chars = intervalStr.split('');
  let delay = 0;

  chars.forEach(char => {
    setTimeout(() => pressKey(char), delay);
    delay += 50;
  });

  setTimeout(() => {
    pressKey('Enter', { code: 'Enter', keyCode: 13 });
  }, delay + 50);

  console.log(`[TV Enhancer] Switching to interval: ${intervalStr}`);
}

document.addEventListener('keydown', e => {
  if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;

  const mapped = INTERVAL_MAP[e.key];
  if (!mapped) return;

  e.preventDefault();
  e.stopPropagation();

  switchInterval(mapped);
}, true);

console.log('[TV Enhancer] intervals.js active — Alt+1…8 shortcuts loaded.');