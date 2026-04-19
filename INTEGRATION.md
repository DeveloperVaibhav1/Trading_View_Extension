# TV Enhancer — Integration Notes for watermark-remover v2

## Why your v1 didn't work

TradingView paints its logo using `CanvasRenderingContext2D.fillText()` and
`drawImage()` on a `<canvas>` element (visible in the screenshot as
`canvas[data-qa-id="pane-top-canvas"]`).  CSS `display:none` has zero effect
on canvas-drawn content — you're hiding a bucket but the paint is already on
the wall inside it.

---

## manifest.json — required entries

```json
{
  "manifest_version": 3,
  "content_scripts": [
    {
      "matches": [
        "https://*.tradingview.com/*",
        "https://s3.tradingview.com/*",
        "https://in.tradingview.com/*"
      ],
      "js": ["watermark-remover.js"],
      "run_at": "document_start",   
      "all_frames": true             
    }
  ],
  "permissions": ["scripting"],
  "host_permissions": [
    "https://*.tradingview.com/*"
  ]
}
```

> ⚠️ `run_at: document_start` is mandatory.  The canvas prototype hooks must
> be installed *before* TradingView's own scripts execute.  If you use
> `document_idle` or `document_end`, TV's rendering pipeline is already
> running and the hooks arrive too late.

---

## How each layer works

| Layer | Technique | What it kills |
|-------|-----------|---------------|
| 1 | `<script>` injected into main JS world overrides `CanvasRenderingContext2D.prototype.fillText` / `strokeText` / `drawImage` | Logo text painted directly on canvas (the primary mechanism) |
| 2 | Post-render canvas overlay: sample background color then `fillRect` over watermark zones | Any residual image-based logo in the bottom 32px of each pane |
| 3 | CSS blanket with attribute selectors | Widget-embed DOM footer, "Powered by" links, any non-canvas branding |
| 4 | `MutationObserver` + `setInterval(1000)` + RAF throttle | Re-applies layers after every bar update / navigation / dynamic re-render |

---

## Troubleshooting

**Logo still visible after install**
→ Check DevTools > Sources > Content Scripts — confirm the file is loaded.
→ Confirm `run_at` is `document_start` in manifest.
→ Hard-refresh with Ctrl+Shift+R (bypasses cache).

**Canvas hook not intercepting (isolated world issue)**
→ The `injectMainWorldScript()` function writes a `<script>` tag to bypass
   MV3 isolation.  If your CSP blocks inline scripts, add to manifest:
```json
"content_security_policy": {
  "extension_pages": "script-src 'self'; object-src 'self'"
}
```
   Or move the main-world payload to a separate `.js` file and use
   `chrome.scripting.executeScript({ world: "MAIN", ... })` from your
   background service worker instead.

**Still seeing logo after a few seconds (canvas repaint)**
→ The `setInterval(patchAllCanvases, 1000)` loop should handle this.
   If TV is repainting faster, reduce the interval to 250ms (watch CPU usage).

**Background color patch is wrong shade**
→ `sampleCanvasBg()` reads pixel [4,4] of the canvas.  If the chart has a
   custom background, this adapts automatically.  For cross-origin iframes
   where `getImageData` throws, it falls back to `#131722` (TV dark default).
   Add your theme's hex as an additional fallback if needed.
