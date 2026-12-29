# testing playground - spa 2026

A personal WebGL / Three.js 3D driving playground set at **Circuit de Spa-Francorchamps**, featuring the **2026 Aston Martin AMR26 (#14)** and **2026 Audi R26 (#27)** with 120 Hz fixed-timestep sim-cade physics, real onboard F1 engine audio, and night mode.

- **Live Demo:** https://sauberc45.github.io/testing-playground-spa-2026/

> First load downloads ~178 MB of 3D circuit, car, and audio assets — please give it a few seconds to load before clicking start.

## Credits & Tribute

Special thanks and tribute to **[Tyler_Dave on Sketchfab](https://sketchfab.com/Tyler_Dave)** for the 3D models.

*This is a personal, non-commercial testing playground.*

## Controls

| Key | Action |
| --- | --- |
| `W` / `S` or `↑` / `↓` | Throttle / Brake (Reverse when stopped) |
| `A` / `D` or `←` / `→` | Steer (Monoposto-style speed-sensitive steering) |
| `Space` | Handbrake / Drift |
| `E` | Toggle 350 kW ERS Overtake Boost |
| `C` | Switch Camera (`Chase` → `T-Cam` → `Cockpit` → `Nose`) |
| `V` | Swap Car (`AMR26 #14` ↔ `Audi R26 #27`) |
| `N` | Toggle Night Mode (floodlights, headlights & glowing buildings) |
| `B` | Cycle Engine Sound |
| `H` / `F3` | Toggle Telemetry Debug HUD |
| `R` / `Shift + R` | Reset to nearest road / Start-Finish Grid |
| `P` / `Esc` | Pause / Garage |
| `M` | Mute Audio |

## Running Locally

Because browsers block `fetch()` of local `.glb` and audio files over `file://`, either:
- Run a local server in this folder (`python -m http.server 8765`) and open `http://127.0.0.1:8765/`, or
- Open `index.html` directly and select this folder using the built-in folder picker.
