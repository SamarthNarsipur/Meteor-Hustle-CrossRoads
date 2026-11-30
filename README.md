# meteor hustle

a simple 2d retro space arcade game i built from scratch using just html, css, and vanilla javascript. no godot, no libraries, no external assets—just pure browser code.
<img width="1917" height="962" alt="Screenshot 2026-11-30 180148" src="https://github.com/user-attachments/assets/36a61cad-c142-4b7b-b038-94222bd8d58f" />

## what it is

you fly a small ship through an asteroid field trying to grab 15 energy coins to trigger a hyper-jump. every time you clear a sector, the speed ramps up and things get harder to dodge.

## cool stuff i put in

- **zero game engines:** runs entirely on the html5 `<canvas>` with a 60fps loop.
- **math-generated sound:** instead of downloading mp3s, `audio.js` uses the browser's web audio api to synthesize retro laser dashes, coin beeps, and explosions on the fly.
- **procedural shapes:** every asteroid gets randomly generated jagged edges, and the coins use `Math.cos` to fake a 3d spin.
- **dash mechanic:** hitting spacebar gives you a quick speed burst and brief invulnerability so you can slip past tight spots (has a 2-second cooldown).
- **juice:** added thruster particles, explosion bursts, ship tilting when you turn, and screen shake when you take a hit.

## controls

- `A` / `D` or `Left` / `Right` arrows to move
- `Space` to dash
<img width="1917" height="966" alt="Screenshot 2026-11-30 180252" src="https://github.com/user-attachments/assets/f391bd9f-d474-4c4c-8a6f-e1c66bdcb76e" />

## how to play

since there are no dependencies or build steps, running it is super easy:

1. download or clone this repo
2. open the folder
3. double click `index.html` and it opens straight in your browser

or, I have a live page of this game on github pages you can use that too! 
<img width="1917" height="963" alt="Screenshot 2026-11-30 180201" src="https://github.com/user-attachments/assets/f2b2369c-e223-4e6e-ab1a-2632f490f938" />

## files

- `index.html` - the canvas and start/game-over screens
- `style.css` - dark neon arcade cabinet styling
- `audio.js` - sound synthesizer
- `game.js` - all the game logic, physics, and drawing code

Have Fun playing this really cool game made by a Really cool person! : ) 
