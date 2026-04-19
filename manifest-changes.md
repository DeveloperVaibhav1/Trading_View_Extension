# manifest.json — Required changes for watermark-remover.js

Add these two sections to your existing manifest.json:

## 1. Add host_permissions entry:
```json
"host_permissions": [
  "https://s3.tradingview.com/*",
  "https://*.tradingview.com/*"
]
```

## 2. Add the new content_script entry to your "content_scripts" array:
```json
{
  "matches": ["https://s3.tradingview.com/*"],
  "js": ["watermark-remover.js"],
  "all_frames": true,
  "run_at": "document_start"
}
```

## Full manifest.json "content_scripts" section should look like:
```json
"content_scripts": [
  {
    "matches": ["https://www.tradingview.com/*"],
    "js": ["content.js", "intervals.js"],
    "run_at": "document_end"
  },
  {
    "matches": ["https://s3.tradingview.com/*"],
    "js": ["watermark-remover.js"],
    "all_frames": true,
    "run_at": "document_start"
  }
]
```

## After editing manifest.json:
1. Go to chrome://extensions
2. Click the refresh icon on your TradingView Enhancer extension
3. Reload any open NSE Grid tabs
