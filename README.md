# Why Do Cats Purr? 🐈

An interactive explorable explanation for the [Hack Club Explorables Challenge](https://explorables.hackclub.com/).

**Play it:** https://rajveersanghvi86-afk.github.io/catpurr/

Instead of just reading the answer, you find it by playing:

1. **Pet the cat** until it purrs.
2. **Chapter 1:** slow a purr down until you can hear that it's really ~25 clicks per second.
3. **Chapter 2:** a puzzle. Get a tiny cat-sized voice box down to purr pitch. (Hint: the answer is in a 2023 *Current Biology* paper.)
4. **Chapter 3:** Purr detective. Guess what the purr means in six real situations.
5. **Chapter 4:** mix the hidden "cry" into a purr and feel how urgent it sounds.
6. **Chapter 5:** can purring heal bones? Compare the frequencies yourself.
7. **Chapter 6:** sort the cats that purr from the cats that roar.

## How it's built

Plain HTML, CSS and JavaScript. No frameworks, no build step, no images and no audio files.
Every drawing is SVG or `<canvas>`, and every sound is made live with the Web Audio API.

| File | What it does |
|---|---|
| `index.html` | All the text and the layout of every chapter |
| `style.css` | Colours, fonts and layout |
| `js/audio.js` | The sound engine: builds a purr out of white noise chopped into bursts |
| `js/cat.js` | The cat you can pet |
| `js/purr-wave.js` | Chapter 1 waveform and purr speed slider |
| `js/folds.js` | Chapter 2 vocal fold puzzle and the "no brain" prediction |
| `js/detective.js` | Chapter 3 quiz |
| `js/mixer.js` | Chapter 4 cry mixer |
| `js/healing.js` | Chapter 5 frequency chart |
| `js/sorter.js` | Chapter 6 purr-or-roar sorting game |

To run it locally, open `index.html` in a browser, or run `python3 -m http.server` in this folder and go to `localhost:8000`.

## Sources

- Herbst et al. (2023), *Domestic cat larynges can produce purring frequencies without neural input*, Current Biology. https://doi.org/10.1016/j.cub.2023.09.014
- McComb et al. (2009), *The cry embedded within the purr*, Current Biology.
- Leslie Lyons, *Why do cats purr?*, Scientific American.
- Elizabeth von Muggenthaler (2001), *The felid purr: a healing mechanism?*
- Library of Congress, *Why and how do cats purr?*
