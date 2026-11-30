"use strict";

/* =========================================================
   UI / SETTINGS PANEL – the drop-down with the table style, volumes,
   animation speed and quick spin
   Uses: config/table-styles.js, core/settings.js, ui/dom.js,
         audio/audio-engine.js (applyAudioSettings)
   ========================================================= */

function isSettingsOpen() {
  return settingsPanelEl.classList.contains("open");
}

// Opens or closes the panel. Pass true/false to force one or the other.
function toggleSettingsPanel(open = !isSettingsOpen()) {
  settingsPanelEl.classList.toggle("open", open);
  settingsBtn.setAttribute("aria-expanded", String(open));
  if (open) renderSettingsPanel();
}

// Creates one option per table style (once, at startup): a small preview
// of its colors, its name and a short description.
function buildTableStyleOptions() {
  TABLE_STYLES.forEach((style) => {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "style-option";
    option.dataset.style = style.id;
    option.setAttribute("role", "radio");

    // Preview: the cloth color with three "numbers" in the style's colors
    const swatch = document.createElement("span");
    swatch.className = "style-swatch";
    swatch.setAttribute("aria-hidden", "true");
    swatch.style.setProperty("--cloth", style.swatch.cloth);
    swatch.style.setProperty("--line", style.swatch.line);
    [style.swatch.red, style.swatch.black, style.swatch.zero].forEach((color) => {
      const dot = document.createElement("span");
      dot.style.background = color;
      swatch.appendChild(dot);
    });

    const text = document.createElement("span");
    text.className = "style-text";
    const name = document.createElement("strong");
    name.textContent = style.name;
    const description = document.createElement("small");
    description.textContent = style.description;
    text.append(name, description);

    option.append(swatch, text);
    tableStyleOptionsEl.appendChild(option);
  });
}

// Makes the controls show the current settings.
function renderSettingsPanel() {
  tableStyleOptionsEl.querySelectorAll(".style-option").forEach((option) => {
    const selected = option.dataset.style === settings.tableStyle;
    option.classList.toggle("active", selected);
    option.setAttribute("aria-checked", String(selected));
  });
  effectsVolumeEl.value = Math.round(settings.effectsVolume * 100);
  ambienceVolumeEl.value = Math.round(settings.ambienceVolume * 100);
  speedButtons.forEach((button) => {
    const selected = button.dataset.speed === settings.speed;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-checked", String(selected));
  });
  quickSpinEl.checked = settings.quickSpin;
  decorationsEl.checked = settings.decorations;
}

// Changes one setting, saves it and applies it straight away.
function updateSetting(name, value) {
  settings[name] = value;
  saveSettings();
  applyAudioSettings();
  renderSettingsPanel();
}
