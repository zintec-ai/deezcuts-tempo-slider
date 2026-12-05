// Shows the parts of the welcome page that depend on the browser or on the
// setting: the screenshot of the permission prompt and the help for private
// windows. The private window help shows only while SoundCloud is enabled.

(() => {
  "use strict";

  const api = globalThis.browser ?? globalThis.chrome;
  const firefox = location.protocol === "moz-extension:";

  // The screenshot is optional. Show it only if the file is in the package.
  const image = document.getElementById("prompt-image");
  image.addEventListener("load", () => (image.hidden = false));
  image.src = `welcome/prompt-${firefox ? "firefox" : "chrome"}.png`;

  // An extension cannot request access to private windows. The user must set
  // it in the browser. Chrome permits a link to that page, Firefox does not.
  document.getElementById(firefox ? "private-firefox" : "private-chrome").hidden = false;
  document.getElementById("private-open").addEventListener("click", () => {
    api.tabs.create({ url: `chrome://extensions/?id=${api.runtime.id}` });
  });

  async function showPrivateState() {
    const allowed = await api.extension.isAllowedIncognitoAccess();
    document.getElementById("private-state").textContent = allowed
      ? "Private windows: allowed ✓"
      : "Private windows: not allowed";
  }
  async function showPrivateSection() {
    document.getElementById("private").hidden = !(await SoundCloudSetting.isOn());
  }
  SoundCloudSetting.onChange(showPrivateSection);
  showPrivateSection();

  window.addEventListener("focus", showPrivateState);
  showPrivateState();
})();
