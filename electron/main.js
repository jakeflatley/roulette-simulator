"use strict";

/* =========================================================
   ELECTRON / MAIN – turns the game into a desktop app.

   Electron is Chrome and Node.js bundled together. This file runs in
   Node (not in the page): it opens a window and loads index.html into
   it, exactly as a browser would. The game itself is unchanged – it
   doesn't know it's inside an app.

   Run it:    npm start      (opens the app)
   Build it:  npm run dist   (makes Roulette Simulator Setup.exe)
   ========================================================= */

const { app, BrowserWindow, Menu } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    title: "Roulette Simulator",
    backgroundColor: "#0a0806", // same as the page, so there's no white flash
    show: false,                // shown once the page is ready (below)
    webPreferences: {
      // Security: the page gets no access to Node.js or the computer's files,
      // so it behaves like an ordinary web page.
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.loadFile(path.join(__dirname, "..", "index.html"));
  win.once("ready-to-show", () => win.show());

  // F11 toggles full screen (the menu bar that normally does this is hidden).
  win.webContents.on("before-input-event", (event, input) => {
    if (input.type === "keyDown" && input.key === "F11") {
      win.setFullScreen(!win.isFullScreen());
      event.preventDefault();
    }
  });
}

// No File/Edit/View menu bar: the game has its own controls.
Menu.setApplicationMenu(null);

// Only one copy of the app at a time; opening it again focuses the window.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  app.whenReady().then(createWindow);
  app.on("window-all-closed", () => app.quit());
}
