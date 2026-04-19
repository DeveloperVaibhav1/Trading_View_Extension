

'use strict';


const SELECTOR_LIST = [

  '[data-dialog-name*="upgrade"]',
  '[data-dialog-name*="gopro"]',
  '[data-name="upgrade-to-pro-dialog"]',
  '[class*="upgradeToProPopup"]',
  '[class*="bannerWrapper"]',
  '[class*="tv-dialog--popup"]',   

  
  '.tv-header__hisory-star-button',  
  '.tv-main-toolbar__secondary-group > a[href*="pricing"]',

  
  '#tv-header-upgrade-button',

 
];


const UPGRADE_TEXT_PATTERNS = [
  /upgrade to pro/i,
  /get more indicators/i,
  /unlock .* feature/i,
];



function hideElement(el) {
  if (el && !el.dataset.tvEnhancerHidden) {
    el.style.setProperty('display', 'none', 'important');
    el.dataset.tvEnhancerHidden = '1';
  }
}


function scanAndHide(root = document) {

  SELECTOR_LIST.forEach(selector => {
    try {
      root.querySelectorAll(selector).forEach(hideElement);
    } catch (e) {

      console.warn('[TV Enhancer] Bad selector:', selector, e.message);
    }
  });

  
  if (root !== document) {
    const candidates = root.querySelectorAll
      ? root.querySelectorAll('button, a, [role="button"], [role="dialog"]')
      : [];

    candidates.forEach(el => {
      const text = el.textContent || '';
      if (UPGRADE_TEXT_PATTERNS.some(re => re.test(text))) {
        const target = el.closest('[class*="dialog"], [class*="popup"], [class*="banner"], [class*="overlay"]') || el;
        hideElement(target);
      }
    });
  }
}


let debounceTimer = null;

const observer = new MutationObserver(mutations => {

  const hasNewElements = mutations.some(m =>
    [...m.addedNodes].some(n => n.nodeType === Node.ELEMENT_NODE)
  );
  if (!hasNewElements) return;

  
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    mutations.forEach(m => {
      m.addedNodes.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          
          scanAndHide(node);

          SELECTOR_LIST.forEach(sel => {
            try { if (node.matches(sel)) hideElement(node); } catch (_) {}
          });
        }
      });
    });
  }, 16);
});


scanAndHide(document);


observer.observe(document.body, {
  childList: true,
  subtree: true,

});




console.log('[TV Enhancer] content.js active — MutationObserver watching.');


