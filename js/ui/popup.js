"use strict";

/* =========================================================
   UI / POPUP – the "WINNER!" pop-up showing the winning number
   Uses: core/rules.js (formatNumber), ui/dom.js, audio/ui-sounds.js
   ========================================================= */

function showPopup(record) {
  popupNumberEl.textContent = formatNumber(record.number);
  popupNumberEl.dataset.color = record.color;
  popupColorEl.textContent = record.color.toUpperCase();
  popupEl.classList.add("show");
  popupEl.setAttribute("aria-hidden", "false");
  document.body.classList.add("popup-open"); // CSS blurs the table behind it
  playReveal();
}

function hidePopup() {
  popupEl.classList.remove("show");
  popupEl.setAttribute("aria-hidden", "true");
  document.body.classList.remove("popup-open");
}
