// The extension menu and the welcome page use this script. Both have the
// elements #soundcloud (checkbox or button), #status and #reload.

(() => {
  "use strict";

  const control = document.getElementById("soundcloud");
  const status = document.getElementById("status");
  const reload = document.getElementById("reload");
  const isBox = control.type === "checkbox";
  let isOn = false;

  async function show() {
    isOn = await SoundCloudSetting.isOn();
    if (isBox) control.checked = isOn;
    else control.textContent = isOn ? "Enabled on SoundCloud ✓" : "Enable on SoundCloud";
    control.disabled = !isBox && isOn;
  }

  control.addEventListener(isBox ? "change" : "click", async () => {
    const on = isBox ? control.checked : true;
    const change = SoundCloudSetting.set(on); // no "await" before this line
    status.textContent = "";
    try {
      if (await change) {
        status.textContent = `${on ? "On" : "Off"}. Reload open SoundCloud tabs. The music stops then.`;
        reload.hidden = false;
      } else {
        status.textContent = "The browser did not give the permission.";
      }
    } catch (err) {
      console.error("[tempo-slider]", err);
      status.textContent = `Error: ${err.message}`;
    }
    await show();
  });

  reload.addEventListener("click", async () => {
    // Without the permission, the extension cannot find the tabs.
    const count = isOn ? await SoundCloudSetting.reloadTabs() : 0;
    status.textContent = count
      ? `Reloaded ${count} tab(s).`
      : isOn
        ? "No SoundCloud tab is open."
        : "Reload your SoundCloud tabs with F5.";
    reload.hidden = true;
  });

  SoundCloudSetting.onChange(show);
  show();
})();
