const DEFAULTS = {
  wide: true,
  noaside: true,
  compact: true,
  composerHeight: 48,
  conversationListWidth: 22
};

chrome.storage.sync.get(DEFAULTS, (stored) => {
  for (const [key, fallback] of Object.entries(DEFAULTS)) {
    if (key === 'composerHeight' || key === 'conversationListWidth') continue;
    const checkbox = document.getElementById(key);
    checkbox.checked = stored[key] ?? fallback;
    checkbox.addEventListener('change', () => {
      chrome.storage.sync.set({ [key]: checkbox.checked });
    });
  }

  for (const key of ['composerHeight', 'conversationListWidth']) {
    const slider = document.getElementById(key);
    const output = document.getElementById(`${key}Value`);
    slider.value = stored[key] ?? DEFAULTS[key];
    const unit = key === 'conversationListWidth' ? '%' : 'px';
    output.value = `${slider.value}${unit}`;
    output.textContent = `${slider.value}${unit}`;
    slider.addEventListener('input', () => {
      output.value = `${slider.value}${unit}`;
      output.textContent = `${slider.value}${unit}`;
    });
    // Save on release, rather than every pointer movement, to respect the
    // write limits of chrome.storage.sync.
    slider.addEventListener('change', () => {
      chrome.storage.sync.set({ [key]: Number(slider.value) });
    });
  }
});
