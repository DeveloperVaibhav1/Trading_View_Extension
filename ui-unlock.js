

'use strict';



const UNLOCK_CSS = `

[class*="pro-badge"],
[class*="proBadge"],
[class*="plan-badge"],
[class*="planBadge"],
[class*="upgrade-badge"],
[class*="lock-icon"],
[class*="lockIcon"],
[class*="featureRestrict"],
[class*="featurelock"] {
  display: none !important;
}


[class*="pro-feature"]::after,
[class*="proFeature"]::after,
[class*="restricted"]::after,
[class*="locked"]::after {
  display: none !important;
}


[data-value="1S"],
[data-value="5S"],
[data-value="15S"],
[data-value="30S"],
[data-name*="seconds"],
[class*="intervalItem"][class*="locked"],
[class*="intervalItem"][class*="restricted"] {
  pointer-events: auto !important;
  opacity: 1 !important;
  cursor: pointer !important;
}


[data-name="multi-chart-layout"],
[class*="multiChartLayout"],
[class*="layoutButton"][class*="locked"],
[class*="layoutButton"][class*="restricted"],
[class*="layout-button--disabled"],
[aria-label*="Multiple charts"][class*="locked"] {
  pointer-events: auto !important;
  opacity: 1 !important;
  cursor: pointer !important;
}


[class*="featureNoAccess"],
[class*="noAccessOverlay"],
[class*="upgradeOverlay"],
[class*="restrictionOverlay"],
[class*="paywall-overlay"] {
  display: none !important;
  pointer-events: none !important;
}


[class*="planLabel"],
[class*="plan-label"],
[class*="intervalLabel"][class*="pro"],
[class*="badge"][class*="pro"] {
  display: none !important;
}


[class*="intervalItem"][class*="locked"] > *,
[class*="intervalItem"][class*="restricted"] > * {
  color: inherit !important;
  opacity: 1 !important;
}
`;


export function injectUnlockStyles() {
  const STYLE_ID = 'tv-enhancer-unlock-css';

  if (document.getElementById(STYLE_ID)) {
    console.log('[TV Enhancer] Unlock styles already injected.');
    return document.getElementById(STYLE_ID);
  }

  const style = document.createElement('style');
  style.id        = STYLE_ID;
  style.type      = 'text/css';
  style.innerHTML = UNLOCK_CSS;

  (document.head || document.documentElement).appendChild(style);
  console.log('[TV Enhancer] Unlock styles injected (cosmetic only — see ui-unlock.js header for capabilities).');

  return style;
}


export function removeUnlockStyles() {
  const el = document.getElementById('tv-enhancer-unlock-css');
  if (el) {
    el.remove();
    console.log('[TV Enhancer] Unlock styles removed.');
  }
}


export function suppressUpgradePopupOnClick() {
  const LOCKED_SELECTORS = [
    '[data-value="1S"]',
    '[data-value="5S"]',
    '[data-value="15S"]',
    '[class*="noAccessOverlay"]',
    '[class*="upgradeOverlay"]',
  ].join(', ');

  document.addEventListener('click', e => {
    const target = e.target.closest(LOCKED_SELECTORS);
    if (target) {
      e.stopPropagation();
      console.log('[TV Enhancer] Intercepted click on locked element — upgrade popup suppressed.');
    }
  }, true); 

  console.log('[TV Enhancer] Upgrade popup click-interceptor active.');
}


export function initUIUnlock() {
  injectUnlockStyles();
  suppressUpgradePopupOnClick();
}


if (typeof window !== 'undefined' && !window.__tvEnhancerUIUnlockLoaded) {
  window.__tvEnhancerUIUnlockLoaded = true;
  window.tvEnhancer = window.tvEnhancer || {};
  Object.assign(window.tvEnhancer, {
    initUIUnlock,
    injectUnlockStyles,
    removeUnlockStyles,
    suppressUpgradePopupOnClick,
  });
  initUIUnlock();
  console.log('[TV Enhancer] ui-unlock.js loaded.');
}
