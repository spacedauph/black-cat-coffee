# Black cat coffee

A cozy pixel art coffee-making game for phones and iPads. Take an order, make the drink by hand, see how it turned out.

## How it is put together

Plain HTML, CSS and JavaScript. No packages, no build step, no image or sound files: everything is drawn and played by code. What is in this repository is exactly what the browser runs.

`index.html` loads the scripts in this order, and the order matters:

| File | What it holds |
| --- | --- |
| `js/data.js` | Drinks, moods, latte art patterns, syrups, cups, decorations, seasons. Edit this to add content; `at` is the stars needed to unlock, `card` the stamp card that earns it. |
| `js/engine.js` | The pixel painter, lettering, day and night colors |
| `js/drink.js` | Glass, mug, jug, syrup bottle |
| `js/latte.js` | Latte art: how poured milk spreads and folds, the fine lines drawn with the pen, how a picture is judged, and the pictures hung across the window |
| `js/cat.js` | The cat |
| `js/scene.js` | Layout, café, window, weather, close-up props |
| `js/sound.js` | All sounds and music |
| `js/card.js` | Picture cards: a finished drink as a framed photo to send or save |
| `js/hints.js` | How much the game explains: instructions the first time only, then the small moving hand after a pause |
| `js/play.js` | Every hands-on step, scoring, moves between steps |
| `js/wybie.js` | Treats, toys, tricks and naps for the cat, and how he warms up |
| `js/mine.js` | Designing your own drink, and mood orders |
| `js/special.js` | Today's special: the chalkboard, the stamp card, the decorations it earns |
| `js/game.js` | Orders, unlocks, saving, menus, main loop |

`manifest.webmanifest` and `icons/` give the game its name and icon on a Home Screen. `.nojekyll` tells GitHub Pages to serve the files as they are.

## Run it on your computer

In this folder, run `python3 -m http.server`, then open http://localhost:8000.

## Publish a change

GitHub Pages serves the `main` branch. Anything merged into `main` is live a minute or two later.

## Saved progress

Progress is stored in the browser (`localStorage`, key `coffee-save`), so each device and browser keeps its own. A half-made drink is kept there too (key `coffee-half`) until it is finished or quit. Renaming that key or changing the web address starts everyone from zero.
