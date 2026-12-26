# Ink Ronin
A 3D top-down samurai action game that installs to the iPhone Home Screen and works offline. Plain HTML, CSS and JavaScript with no build step: serve this folder over HTTPS.

- `3/game.js` rules, controls, secrets and the 2D overlay
- `3/render3d.js` models, lights, water, grass and animation, drawn with three.js (`3/three.module.min.js`, MIT, see `3/three-LICENSE.txt`)
- `3/art.js` skins, themes and the layout of each world

To release a change, move the scripts to a new folder (`4/`, then `5/`), point `index.html` and the list in `sw.js` at it, and raise the number in `NAME` in `sw.js`. `art.js` and `game.js` in the main folder belong to the first version and stay until every installed copy has updated.
