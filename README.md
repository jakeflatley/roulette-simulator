# Roulette Simulator

A browser-based American (double-zero: 0, 00, 1-36) roulette game played with virtual credits. No real money is involved.

## How to run

No install or build step is needed.

1. Clone or download this repository.
2. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari).

Or serve the folder locally, for example:

```bash
npx serve .
# or
python -m http.server 8000
```

## Desktop app (Windows)

The game can also run as a desktop app, built with [Electron](https://www.electronjs.org/). Electron bundles Chrome and Node.js, and [electron/main.js](electron/main.js) opens a window and loads `index.html` into it. The game code is the same in both versions.

This needs [Node.js](https://nodejs.org/). The browser version doesn't.

```bash
npm install                                 # first time only: downloads Electron
node node_modules/electron/install.js       # only if `npm start` says Electron failed to install
npm start                                   # run the app
npm run dist                                # build Roulette Simulator Setup.exe
```

`npm run dist` builds **`Roulette Simulator Setup.exe`** in the project folder, then deletes the `dist/` folder it used along the way. Run the installer to install the game with a Start Menu entry and a desktop shortcut. To put the game on another laptop, copy just this one file.

The installer puts the game in `AppData\Local\Programs`, outside OneDrive, so it opens quickly. Running the app from inside a OneDrive folder made it take over 10 seconds to open.

The app isn't code-signed, so Windows SmartScreen may say "Windows protected your PC" the first time. Click **More info**, then **Run anyway**. In the app, F11 toggles full screen. Saved games are kept separately from the browser version.

## How to play

A **How to Play** guide opens on your first visit, and any time from the **?** button.

1. Pick a chip from the bottom of the screen: $1, $5, $25, $100, $500 or $1,000. The arrow next to the chips reveals high-stakes chips: $5K, $10K, $25K and $100K. The gold **ALL IN** chip, next to the $100K chip, bets your whole balance on one spot.
2. Click a spot on the table and the chip flies onto it, or drag the chip there yourself. Click again to add more.
   - **Inside bets:** click the *lines* between numbers to place a split, corner, street, six line or top line.
   - **Hover** over any spot to see what it pays and what your bet would win.
   - **Right-click** a spot to remove its bet.
3. Use the round buttons next to Spin:
   - **Undo** takes back your last action, including a Clear or a right-click removal.
   - **Rebet** repeats last round's bets.
   - **Double** doubles every bet.
   - **Clear** sends every chip back to the rack.
4. Click **Spin**. The camera pans to the wheel and the ball spins until it lands in a pocket. **Potential Win** in the top bar shows the most your bets could win.
5. A pop-up shows the winning number and color.
6. The camera returns to the table. Every winning area and winning chip glows gold, and your winnings or losses are shown above the table.
7. After a few seconds the chips fade away and the table resets for the next round.

You start with $1,000. **Reset** restores the starting balance and clears the history. **Bets & History** opens a panel listing your current bets, your statistics and past rounds.

The column on the left of the table shows the last 12 winning numbers, newest at the top (on a phone, the last 8 in a row above the chips). The **Statistics** section shows your rounds won and lost, total wagered, net result and biggest win, a chart of your balance, how often each color came up compared with the long-run odds, and hot and cold numbers. These cover the rounds in the history (the last 50).

**Settings** (the sliders icon) is remembered between visits. It has:

- **Table style.** Five looks to choose from:
  - **Las Vegas Classic:** green mat with red and black ovals.
  - **Monte Carlo:** the original design, with solid red and black cells and gold trim.
  - **Royal Sapphire:** blue felt, gold lines and gold-rimmed discs.
  - **Crimson Velvet:** burgundy felt, gold-rimmed red, black and green ovals, and tan numbers.
  - **Neon Nights:** a dark table with glowing lines and numbers.
- **Effects and background volume.**
- **Animation speed:** slow, normal or fast.
- **Quick spin:** keeps the camera on the table instead of flying to the wheel.

**Keyboard shortcuts:** <kbd>Space</kbd> spin · <kbd>Ctrl</kbd>+<kbd>Z</kbd> undo · <kbd>?</kbd> how to play · <kbd>Esc</kbd> close panels

## Supported bets and payouts

| Bet               | Where                                  | Covers                  | Pays    |
|-------------------|----------------------------------------|-------------------------|---------|
| Straight          | On a number                            | 1 number (0, 00, 1-36)  | 35 to 1 |
| Split             | Line between 2 numbers                 | 2 numbers               | 17 to 1 |
| Street            | Near edge of a column of 3             | 3 numbers               | 11 to 1 |
| Corner            | Where 4 numbers meet                   | 4 numbers               | 8 to 1  |
| Top Line          | Corner of 0 and 1                      | 0, 00, 1, 2, 3          | 6 to 1  |
| Six Line          | Near edge, between 2 columns           | 6 numbers               | 5 to 1  |
| Column            | "2 to 1"                               | 12 numbers              | 2 to 1  |
| Dozen             | 1st / 2nd / 3rd 12                     | 12 numbers              | 2 to 1  |
| Red / Black       | The diamonds                           | 18 numbers              | 1 to 1  |
| Odd / Even        | ODD / EVEN                             | 18 numbers              | 1 to 1  |
| Low / High        | 1-18 / 19-36                           | 18 numbers              | 1 to 1  |

When 0 or 00 comes up, every outside bet loses. Only bets that include that pocket win: a straight bet on it, the 0/00 split, or the top line.

## Tests

Open `tests/index.html` in a browser. It runs 36 automated tests against the real game code and shows the results on the page:

- **Rules:** the wheel has 38 pockets, the colors are right, every bet type wins on exactly the right numbers, and 0/00 lose every outside bet.
- **Payouts:** each bet type returns the right amount. The tests also check that every bet has the standard American house edge, returning $36 for every $38 wagered, or $35 on the top line. That proves the payout table is consistent.
- **Layout:** every bet spot on the 3D table exists, there are no duplicates, inside bets only cover numbers that touch, and inside-bet zones don't overlap.
- **Randomness:** results are always real pockets, and every pocket comes up.
- **Statistics:** the totals, color counts, hot and cold numbers and the balance timeline are worked out correctly from a sample history.

The test runner (`tests/test-runner.js`) is about 50 lines with no libraries.

`00` is stored internally as the number `37` and shown as "00" through `formatNumber()`.

## Technologies and architecture

- **Plain HTML, CSS, and JavaScript.** No frameworks or dependencies, so the app runs by opening a file.
- **[Three.js](https://threejs.org/)** (r128, a local copy in `js/vendor/`) for the whole 3D table:
  - The **table**: a felt surface with the betting layout painted on through a canvas texture, a padded wooden rail, real lighting and shadows, and 3D chip stacks.
  - The **wheel**: it sits at the end of the table and has a wooden bowl, a sloped ball track, pocket dividers, a brass turret, and a ball that rolls and drops into a pocket.
  - The **camera**: a real 3D camera that glides between the layout and the wheel.
  - Three.js and the fonts (`fonts/`, `css/base/fonts.css`) are stored in the project, so no internet connection is needed.
- **Raycasting** to find which bet spot is under the mouse. The table is drawn on a canvas, so there are no buttons to click. A ray goes from the camera through the cursor, and the spot it hits on the table is the one you clicked.
- **async/await** in `spin()` to run the spin sequence step by step.
- **Pointer events** for dragging chips onto the table. This is custom dragging rather than the browser's built-in drag and drop, so the chip itself follows the cursor, the cursor shows a grabbing hand, and it works on touch screens.
- **Web Animations API** (`element.animate`) for chips flying between the HTML chip rack and their spot on the 3D table.
- **Web Audio API** for every sound, generated in code with no audio files: chip clacks, the wheel's rumble, the ball rolling and clattering into a pocket, camera whooshes, the reveal chime, win and loss stings, and a quiet casino background. The spin sounds are scheduled on the audio clock to match the animation. A mute button in the top bar is remembered between visits.
- **localStorage** to save the balance, current bets, and history between visits.
- **crypto.getRandomValues** for unbiased random results.

### Project structure

Each file does one job, and files are grouped into folders by area. Every file starts with a comment saying what it does and which other files it uses.

```
index.html
js/
  config/          settings and fixed values (change the game here)
    game.js          starting balance, chip values, payouts
    timing.js        how long each animation takes
    wheel-layout.js  red numbers, 00, order of the pockets
    colors.js        chip and wheel colors for the 3D drawing
    table-styles.js  the table styles players can choose from
  core/            rules and data, with no page or 3D code
    rules.js         isWinningBet, getPayout, getPotentialWin, getRandomNumber ...
    chips.js         chip labels ("1.5K") and which chip color to show
    stats.js         statistics from the history: totals, hot/cold numbers, balance over time
    storage.js       saving/loading the game in localStorage
    state.js         the game state (balance, bets, history, undo, ...)
    settings.js      the player's settings (volumes, speed, quick spin)
    utils.js         wait()
  game/            what happens when you play
    betting.js       place/remove/clear bets, Undo, Rebet, Double, reset
    round.js         spin(): the whole spin sequence, payouts, results
  ui/              the HTML parts of the page
    dom.js           every page element, looked up once
    render.js        render(): redraws everything from the state
    hud.js           balance, total bet, potential win, last result
    chip-rack.js     the chips along the bottom
    flying-chips.js  chips flying between the rack and the table
    bet-buttons.js   turning Undo / Rebet / Double on and off
    bet-tooltip.js   hover info for a bet spot
    side-panel.js    Bets & History panel
    results-strip.js the recent winning numbers down the left of the table
    stats-panel.js   the Statistics section of the panel
    balance-chart.js the balance line chart (SVG)
    settings-panel.js the Settings drop-down
    help.js          the How to Play guide
    popup.js         "WINNER!" pop-up
    messages.js      status line in the top bar
    controls.js      locking the controls during a spin
  scene/           the shared 3D world (Three.js) and building blocks
    scene.js         renderer, render loop, onFrame()
    camera.js        camera views and the glide between them
    lights.js        lighting
    environment.js   a soft "room" for metal, chips and glass to reflect
    animation.js     easing curves and tween()
    textures.js      painting textures in code (incl. wood grain)
    shapes.js        makeMesh, latheShape, makeFlatRing ...
    materials.js     shared materials: brass, metal, woods, glass
  table/           the 3D betting table
    layout.js        where everything sits; the bet spots (incl. inside bets)
    table-model.js   felt, rail and table body
    felt-painting.js painting the layout onto the felt, in the chosen style
    felt-patterns.js the cloth and its background patterns
    felt-text.js     numbers and labels on the felt
    highlights.js    gold glow on winning / hovered spots
    picking.js       which spot is under the mouse (raycasting)
    chip-models.js   3D chips and stacks
    chip-stacks.js   keeping the stacks in sync with the bets; the sweep
  props/           decoration on the table (Settings → Table decorations)
    props.js         where each prop goes
    chip-props.js    spare stacks, loose chips, the dealer's chip tray
    win-marker.js    the brass-topped win marker
    drinks.js        whiskey tumbler and martini on coasters
  wheel/           the 3D wheel
    wheel-model.js   building the wheel
    wheel-animation.js spinning, idle turning, rolling the ball
  audio/           every sound (Web Audio API, no files)
    audio-engine.js  setup, mute, sound building blocks
    chip-sounds.js   chip clacks and slides
    wheel-sounds.js  wheel rumble and ball
    ui-sounds.js     buttons, camera whoosh, win/loss
    ambience.js      casino background
  input/           mouse, touch and keyboard
    table-input.js   clicking/hovering the 3D table
    chip-drag.js     dragging chips onto the table
    chip-rack-input.js choosing chips
    buttons.js       Spin, Undo, Rebet, Double, Clear, Reset, panel, help, mute
    settings-input.js the Settings controls
    keyboard.js      keyboard shortcuts
  main.js          starts the game (loaded last)
  vendor/
    three.min.js     Three.js r128 (a local copy, so no internet is needed)
fonts/             the four fonts (.woff2)
css/
  base/            fonts, variables (colors, sizes), defaults, shared buttons
  layout/          top bar, bottom bar, side panel, 3D canvas
  components/      chips, chip rack, dragging, Spin & round buttons,
                   icon buttons, tooltip, settings, help guide,
                   pop-up, round summary, results strip, statistics
  responsive.css   laptop and phone layouts (loaded last)
tests/
  index.html       open this to run the tests
  test-runner.js   a tiny test framework
  *.test.js        the tests
electron/
  main.js          the desktop app: opens a window and loads index.html
build/
  icon.png         the desktop app's icon
package.json       desktop app settings: npm start / npm run dist
```

There are no image files. Every texture is painted in code on a canvas: the felt, chip faces, wood grain, and the reflections panorama.

`jsconfig.json` tells VS Code that the files share one scope, so it recognises names defined in other files.

The scripts are ordinary `<script>` tags, not ES modules. That keeps the app working when `index.html` is opened straight from disk, because browsers block module imports from `file://` pages.

The files share one global scope, so `index.html` loads them in order: settings first, then the code that uses them. Functions can call functions from later files, because they only run after everything has loaded.

### Design decisions

- **A wager is deducted when it's placed.** The balance always shows what's left to bet, so the total of several bets can never exceed the balance. Removing a bet refunds it.
- **The result is decided and saved before the animation starts.** Refreshing the page during a spin can't undo a losing round.
- **All inputs are locked during a spin.** Betting, clearing, and resetting are disabled until the wheel stops.
- **Input validation.** Wagers must match one of the chip values and can't exceed the available balance. Chips you can't afford are greyed out.
- **The last round stays on the board briefly.** Its chips and highlights remain for a few seconds (`RESULT_DISPLAY_MS`), then the board resets. Placing a bet before then resets it right away.
- **Animations follow real casino moments.**
  - Chips are tossed with a spin and settle with a small bounce.
  - The wheel keeps turning slowly between spins, like a real one.
  - At the end of a round, losing chips are swept toward the dealer's tray and winning chips slide toward the player.
- **Table styles are data, not code.** Each style in `config/table-styles.js` is a list of colors, shapes, fonts and patterns, and one painter draws any of them. Adding a style means adding one entry; the Settings picker builds itself from the list.
- **Inside bets store the numbers they cover.** A corner on 1, 2, 4 and 5 is `{ type: "corner", value: "1-2-4-5" }`. One rule handles every inside bet: does the list include the winning number?
- **Undo records actions, not snapshots.** Each placement, removal, Clear, Rebet or Double is recorded, so Undo can reverse exactly one action. Spinning clears the undo list, because bets are locked in.
- **Rebet and Double are all-or-nothing.** If you can't afford all of the bets, none are placed.
- **Win highlights reuse `isWinningBet`.** Each bet spot on the table has a `type` and `value` like a real bet, so the table lights up using the same function that calculates payouts. What glows always matches what gets paid.
- **Saved data is validated on load.** If localStorage holds corrupted data, the game starts fresh.
