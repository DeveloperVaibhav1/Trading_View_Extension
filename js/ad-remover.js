'use strict';

function injectAdCSS() {
  if (document.getElementById('tv-enh-adcss')) return;
  const s = document.createElement('style');
  s.id = 'tv-enh-adcss';
  s.textContent = `
    [class*="adBlockerOverlay"],
    [class*="AdBlockerOverlay"],
    [class*="adblock-modal"],
    [class*="AdblockModal"],
    [class*="adBlockerModal"],
    [data-name="ad-blocker"],
    [class*="ad-blocker"],
    [id*="AdBlockModal"],
    [class*="js-ad-blocker-detected"],
    [class*="ad-slot"],
    [class*="adSlot"],
    [class*="AdSlot"],
    [class*="advertisement"],
    [class*="Advertisement"],
    [id*="google_ads"],
    [id*="div-gpt-ad"],
    [class*="gpt-ad"],
    [class*="dfp-ad"],
    iframe[src*="doubleclick"],
    iframe[src*="googlesyndication"],
    iframe[src*="googletagmanager"],
    iframe[src*="ads"],
    div[id^="ad-"],
    div[class^="ad-"],
    [class*="tv-dialog--adblock"],
    [class*="upgrade-to-remove-ads"],
    [class*="UpgradeToRemoveAds"],
    [class*="ad-free-plan"],
    [class*="bannerAd"],
    [class*="banner-ad"],
    [class*="native-ad"],
    [class*="nativeAd"],
    [class*="NativeAd"] {
      display: none !important;
      visibility: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
      height: 0 !important;
      width: 0 !important;
      overflow: hidden !important;
    }
    body.tv-dialog--adblock-shown {
      overflow: auto !important;
    }
  `;
  (document.head || document.documentElement).appendChild(s);
}

const AD_SELECTORS = [
  '[class*="adBlockerOverlay"]',
  '[class*="AdBlockerOverlay"]',
  '[data-name="ad-blocker"]',
  '[class*="ad-blocker-modal"]',
  '[class*="adBlockerModal"]',
  '[class*="tv-dialog--adblock"]',
  '[class*="upgrade-to-remove"]',
  '[class*="UpgradeToRemoveAds"]',
  'iframe[src*="doubleclick"]',
  'iframe[src*="googlesyndication"]',
  'iframe[src*="ads.tradingview"]',
  '[id^="div-gpt-ad"]',
  '[class*="gpt-ad"]',
  '[class*="native-ad"]',
  '[class*="nativeAd"]',
  '[class*="NativeAd"]',
];

function removeAdNodes() {
  AD_SELECTORS.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => el.remove());
  });
  document.body?.style.removeProperty('overflow');
  document.documentElement.style.removeProperty('overflow');
}

let adsQueued = false;
const adsObserver = new MutationObserver(() => {
  if (adsQueued) return;
  adsQueued = true;
  requestAnimationFrame(() => {
    adsQueued = false;
    removeAdNodes();
  });
});

function initAds() {
  injectAdCSS();
  removeAdNodes();
  adsObserver.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
  [500, 1000, 2000, 4000, 8000].forEach(t => setTimeout(removeAdNodes, t));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAds);
} else {
  initAds();
}

console.log('[TV-Enhancer] ad-remover active ✓');