# İstanbul Bosphorus — Open World
Browser-based 3D maritime exploration foundation built with Three.js and Vite.

## Run
`npm install` then `npm run dev`. Production build: `npm run build`.

## Controls
- W / Arrow Up: accelerate
- S / Arrow Down: reverse
- A,D / Arrow Left,Right: steer
- Mobile: hold the on-screen throttle/reverse and steering controls
- Drag with mouse: orbit camera
- Camera: cycle follow distance; Map: schematic map; Pause: pause simulation

## This update
- Corrected the yacht heading: the bow and movement vector now point in the same direction.
- Added mobile touch driving controls and keyboard arrow-key support.
- Added forward/reverse gear indicator and improved low-speed steering.
- Reduced water mesh workload and limited device pixel ratio for smoother mobile rendering.

## Roadmap
Accurate geographic coastline and landmarks, licensed high-detail GLB assets, improved water reflections, missions, economy, boat ownership, races, audio, save system, and full device/browser QA. This remains an early playable foundation, not a photorealistic final build.
