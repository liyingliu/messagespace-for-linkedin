(() => {
  'use strict';

  const DEFAULTS = {
    wide: true,
    noaside: true,
    compact: true,
    composerHeight: 48,
    conversationListWidth: 22
  };
  const SELECTORS = {
    // Current LinkedIn uses generated class names on messaging nodes. Use the
    // semantic composer/main/aside elements as fallbacks, then retain older
    // class-prefix selectors for layouts where they still exist.
    messageAnchor: [
      '[contenteditable="true"][role="textbox"]',
      '[class*="msg-conversations-container"]',
      '[class*="msg-s-message-list"]',
      'main'
    ],
    aside: 'aside, [role="complementary"], [class*="scaffold-layout__aside"]'
  };

  let settings = { ...DEFAULTS };
  let lastPath = location.pathname;
  let timer;

  function onMessagingPage() {
    return location.pathname.startsWith('/messaging');
  }

  function markAncestors() {
    // Find the deepest messaging node first. A semantic <main> can be wider
    // than LinkedIn's centered, max-width conversation shell, so marking main
    // alone leaves the actual two-column conversation grid constrained.
    const anchor = SELECTORS.messageAnchor
      .map((selector) => document.querySelector(selector))
      .find(Boolean);
    if (!anchor) return;

    let conversationGridMarked = false;
    let mainPanelMarked = false;
    let scaffoldGridMarked = false;
    let composerGrid;
    for (let node = anchor; node && node !== document.body; node = node.parentElement) {
      node.setAttribute('data-wm-ancestor', '1');
      if (!composerGrid && getComputedStyle(node).display === 'grid') {
        composerGrid = node;
        node.setAttribute('data-wm-composer-grid', '1');
      }
      if (!mainPanelMarked && node.tagName === 'SECTION') {
        node.setAttribute('data-wm-main-panel', '1');
        mainPanelMarked = true;
      }
      if (!scaffoldGridMarked && getComputedStyle(node).display === 'grid' &&
          getComputedStyle(node).gridTemplateColumns.includes('col-start')) {
        node.setAttribute('data-wm-scaffold-grid', '1');
        if (node.parentElement) node.parentElement.setAttribute('data-wm-scaffold-shell', '1');
        scaffoldGridMarked = true;
      }
      // LinkedIn's current messaging shell is a two-column CSS grid. Mark the
      // grid itself so we can let the conversation column absorb free space.
      if (!conversationGridMarked && getComputedStyle(node).display === 'grid') {
        const tracks = getComputedStyle(node).gridTemplateColumns
          .trim().split(/\s+/).filter(Boolean);
        if (tracks.length >= 2) {
          node.setAttribute('data-wm-conversation-grid', '1');
          if (node.parentElement) node.parentElement.setAttribute('data-wm-layout-root', '1');
          conversationGridMarked = true;
        }
      }
      const parent = node.parentElement;
      if (!parent) continue;
      for (const sibling of parent.children) {
        if (sibling === node) continue;
        if (sibling.matches(SELECTORS.aside) || /aside/i.test(String(sibling.className))) {
          sibling.setAttribute('data-wm-hide', '1');
        }
      }
    }

    if (composerGrid) {
      // LinkedIn's composer is a grid containing a tall editor row and a
      // separate attachment/send toolbar. Mark those structural pieces rather
      // than relying on its generated class names.
      let editorRowMarked = false;
      for (let node = anchor; node && node !== composerGrid; node = node.parentElement) {
        node.setAttribute('data-wm-editor-wrapper', '1');
        if (node === anchor.parentElement) node.setAttribute('data-wm-editor-shell', '1');
        if (node === anchor.parentElement?.parentElement) node.setAttribute('data-wm-editor-surface', '1');
        if (!editorRowMarked && node.querySelector('button[aria-label="Expand"]')) {
          node.setAttribute('data-wm-editor-row', '1');
          editorRowMarked = true;
        }
        if (node.querySelectorAll('button').length >= 5) {
          node.setAttribute('data-wm-composer-shell', '1');
          break;
        }
      }

      const sendButton = [...composerGrid.querySelectorAll('button')].find((button) =>
        (button.innerText || '').trim() === 'Send' ||
        (button.getAttribute('aria-label') || '').trim() === 'Send'
      );
      if (sendButton) {
        for (let node = sendButton.parentElement; node && node !== composerGrid; node = node.parentElement) {
          if (!node.contains(anchor) && node.querySelectorAll('button').length >= 4) {
            node.setAttribute('data-wm-send-toolbar', '1');
            break;
          }
        }
      }
    }
  }

  function apply() {
    const root = document.documentElement;
    const active = onMessagingPage();
    const composerHeight = Math.min(64, Math.max(24, Number(settings.composerHeight) || 48));
    const conversationListWidth = Math.min(36, Math.max(16, Number(settings.conversationListWidth) || 22));
    root.classList.toggle('wm-wide', active && settings.wide);
    root.classList.toggle('wm-noaside', active && settings.noaside);
    root.classList.toggle('wm-compact', active && settings.compact);
    root.style.setProperty('--wm-composer-height', `${composerHeight}px`);
    root.style.setProperty('--wm-list-width', `${conversationListWidth}%`);
    if (active) markAncestors();
  }

  chrome.storage.sync.get(DEFAULTS, (stored) => {
    settings = { ...DEFAULTS, ...stored };
    apply();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    for (const [key, change] of Object.entries(changes)) {
      if (key in DEFAULTS) settings[key] = change.newValue;
    }
    apply();
  });

  new MutationObserver(() => {
    const path = location.pathname;
    if (path !== lastPath) lastPath = path;
    clearTimeout(timer);
    timer = setTimeout(apply, 200);
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
