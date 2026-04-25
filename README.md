# Silo: The Great Restart

A 3D first-person survival adventure game built with **Babylon.js** and **TypeScript**, inspired by the Apple TV+ series *Silo*.

## Features

- **The Central Shaft**: An 8-level vertical silo with a massive spiral staircase. Look over the railing into a foggy abyss below.
- **Generator Room**: A mechanical chamber at the bottom containing a turbine with spinning blades, pipes, and 3 interactive valves.
- **Abandoned Silo 17**: A decayed secondary area with flickering lights, debris, and 3 repairable stations (water pump, air filter, power panel).
- **First-Person Controls**: WASD movement with mouse-look and pointer lock.
- **Interactive Engine Restart**: Turn 3 valves to build steam pressure and bring the generator online — watch the turbine spin up and the status light turn green.
- **Relic Inventory**: Discover forbidden items (Book, Glass Lens, Tattered Flag) that trigger lore dialogue.
- **Atmospheric Lighting**: Dim ambient light, exponential fog, and orange/yellow grow lights create a dark, claustrophobic atmosphere.

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser. Click to lock the mouse pointer.

### Controls

| Key | Action |
|-----|--------|
| W/A/S/D | Move |
| Mouse | Look around |
| E | Interact (valves, relics, stations) |
| Click | Lock pointer |

## Build

```bash
npm run build
```

Output goes to `dist/`.

## Tech Stack

- [Babylon.js](https://www.babylonjs.com/) 7.x — 3D engine
- [TypeScript](https://www.typescriptlang.org/) — type safety
- [Vite](https://vitejs.dev/) — dev server & bundler
