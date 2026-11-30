"use strict";

/* =========================================================
   CONFIG / TIMING – how long each part of the game takes, in milliseconds.
   The spin sequence times are scaled by the "Animation speed" setting
   (see scaledTime() in core/settings.js).
   main.js also passes POPUP_FADE_MS to the CSS (--popup-fade), so the
   pop-up's CSS fade always matches.
   ========================================================= */

const PAN_DURATION_MS = 1800;   // camera moving between the board and the wheel
const SPIN_DURATION_MS = 7000;  // wheel and ball spinning
const QUICK_SPIN_MS = 2500;     // spin length when "Quick spin" is on (camera stays on the table)
const POPUP_DURATION_MS = 2800; // how long the winning-number pop-up stays up
const POPUP_FADE_MS = 500;      // pop-up fade in/out
const RESULT_DISPLAY_MS = 3500; // how long the winning bets stay lit before the board resets
const CLEAR_FADE_MS = 900;      // chips swept off the table when it resets
const CHIP_FLIGHT_MS = 380;     // a chip flying between the rack and the board
