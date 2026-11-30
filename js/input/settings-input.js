"use strict";

/* =========================================================
   INPUT / SETTINGS – the controls in the Settings panel
   Uses: ui/dom.js, ui/settings-panel.js, audio/*
   ========================================================= */

settingsBtn.addEventListener("click", () => {
  toggleSettingsPanel();
  playTick();
});

// Table style: repaint the table straight away.
tableStyleOptionsEl.addEventListener("click", (event) => {
  const option = event.target.closest(".style-option");
  if (!option || option.dataset.style === settings.tableStyle) return;
  updateSetting("tableStyle", option.dataset.style);
  applyTableStyle();
  playTick();
  showMessage(`Table style: ${getTableStyle().name}`);
});

// Sliders: "input" fires continuously while dragging, so the volume
// changes live. "change" fires when you let go – play a sample sound then.
effectsVolumeEl.addEventListener("input", () => {
  updateSetting("effectsVolume", Number(effectsVolumeEl.value) / 100);
});
effectsVolumeEl.addEventListener("change", () => playChipPlace());

ambienceVolumeEl.addEventListener("input", () => {
  updateSetting("ambienceVolume", Number(ambienceVolumeEl.value) / 100);
});

speedButtons.forEach((button) => {
  button.addEventListener("click", () => {
    updateSetting("speed", button.dataset.speed);
    playTick();
  });
});

quickSpinEl.addEventListener("change", () => {
  updateSetting("quickSpin", quickSpinEl.checked);
});

decorationsEl.addEventListener("change", () => {
  updateSetting("decorations", decorationsEl.checked);
  applyDecorations();
});

// Clicking anywhere outside the panel closes it.
document.addEventListener("pointerdown", (event) => {
  if (!isSettingsOpen()) return;
  if (settingsPanelEl.contains(event.target) || settingsBtn.contains(event.target)) return;
  toggleSettingsPanel(false);
});
