<p align="center"><a href="https://sadirhossain0.github.io/ostad-tan-den/"><img src="docs/banner.jpg" alt="ওস্তাদ, টান দেন! A local bus picking up passengers under the metro line in Dhaka at sunset" width="100%"></a></p>

<p align="center"><a href="https://sadirhossain0.github.io/ostad-tan-den/"><img src="docs/play.png" alt="Play now" height="64"></a></p>

<h1 align="center">ওস্তাদ, টান দেন!</h1>

<p align="center"><b>"Boss, step on it!"</b> A 3D driving game about Bangladeshi roads, where the only rule is that there are no rules.</p>

<p align="center">
  <img src="https://img.shields.io/badge/runs%20in-the%20browser-0b5a3a" alt="Runs in the browser">
  <img src="https://img.shields.io/badge/computer%20and-phone-b3161c" alt="Computer and phone">
  <img src="https://img.shields.io/badge/Three.js-r180-222222" alt="Three.js r180">
  <img src="https://img.shields.io/badge/build%20step-none-f7c52b" alt="No build step">
</p>

Pick up passengers anywhere, drop them anywhere, squeeze past rickshaws, pay off the sergeant and try to reach the last stop with the bus in one piece. Drive as the **ওস্তাদ** (driver), or hang off the door as the **হেল্পার** (helper), collecting fares and shouting directions.

## Screenshots

| | |
|:---:|:---:|
| <img src="docs/village.jpg" alt="AC coach on the Manikganj highway"><br>AC coach on the Manikganj highway | <img src="docs/coach-inside.jpg" alt="Inside the AC coach with passengers and a supervisor"><br>Inside the coach |
| <img src="docs/sajek.jpg" alt="Chander gari jeep on the Sajek hill road"><br>Chander gari on the Sajek road | <img src="docs/boga.jpg" alt="Jeep on the red dirt track near Boga Lake"><br>The dirt track near Boga Lake |
| <img src="docs/bus-cab.jpg" alt="Driver's view from a local bus in Dhaka"><br>Driver's seat of a local bus | <img src="docs/city.jpg" alt="Local bus in Farmgate at sunset"><br>Farmgate at sunset |

## Features

- **13 vehicles to drive:** local bus, AC coach, leguna, CNG, rickshaw, easy bike, motorbike, car, truck, microbus, pickup, chander gari and cycle van, with cockpits you can look around in
- **6 areas based on real map data:** Farmgate to Shahbag, Old Dhaka, the Manikganj highway, the Cox's Bazar Marine Drive, Sajek and Boga Lake
- **Weather and time of day:** sun, sunset, rain, fog, night and night rain
- **Living streets:** jaywalkers, tea stalls, fuchka and jhalmuri sellers, push carts, cows, traffic police and rival buses
- **Spoken Bangla:** 261 lines from the helper, passengers and street sellers
- **Damage and garage:** dents, repairs, paint colours, horns, decorations and slogans for the back
- **Phone controls:** buttons, an on-screen wheel, or tilting the phone

## Run it on your own computer

There is nothing to install or build. You need Python 3 (or any static file server) and an internet connection, because Three.js and the fonts load from a CDN.

```bash
git clone https://github.com/sadirhossain0/ostad-tan-den.git
cd ostad-tan-den
python3 -m http.server 8000
```

Then open <http://localhost:8000>. If it runs slowly, turn off **ভালো গ্রাফিক্স (High quality)** in the settings.

## Controls

These are the driver's keys on a computer.

| Key | Action |
|---|---|
| <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or arrows | Drive and steer |
| <kbd>Space</kbd> or <kbd>H</kbd> | Horn |
| <kbd>C</kbd> | Change camera |
| Mouse drag, or hold <kbd>Q</kbd> <kbd>E</kbd> <kbd>X</kbd> | Look left, right or back |
| <kbd>I</kbd> | Look around the interior |
| <kbd>R</kbd> | Look straight ahead |
| <kbd>M</kbd> | Mute |
| <kbd>P</kbd> or <kbd>Esc</kbd> | Pause |

To pick someone up, slow down beside a person with a raised hand.

## Project layout

| Path | What is in it |
|---|---|
| `index.html`, `game.css` | The page, menus and on-screen controls |
| `js/main.js` | Game loop, rules, camera and input |
| `js/sim.js` | Traffic and pedestrians |
| `js/cab.js`, `js/coach.js` | Cockpits and the coach interior |
| `js/buses.js`, `js/gari.js`, `js/cars.js`, `js/mini.js` | Vehicle bodies |
| `js/city.js`, `js/country.js`, `js/hills.js`, `js/trail.js` | The four areas |
| `js/lines.js`, `voice/` | Dialogue, speech and recorded sounds |
| `data/` | Road, building and terrain data |
| `people/`, `tex/` | Character models and textures |
| `tools/` | Scripts that built the map data and people |

## Credits

- **Maps:** © OpenStreetMap contributors
- **Hill heights:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA; all rights reserved
- **Textures:** [Poly Haven](https://polyhaven.com) (CC0)
- **People:** [MakeHuman](http://www.makehumancommunity.org) (CC0)
- **Sounds:** Joseph SARDIN, [BigSoundBank](https://bigsoundbank.com) (CC0). Real street recordings from [Freesound](https://freesound.org): Dhaka traffic by Balaram_Mahalder, market sellers by csaszi, coughing and retching by Piement_infernal and arnaump (all CC0); "[fish hawker in Kolkata](https://freesound.org/s/548482/)" and "[Kolkata hawker call](https://freesound.org/s/608765/)" by rain+ ; a [restaurant loudspeaker in Benapole](https://freesound.org/s/640139/) by DelphineWil; [neighbours quarrelling](https://freesound.org/s/517416/) by Calcuttan (these four [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), shortened and filtered) The bus helper calling for passengers in Dhaka is a real recording by omarfarukjafree on [Pixabay](https://pixabay.com/sound-effects/people-dhaka-city-bus-helper-calling-for-passenger-540269/) (Pixabay Content License).
- **Voices:** computer-generated with [svara-tts](https://huggingface.co/kenpath/svara-tts-v1) (Apache 2.0); some lines with Piper, using Bangla voices trained on [OpenSLR 37](https://www.openslr.org/37/) (CC BY-SA 4.0)
- **3D engine:** [Three.js](https://threejs.org) (MIT)

All shops, bus companies and people in the game are fictional.
