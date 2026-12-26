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
- Added 1,800 real OpenStreetMap building footprints and mapped coastline segments along both Bosphorus shores, with instanced facades, roof materials and window details.
- Added recognizable 3D landmark silhouettes for Ortaköy Mosque, Dolmabahçe Palace, Maiden’s Tower and Rumeli Fortress.
- Added a CC0 player fleet: sport speedboat, personal watercraft and harbour tug, with lighter LODs on mobile.
- Added Poly Haven PBR materials, animated ferry/tug/sailing traffic, a procedural sunset sky and adaptive 1K/2K HDR environment lighting.
- Added a live schematic map, water ripples, boat roll/pitch response and synthesized engine audio with a mute control.
- Added 1K brick, concrete, and roof tile PBR materials plus procedural micro-ripples in the water.
- Reduced the shoreline building count and water mesh workload for better browser performance.
- Removed the floating flat white wake plane that appeared to follow under the player boat.
- Added waypoint missions, a timed three-checkpoint sprint race, rewards, a currency balance, engine upgrades, purchasable boats and browser-local save data.
- Added asset/license credits in ASSET_CREDITS.md.

## Previous fixes
- Corrected the yacht heading: the bow and movement vector now point in the same direction.
- Added mobile touch driving controls and keyboard arrow-key support.
- Added forward/reverse gear indicator and improved low-speed steering.
- Reduced water mesh workload and limited device pixel ratio for smoother mobile rendering.

## Roadmap
Accurate shoreline and terrain contours, high-detail bespoke landmark models, more boat types, expanded mission chains, and broader device QA remain on the roadmap. This remains an evolving playable build, not a finished photorealistic simulator.

## Asset licenses
All third-party assets are CC0 and are documented in ASSET_CREDITS.md.