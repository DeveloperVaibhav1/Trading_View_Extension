'use strict';


function computeTiles(sw, sh, count) {
  const hw  = Math.floor(sw / 2);
  const hw2 = sw - hw;          
  const hh  = Math.floor(sh / 2);
  const hh2 = sh - hh;          

  if (count === 2) {
    return [
      { left: 0,       top: 0, width: hw  + 1, height: sh }, 
      { left: hw,      top: 0, width: hw2,      height: sh },
    ];
  }

  if (count === 3) {
    return [
      { left: 0,  top: 0,  width: hw  + 1, height: sh       }, 
      { left: hw, top: 0,  width: hw2,     height: hh  + 1  }, 
      { left: hw, top: hh, width: hw2,     height: hh2      }, 
    ];
  }

  if (count === 4) {
    return [
      { left: 0,  top: 0,  width: hw  + 1, height: hh  + 1 }, 
      { left: hw, top: 0,  width: hw2,     height: hh  + 1 }, 
      { left: 0,  top: hh, width: hw  + 1, height: hh2     }, 
      { left: hw, top: hh, width: hw2,     height: hh2     }, 
    ];
  }

  return [];
}

async function openTiledWindows(urls, sw, sh) {
  const tiles   = computeTiles(sw, sh, urls.length);
  const results = [];

  for (let i = 0; i < urls.length; i++) {
    const tile = tiles[i];
    try {
      const win = await chrome.windows.create({
        url:     urls[i],
        type:    'popup',
        left:    tile.left,
        top:     tile.top,
        width:   tile.width,
        height:  tile.height,
        focused: i === 0,
      });
      results.push({ success: true, windowId: win.id, url: urls[i] });
    } catch (err) {
      results.push({ success: false, url: urls[i], error: err.message });
    }
  }

  return results;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === 'OPEN_TILED') {
    const { urls, screenWidth, screenHeight } = message.payload;

    if (!Array.isArray(urls) || ![2, 3, 4].includes(urls.length)) {
      sendResponse({ error: 'urls must be an array of length 2, 3, or 4' });
      return false;
    }

    openTiledWindows(urls, screenWidth, screenHeight)
      .then(results => sendResponse({ results }))
      .catch(err    => sendResponse({ error: err.message }));

    return true;
  }
});

console.log('[TV Enhancer] background.js running.');