# TTRPG Helper Kit

**Русский** | **[English](./README.en.md)**

Набор инструментов разработчика, локальный MCP-сервер, оффлайн-студия плагинов и архив вынесенных модулей (`incubator/`) для создания `.ttrpgh`-пакетов под **TTRPG Helper v4.0**.

- **Автор:** **AlexeyMaster67**
- **Лицензия:** **PolyForm Noncommercial 1.0.0** (см. [LICENSE](./LICENSE))
- **Ссылки:** [TTRPG-Helper](https://github.com/AlexeyMaster67/TTRPG-Helper) · [Сайт](https://alexeymaster67.github.io/ttrpghelper/) · [Витрина плагинов](https://alexeymaster67.github.io/TTRPG-Helper-Plugins/)

## Структура репозитория

| Папка | Назначение |
| --- | --- |
| `schemas/` | Единые JSON Schema (draft 2020-12) для `manifest.json`, `compendium.json` и `system.json` (контракт `.ttrpgh` v2). |
| `mcp-server/` | Zero-dependency Node.js/TypeScript MCP-сервер (`stdio`, JSON-RPC 2.0) для создания, проверки, упаковки и распаковки `.ttrpgh`-пакетов. |
| `studio/` | Лёгкий полностью оффлайновый редактор (`index.html`, Dark Minimal) для создания манифестов, монстров, заклинаний и тем со встроенной валидацией и экспортом JSON / `.ttrpgh`. |
| `examples/` | Эталонные примеры исходников `.ttrpgh` для контент-паков, тем и системных заглушек. |
| `incubator/` | Вынесенные из ядра модули (`Worldbuilding`, `Atlas Forge`, `Pathfinder 2e`, `Cyberpunk RED`, `dnd5e_2014`, `dnd5e_2024`), сохранённые для дальнейшей упаковки в отдельные `.ttrpgh`-плагины. |

## Быстрый старт

### MCP-сервер (`mcp-server/`)

Требуется Node.js 20+ (в Node.js 24+ файлы `.ts` запускаются напрямую без сборки).

```powershell
cd mcp-server
node --test test/tools.test.mjs
```

Примеры конфигурации `stdio` (Claude Desktop, Cursor, Antigravity) см. в [mcp-server/README.md](./mcp-server/README.md).

### Студия (`studio/`)

Откройте `studio/index.html` в любом современном браузере — без сборки и сервера. Инструкция по упаковке в портативный `.exe` — в [studio/README.md](./studio/README.md).

### Примеры (`examples/`)

- `examples/srd-demo-pack` — заготовка контент-пака SRD 5.2.1
- `examples/dark-gold-theme` — пакет темы оформления Dark Gold
- `examples/pf2e-stub` — заглушка системного пакета Pathfinder 2e
- `examples/cyberpunk-stub` — заглушка системного пакета Cyberpunk RED

## Требования безопасности к `.ttrpgh`

Каждый пакет `.ttrpgh` — это ZIP-архив с валидным `manifest.json` в корне. Запрещены исполняемые файлы и скрипты (`.exe`, `.dll`, `.bat`, `.cmd`, `.ps1`, `.vbs`) и пути с обходом каталогов (`../`, ведущий `/` или буквы дисков).
