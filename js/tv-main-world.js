
'use strict';

const BLOCK_TEXT = /tradingview/i;

const _fillText = CanvasRenderingContext2D.prototype.fillText;
CanvasRenderingContext2D.prototype.fillText = function(text, x, y, maxWidth) {
  if (BLOCK_TEXT.test(text)) return;
  return maxWidth !== undefined
    ? _fillText.call(this, text, x, y, maxWidth)
    : _fillText.call(this, text, x, y);
};

const _strokeText = CanvasRenderingContext2D.prototype.strokeText;
CanvasRenderingContext2D.prototype.strokeText = function(text, x, y, maxWidth) {
  if (BLOCK_TEXT.test(text)) return;
  return maxWidth !== undefined
    ? _strokeText.call(this, text, x, y, maxWidth)
    : _strokeText.call(this, text, x, y);
};


const _drawImage = CanvasRenderingContext2D.prototype.drawImage;
CanvasRenderingContext2D.prototype.drawImage = function(image, ...args) {
  const canvas = this.canvas;
  if (canvas && args.length >= 2) {
    const isNineArg = args.length >= 8;
    const dx = isNineArg ? args[4] : args[0];
    const dy = isNineArg ? args[5] : args[1];
    const dw = args.length >= 4 ? (isNineArg ? args[6] : args[2]) : (image.naturalWidth  || image.width  || 0);
    const dh = args.length >= 4 ? (isNineArg ? args[7] : args[3]) : (image.naturalHeight || image.height || 0);
    const ch = canvas.height || 0;
    const cw = canvas.width  || 0;

    
    const inBrandZone =
      dy + dh > ch - 50 &&
      dh < 50 && dw < 220 &&
      (dx < 220 || dx + dw > cw - 220);

    if (inBrandZone) return;
  }
  return _drawImage.apply(this, [image, ...args]);
};



const AD_URL_PATTERNS = [
  'doubleclick',
  'googlesyndication',
  'googletagmanager',
  'adservice.google',
  'ads.tradingview',
  'imasdk.googleapis',
  'pagead',
];

const _fetch = window.fetch;
window.fetch = function(input, init) {
  const url = typeof input === 'string' ? input : (input?.url || '');
  if (AD_URL_PATTERNS.some(p => url.includes(p))) {
    return Promise.resolve(new Response('', { status: 200 }));
  }
  return _fetch.apply(this, arguments);
};

const _open = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function(method, url, ...rest) {
  if (typeof url === 'string' && AD_URL_PATTERNS.some(p => url.includes(p))) {
    return _open.call(this, method, 'about:blank', ...rest);
  }
  return _open.call(this, method, url, ...rest);
};

console.log('[TV-Enhancer] Ad fetch spoof active ✓');


console.log('[TV-Enhancer] Main-world canvas hooks active ✓');



