// The one setting: use the tempo fader on soundcloud.com. The setting is the
// optional permission for soundcloud.com. The background script, the
// extension menu and the welcome page use this file.

// eslint-disable-next-line no-var
var SoundCloudSetting = (() => {
  "use strict";

  const api = globalThis.browser ?? globalThis.chrome;
  const ORIGINS = { origins: ["https://soundcloud.com/*"] };

  const isOn = () => api.permissions.contains(ORIGINS);

  // Call this directly in a user action: Firefox permits the permission
  // request only there. Thus no "await" can come before the call.
  const set = (on) => (on ? api.permissions.request(ORIGINS) : api.permissions.remove(ORIGINS));

  function onChange(listener) {
    api.permissions.onAdded.addListener(listener);
    api.permissions.onRemoved.addListener(listener);
  }

  async function reloadTabs() {
    const tabs = await api.tabs.query({ url: ORIGINS.origins });
    for (const tab of tabs) await api.tabs.reload(tab.id);
    return tabs.length;
  }

  return { isOn, set, onChange, reloadTabs };
})();
