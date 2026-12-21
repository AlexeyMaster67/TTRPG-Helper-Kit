# TTRPG Helper Kit

**[Русский](./README.ru.md)** | **English**

Developer toolkit, Model Context Protocol (MCP) server, offline plugin studio, and archived incubator modules for building `.ttrpgh` packages for **TTRPG Helper v4.0**.

- **Author:** **AlexeyMaster67**
- **License:** **PolyForm Noncommercial 1.0.0** (see [LICENSE](./LICENSE))
- **Related:** [TTRPG-Helper](https://github.com/AlexeyMaster67/TTRPG-Helper) · [Website](https://alexeymaster67.github.io/ttrpghelper/) · [Plugin Storefront](https://alexeymaster67.github.io/TTRPG-Helper-Plugins/)

## Repository Structure

| Directory | Purpose |
| --- | --- |
| `schemas/` | Shared JSON Schemas (draft 2020-12) for `manifest.json`, `compendium.json`, and `system.json` (`.ttrpgh` v2). |
| `mcp-server/` | Zero-dependency Node.js/TypeScript MCP server (`stdio`, JSON-RPC 2.0) for creating, validating, packing, and unpacking `.ttrpgh` packages. |
| `studio/` | Lightweight, fully offline Dark Minimal UI editor (`index.html`) for authoring manifests, monsters, spells, and themes, with built-in validation and JSON / `.ttrpgh` export. |
| `examples/` | Reference `.ttrpgh` source folders for compendium packs, themes, and game system stubs. |
| `incubator/` | Archived modules extracted from TTRPG Helper core (`Worldbuilding`, `Atlas Forge`, `Pathfinder 2e`, `Cyberpunk RED`, `dnd5e_2014`, `dnd5e_2024`) for future packaging as standalone `.ttrpgh` plugins. |

## Quick Start

### MCP Server (`mcp-server/`)

Requires Node.js 20+ (Node.js 24+ runs `.ts` directly with native type stripping).

```powershell
cd mcp-server
node --test test/tools.test.mjs
```

See [mcp-server/README.md](./mcp-server/README.md) for stdio configuration examples (Claude Desktop, Cursor, Antigravity).

### Studio (`studio/`)

Open `studio/index.html` directly in any modern browser — no build step or server required. See [studio/README.md](./studio/README.md) for packaging notes.

### Examples (`examples/`)

- `examples/srd-demo-pack` — SRD 5.2.1 compendium pack stub
- `examples/dark-gold-theme` — Dark Gold visual theme package
- `examples/pf2e-stub` — Pathfinder 2e system package stub
- `examples/cyberpunk-stub` — Cyberpunk RED system package stub

## Security Constraints for `.ttrpgh` Packages

Every `.ttrpgh` package is a ZIP archive containing a valid `manifest.json` at its root. Packages must not contain executable or script binaries (`.exe`, `.dll`, `.bat`, `.cmd`, `.ps1`, `.vbs`) or path-traversal entries (`../`, leading `/`, or drive letters).
