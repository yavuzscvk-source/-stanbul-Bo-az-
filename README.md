# İstanbul Boğazı — Immersive 3D

A browser-based, real-time 3D Bosphorus environment built with Three.js and Vite. The focus is now architectural and environmental exploration rather than boat-game progression.

## Experience

- Free-flight camera with mouse-look / pointer lock.
- Desktop movement: W/A/S/D or arrow keys; E / Space to rise; Q / C to descend; Shift to move faster; Alt for slow movement.
- Mobile: drag the scene to look around and use the on-screen directional and altitude controls.
- Real-time reflective water using the Three.js Water shader, animated normal maps and multi-directional wave components.
- Procedural directional Bosphorus current, long swells, cross-chop and wind-driven surface detail.
- Live controls for current strength, wave height and wind effect.
- 1,800 OpenStreetMap building footprints, 16 mapped shoreline segments and recognizable Bosphorus landmarks.
- Poly Haven PBR materials, HDR environment lighting, detailed sailing vessels and moving harbour traffic.
- Ambient sea-and-bird soundscape, ferry-at-berth ambience, separate gull calls and a ship horn. Sound starts only after user interaction, as required by browser autoplay policies.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Important simulation notes

The scene is an artistic real-time 3D environment, not a navigation chart or a calibrated hydrodynamic model. The current and wave controls alter a procedural surface simulation; they do not represent measured live Bosphorus current, tide or weather data. Mobile devices use lower reflection and rendering settings to preserve responsiveness.

## Asset licenses

See [ASSET_CREDITS.md](./ASSET_CREDITS.md) for third-party models, textures, geographic data and sound sources.
