# MessageSpace for LinkedIn

MessageSpace gives LinkedIn's full Messaging page more room. It can remove layout width limits, hide the right sidebar, and compact the composer. You can adjust the conversation list width and message box height from the extension popup.

![Before and after: MessageSpace gives the active LinkedIn conversation more room](docs/before-after.svg)

## Install from source

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
3. Click **Load unpacked** and select the `wide-messaging` folder.
4. Open [LinkedIn Messaging](https://www.linkedin.com/messaging/) and refresh the page.
5. Open the MessageSpace toolbar popup to adjust the layout.

## Features

- Remove the Messaging page width limit.
- Hide the right sidebar to give conversations more room.
- Adjust the conversation list width.
- Adjust the message box height from 24 to 64 pixels.
- Keep the send toolbar compact.

Settings are stored in `chrome.storage.sync`. The extension only applies CSS on LinkedIn paths beginning with `/messaging` and does not send message content to an external server.

## Development notes

The extension uses Manifest V3 and has no build step or third-party dependencies. LinkedIn may change its page structure, which can require updating selectors in `wide-messaging/content.js` and `wide-messaging/content.css`.

## License

MIT. See [LICENSE](LICENSE).

MessageSpace is an independent project and is not affiliated with or endorsed by LinkedIn.
