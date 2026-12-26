# Ossara

[Play it in the browser](https://ossara-game.vercel.app)

![Title screen](docs/title.jpg)

An original dark fantasy action game that runs in the browser. A sea dried up a thousand years ago; its drowned crews still walk the sand, under a black sun, among the ribs of leviathans.

Three heroes you can switch at any moment, six chapters, two bosses, and a serpent you get to ride. English and Spanish.

| | | |
|---|---|---|
| ![](docs/1.jpg) | ![](docs/2.jpg) | ![](docs/3.jpg) |

## Play

`npm install`, then `npm run dev`.

WASD to move, Shift to dodge (hold to run), Space to jump, click to attack, Q E R for powers, F for the rite, 1 2 3 to change hero, Tab to lock on, M for the map. Touch controls on phones.

## How it is made

- three.js and Vite, no engine.
- The characters and the serpent are sculpted in code (`tools/bake.mjs`): blended volumes turned into meshes, then simplified.
- Capes and hair are simulated strand by strand. Footprints and the serpent's wake are written into the sand.
- The film look is a custom pass: haze, light shafts, bloom, halation, grain, gate weave and a signal glitch when a blow lands.
- All sound and music is synthesized at run time.

World, characters, names, story and music are original. Sand, rock, wood, plaster and metal textures and the boulders come from [Poly Haven](https://polyhaven.com) (CC0). Type: Grenze and Grenze Gotisch (OFL).

By Juan José Holguín. Made with the help of AI tools.
