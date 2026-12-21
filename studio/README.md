# TTRPG Helper Studio

Lightweight, fully offline **Dark Minimal** plugin editor for creating `.ttrpgh` packages (`manifest.json`, monsters, spells, themes, validation, and `.ttrpgh` ZIP export).

Author: **AlexeyMaster67**  
License: **PolyForm Noncommercial 1.0.0**

## Usage Without Build

Open `index.html` directly in any modern browser. Everything runs locally in memory with zero external network calls or dependencies.

## Building a Portable Single `.exe` (Optional)

You can wrap `studio/index.html` into a single portable executable without an installer using either **Tauri** or **Electron** portable mode:

### Option A: Tauri Portable Binary (Smallest Size)

1. Install Rust and the Tauri CLI in a wrapper folder.
2. Point `tauri.conf.json` `build.frontendDist` to this `studio/` directory (with `index.html`).
3. Set `bundle.active: false` so only the standalone binary is produced.
4. Build:
   ```powershell
   cargo tauri build
   ```
5. Copy the resulting single executable from `src-tauri/target/release/` as your portable Studio binary.

### Option B: Electron Portable (via `electron-builder`)

1. Create a minimal `main.js` that opens a `BrowserWindow` loading `studio/index.html`.
2. In `package.json`:
   ```json
   {
     "build": {
       "appId": "io.alexeymaster67.ttrpgh-studio",
       "win": { "target": ["portable"] },
       "portable": { "artifactName": "TTRPG-Helper-Studio-Portable.exe" }
     }
   }
   ```
3. Run:
   ```powershell
   npx electron-builder --win portable
   ```
   The generated single `.exe` runs without installation.
