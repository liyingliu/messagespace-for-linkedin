# MessageSpace for LinkedIn

A local Chrome Manifest V3 extension that gives LinkedIn's full Messaging page more room. It can remove layout width limits, hide the right sidebar, and compact the composer. The popup lets users tune the conversation list width (16–36% of available width) and message box height (24–64 px); the send toolbar uses a compact fixed height.

## Load in Chrome

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Choose **Load unpacked** and select this `wide-messaging` folder.
3. Open `https://www.linkedin.com/messaging/` and refresh.
4. Use the extension popup to toggle the options.

## Notes

- Defaults are on; settings are stored with `chrome.storage.sync`. Slider values are saved when the slider is released.
- The content script only changes styles on paths beginning `/messaging`.
- LinkedIn's DOM class names can change. If a control has no visible effect, inspect the current page and update the selectors in `content.js` and `content.css`.
- The selectors have been inspected against an authenticated LinkedIn session; LinkedIn may change its generated DOM structure over time.
- Not affiliated with LinkedIn.
