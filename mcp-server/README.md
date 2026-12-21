# TTRPG Helper Kit — MCP Server

Zero-dependency Model Context Protocol (MCP) server over `stdio` (JSON-RPC 2.0) for building and validating `.ttrpgh` packages for **TTRPG Helper v4.0**.

Author: **AlexeyMaster67**  
License: **PolyForm Noncommercial 1.0.0**

## Available Tools

| Tool | Description |
| --- | --- |
| `create_monster` | Generates a valid `SRD 5.2.1` or `custom` monster statblock JSON object. |
| `create_spell` | Generates a valid spell JSON object. |
| `create_encounter` | Builds a balanced encounter draft for a given party level, party size, and biome. |
| `validate_package` | Validates a package folder or `.ttrpgh` ZIP archive (`manifest.json`, forbidden extensions, zip-slip). |
| `pack_ttrpgh` | Validates and packs a folder into a `.ttrpgh` ZIP archive (`DEFLATE` via built-in `node:zlib`). |
| `unpack_ttrpgh` | Safely unpacks a `.ttrpgh` ZIP archive into a target directory with zip-slip and extension checks. |

## Running Locally

With Node.js 24+ (native TypeScript execution, no `npm install` needed):

```powershell
node src/index.ts
```

Run tests:

```powershell
node --test test/tools.test.mjs
```

If you prefer compiled JS output on Node 20/22:

```powershell
tsc -p tsconfig.json
node dist/index.js
```

## MCP Client Configuration (`stdio`)

### Claude Desktop

```json
{
  "mcpServers": {
    "ttrpgh-kit": {
      "command": "node",
      "args": ["/path/to/TTRPG-Helper-Kit/mcp-server/src/index.ts"]
    }
  }
}
```

### Cursor

Add to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "ttrpgh-kit": {
      "command": "node",
      "args": ["/path/to/TTRPG-Helper-Kit/mcp-server/src/index.ts"]
    }
  }
}
```

### Antigravity

Add to your MCP configuration:

```json
{
  "mcpServers": {
    "ttrpgh-kit": {
      "command": "node",
      "args": ["/path/to/TTRPG-Helper-Kit/mcp-server/src/index.ts"]
    }
  }
}
```

## Security Rules Enforced

- `manifest.json` must exist at the archive/folder root with valid `id`, `name`, `version`, and `type`.
- Forbidden extensions are rejected on validation, pack, and unpack: `.exe`, `.dll`, `.bat`, `.cmd`, `.ps1`, `.vbs`.
- Zip-slip paths (`../`, leading `/`, leading `\`, Windows drive prefixes like `C:`) are rejected.
