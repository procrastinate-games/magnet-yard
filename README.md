# Magnet Yard

A 3D arcade game for [Games to Procrastinate To](https://procrastinate.games/). Run a magnetic crane for a 90-second shift and beat your local record.

## Play

Drag a part into the bin with its symbol. You can also tap the part and then its bin. On a keyboard, use the arrows to select a part, press Space to lift, choose a bin with Left or Right and press Space again. Press P or Escape to pause. The globe switches between English and Russian. Play again starts the next shift immediately.

The first lift starts the clock. Each matching landing earns 100 points times the current multiplier. Keep landings less than four seconds apart to build up to ×5. A gold-ringed part adds 150 and a centered release adds 50. The bonuses stack, outside the multiplier. A wrong drop returns the part and resets the chain. Finish the drop before time runs out.

## Run locally

Use Node.js 24 and a WebGL 2 browser. Run the following in the project directory.

```sh
npm ci
npm test
npm run build
npm run test:browser
```

The browser tests use Chromium at /usr/bin/chromium or CHROME_BIN and start their own loopback server. They use mouse, touch and keyboard input, plus clock advancement for the final buzzer. Screenshots go in artifacts/qa. Run npm run dev for development or npm run preview for the production build.

The build emits the portal-ready static files under dist/ with relative asset URLs, plus artifacts/Magnet-Yard.html containing the entire game and license notices. Use a regular browser window to open the single file. In managed browsers that restrict local HTML, serve dist/ instead. No external runtime requests, paid services or account are required.

## Preview capture

Run npm run dev -- --host 127.0.0.1 --port 4183 and then node scripts/capture.js in another terminal. This uses Chromium and FFmpeg to record a silent, fixed-step gameplay clip and a 960×600 cover without the HUD. The preview uses the same mechanics and scene as the playable build.

## Credits and storage

All toy models, effects, scene layout and sounds were authored for this game in code. The scene uses Three.js, the Game Creator threejs-3d structure and event bus, and bundled Russo One and Rubik fonts. See NOTICE.txt and the dependency licenses included in both builds. Audio consists of short synthesized sound effects.

Only the keys pg:magnet-yard:best, pg:magnet-yard:locale and pg:magnet-yard:mute are used. With storage blocked, records and preferences last until the page closes. Storage can differ between a local file, an embedded origin and a hosted game.

For the optional wall-clock check, run npm run preview -- --host 127.0.0.1 --port 4182 after building, then node scripts/realtime.mjs. This exercises the 90-second limit with browser storage disabled and without advancing the simulation clock manually.

[Play Magnet Yard](https://magnet-yard.procrastinate.games/)
