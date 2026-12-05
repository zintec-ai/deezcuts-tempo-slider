// Runs in the ISOLATED world of soundcloud.com, at document_idle. Needs
// fader.js. The popup registers this script only when the user sets
// SoundCloud support to on (see popup.js).
//
// soundcloud.com plays audio in the page itself, not in a widget frame. Thus
// this script talks directly to main_world.js in the same document. It does
// not use protocol.js or ui.js, and it has no connection to deezcuts.io.
// soundcloud.com gives no BPM to the fader, so the BPM shows as unknown.

(() => {
  "use strict";

  // Keep these names the same as in main_world.js.
  const EVT_SET = "tempo-slider:set";
  const EVT_READY = "tempo-slider:ready";

  // The fader goes directly before this element of the footer player, thus
  // between the volume control and the track badge.
  const SLOT_SELECTOR = ".playControls__elements > .playControls__soundBadge";

  const settings = { pct: 0, preservesPitch: true };

  function send() {
    const detail = JSON.stringify({ rate: 1 + settings.pct / 100, preservesPitch: settings.preservesPitch });
    document.dispatchEvent(new CustomEvent(EVT_SET, { detail }));
  }

  const fader = TempoFader.create({
    orientation: "horizontal",
    dividers: true,
    onChange: (next) => {
      Object.assign(settings, next);
      send();
    },
  });
  // The footer player of soundcloud.com is 48 px high and can be light or
  // dark. Give the fader the colors of the page, if the page defines them.
  const colors = {
    "--player-bar-text": "var(--font-primary-color, #f4f0e7)",
    "--player-bar-text-muted": "var(--font-secondary-color, #c3bdb4)",
    "--player-bar-text-faint": "var(--font-secondary-color, #a9a39a)",
    "--player-bar-signal": "#f50",
    "--player-hero-signal-deep": "#c40",
    "--player-bar-control": "var(--surface-color, #2c2a26)",
    "--player-bar-track": "var(--highlight-color, #3c3935)",
    "--player-bar-edge": "var(--font-secondary-color, #50473f)",
  };
  for (const [name, value] of Object.entries(colors)) fader.host.style.setProperty(name, value);

  // The line height of the site goes into the fader and makes it higher than
  // the footer. Set the usual value of the browser again.
  fader.host.style.lineHeight = "normal";

  // The site can render the footer again. Put the fader back when necessary.
  function mount() {
    const anchor = document.querySelector(SLOT_SELECTOR);
    if (anchor && anchor.previousElementSibling !== fader.host) anchor.before(fader.host);
  }
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      mount();
    });
  }).observe(document.documentElement, { childList: true, subtree: true });

  document.addEventListener(EVT_READY, send);
  mount();
  send();
})();
