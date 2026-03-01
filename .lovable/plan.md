

# 🛩️ 3D Flight Emergency Simulator

A browser-based 3D flight experience inspired by "Prepare for Impact," built with React Three Fiber and Three.js.

## Phase 1: Core 3D Environment
- **3D terrain** with procedurally generated landscape (mountains, ocean, city)
- **Skybox** with realistic sky, clouds, and dynamic lighting
- **Atmospheric effects** — fog, sun glare, volumetric-style clouds
- **Camera system** — multiple views (cockpit, chase cam, cinematic)

## Phase 2: Aircraft & Flight Controls
- **3D airplane model** with animated control surfaces (flaps, ailerons)
- **Flight controls** — keyboard/mouse input for pitch, roll, yaw, and throttle
- **Simple flight physics** — gravity, lift, drag, and stall mechanics
- **Engine sounds & effects** — engine hum, wind noise (Web Audio API)

## Phase 3: Emergency Scenarios
- **Emergency events** — engine failure, fire, turbulence triggered mid-flight
- **Warning systems** — cockpit alarms, flashing indicators, HUD alerts
- **Landing mechanics** — runway/water/field landing detection with damage scoring
- **Passenger safety score** — rating based on landing quality

## Phase 4: Visual Polish & Effects
- **Post-processing** — bloom, motion blur, chromatic aberration
- **Particle effects** — smoke, fire, water splash on landing
- **Day/night cycle** with dynamic lighting changes
- **Weather system** — rain, storms, clear skies

## Phase 5: Game UI & Experience
- **Start screen** with 3D animated background
- **Scenario selection** — choose different emergency types and locations
- **In-flight HUD** — altitude, speed, heading, damage indicators
- **Results screen** — landing score, stats, and replay option

## Tech Stack
- **React Three Fiber** + **Three.js** for 3D rendering
- **@react-three/drei** for helpers (sky, environment, controls)
- **Web Audio API** for sound effects
- **All client-side** — no backend needed

