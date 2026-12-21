# Incubator Modules

Archived snapshot of optional modules copied from TTRPG Helper core during the v4.0 modularization. These files are preserved here as source material for future standalone `.ttrpgh` plugins.

> Nothing in this directory is imported by TTRPG Helper core at runtime.

## Contents

### Worldbuilding & WBMD
- `src/components/worldbuilding/` — UI components for worldbuilding notes, atlas views, and editing panels.
- `src/store/wbStore.ts` — state store for worldbuilding documents and links.
- `src/services/wbBroadcastBridge.ts` — cross-window sync bridge.
- `src/services/wbIndexEngine.ts` — document indexing and search helper.
- `src/services/wbStorageService.ts` — local persistence service for worldbuilding data.
- `src/types/wbmd.ts` — TypeScript definitions for WBMD documents.
- `src/utils/wbMarkdownParser.ts` — WBMD Markdown parser.
- `src/i18n/modules/wb.en.ts`, `wb.ru.ts`, `wb.types.ts` — localization strings and types.

### World Atlas Generator
- `src/engine/worldAtlasGenerator.ts` — procedural world atlas generation engine.
- `src/data/atlasStamps.ts` — stamp definitions for atlas rendering.

### Game System Modules
- `src/systems/pathfinder2e/` — Pathfinder 2e ruleset module.
- `src/systems/cyberpunk_red/` — Cyberpunk RED ruleset module.
- `src/systems/dnd5e/dnd5e_2014.ts`, `dnd5e_2024.ts` — legacy/variant D&D 5e ruleset definitions.

### Tests
- `src/tests/atlas_and_map_features.test.ts`
- `src/tests/wbmd_core.test.ts`
- `src/tests/wbmd_localization.test.ts`
- `src/tests/wbmd_parser.test.ts`
- `src/tests/cyberpunk_red.test.ts`
- `src/tests/pathfinder2e.test.ts`

## Planned Plugin Split

| Future `.ttrpgh` Package | Source Modules |
| --- | --- |
| `worldbuilding-wbmd.ttrpgh` | `components/worldbuilding`, `wbStore`, `wb*` services, `wbmd`, `wbMarkdownParser`, `wb.*` i18n |
| `world-atlas.ttrpgh` | `worldAtlasGenerator`, `atlasStamps` |
| `system-pf2e.ttrpgh` | `systems/pathfinder2e` |
| `system-cyberpunk-red.ttrpgh` | `systems/cyberpunk_red` |
| `system-dnd5e-legacy.ttrpgh` | `systems/dnd5e/dnd5e_2014.ts`, `dnd5e_2024.ts` |
