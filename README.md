# İstanbul Bosphorus — Open World
Browser-based 3D maritime exploration project built with Three.js and Vite. Desktop and mobile controls are supported.

## Run
`npm install` then `npm run dev`. Production build: `npm run build`.

## Controls
- W / Arrow Up: accelerate
- S / Arrow Down: reverse
- A,D / Arrow Left,Right: steer
- Mobile: hold the on-screen throttle/reverse and steering controls
- Drag with mouse: orbit camera
- Camera: cycle follow distance; Map: schematic map; Pause: pause simulation

## Current build
- Integrated CC0 Poly Haven sailing ship models, 1K PBR materials, and a 2K HDRI for image-based reflections. Assets load from the public CDN.
- Added 1K brick, concrete, and roof tile PBR materials.
- Reduced the shoreline building count and water mesh workload for better browser performance.
- Removed the floating flat white wake plane that appeared to follow under the player boat.
- Added two waypoint missions with rewards, a currency balance, engine upgrades, and browser-local save data.
- Added asset/license credits in ASSET_CREDITS.md.

## Previous fixes
- Corrected the yacht heading: the bow and movement vector now point in the same direction.
- Added mobile touch driving controls and keyboard arrow-key support.
- Added forward/reverse gear indicator and improved low-speed steering.
- Reduced water mesh workload and limited device pixel ratio for smoother mobile rendering.

## Roadmap
Accurate geographic coastline, detailed Istanbul landmarks, a true player-yacht asset, boat ownership, races, audio, larger mission chains, and broader device QA remain on the roadmap. This remains an evolving playable foundation, not a photorealistic final build.

## Asset licenses
All third-party assets are CC0 and are documented in ASSET_CREDITS.md.