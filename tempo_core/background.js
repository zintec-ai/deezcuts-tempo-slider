// Registers the soundcloud.com scripts while the setting is on, and removes
// them when it is off. Opens the welcome page after an install, and one time
// after an update from a version without SoundCloud support.

(() => {
  "use strict";

  // Chrome runs this file as a service worker and must load setting.js here.
  // The Firefox manifest loads setting.js before this file.
  if (!globalThis.SoundCloudSetting) importScripts("setting.js");

  const api = globalThis.browser ?? globalThis.chrome;
  const ORIGINS = { origins: ["https://soundcloud.com/*"] };
  const SCRIPTS = [
    { id: "soundcloud-engine", matches: ORIGINS.origins, js: ["main_world.js"], runAt: "document_start", world: "MAIN" },
    { id: "soundcloud-controller", matches: ORIGINS.origins, js: ["fader.js", "soundcloud_controller.js"], runAt: "document_idle" },
  ];
  const ids = SCRIPTS.map((s) => s.id);

  async function apply() {
    const allowed = await SoundCloudSetting.isOn();
    const present = (await api.scripting.getRegisteredContentScripts({ ids })).map((s) => s.id);
    if (present.length > 0) await api.scripting.unregisterContentScripts({ ids: present });
    if (allowed) await api.scripting.registerContentScripts(SCRIPTS);
    console.info("[tempo-slider] soundcloud.com support:", allowed ? "on" : "off");
  }

  // One run at a time, because two runs at once can register an ID two times.
  let queue = Promise.resolve();
  const sync = () => {
    queue = queue.then(apply).catch((err) => console.error("[tempo-slider]", err));
  };

  SoundCloudSetting.onChange(sync);
  // An install, an update or a reload can remove the registration.
  api.runtime.onInstalled.addListener(sync);
  api.runtime.onStartup.addListener(sync);
  api.runtime.onInstalled.addListener(({ reason, previousVersion }) => {
    const fromOldVersion = reason === "update" && /^0\.[0-7]\./.test(previousVersion ?? "");
    if (reason === "install" || fromOldVersion) api.tabs.create({ url: api.runtime.getURL("welcome.html") });
  });
  sync();
})();
