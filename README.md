# ওস্তাদ, টান দেন!

A chaotic Bangladeshi driving game that runs in the browser, on a computer or a phone. Drive or be the helper
on a bus, CNG, leguna, rickshaw, truck and more, in Farmgate, Manikganj, Sajek and around Boga Lake.

## Run it

It is plain HTML and JavaScript with no build step. Three.js comes from a CDN, so you need to be online.

    python3 -m http.server 8000

Then open http://localhost:8000

## What is where

- `index.html`, `game.css` - the page and menus
- `js/` - the game (`main.js` is the loop, `cab.js` the cockpits, `gari.js`, `cars.js`, `buses.js` the vehicles)
- `data/` - road and building data for each area
- `people/`, `tex/` - people models and textures
- `voice/` - recorded sounds and spoken lines, from version 8
- `tools/` - Python scripts that build the data files

## Credits

- Additional sounds: Joseph SARDIN - BigSoundBank.com (CC0)
- Spoken lines: computer-generated with Piper, Bangla (Bangladesh) voices trained on OpenSLR 37, CC BY-SA 4.0
