import * as readline from 'node:readline';
import {
  createEncounter,
  createMonster,
  createSpell,
  packTtrpgh,
  unpackTtrpgh,
  validatePackage,
} from './tools.ts';

interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

const TOOL_DEFINITIONS = [
  {
    name: 'create_monster',
    description: 'Generate a valid SRD 5.2.1 or custom monster statblock JSON object.',
    inputSchema: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string' },
        cr: { type: 'string', default: '1' },
        type: { type: 'string', default: 'Humanoid' },
        size: { type: 'string', default: 'Medium' },
        alignment: { type: 'string', default: 'Unaligned' },
        ac: { type: 'number' },
        hpAverage: { type: 'number' },
        hpFormula: { type: 'string' },
        speedWalk: { type: 'number', default: 30 },
        source: { type: 'string', enum: ['SRD 5.2.1', 'custom'], default: 'SRD 5.2.1' },
      },
    },
  },
  {
    name: 'create_spell',
    description: 'Generate a valid spell JSON object.',
    inputSchema: {
      type: 'object',
      required: ['name', 'description'],
      properties: {
        name: { type: 'string' },
        level: { type: 'number', minimum: 0, maximum: 9, default: 1 },
        school: { type: 'string', default: 'Evocation' },
        castingTime: { type: 'string', default: '1 action' },
        range: { type: 'string', default: '60 feet' },
        components: { type: 'array', items: { type: 'string' } },
        duration: { type: 'string', default: 'Instantaneous' },
        concentration: { type: 'boolean', default: false },
        ritual: { type: 'boolean', default: false },
        description: { type: 'string' },
        source: { type: 'string', enum: ['SRD 5.2.1', 'custom'], default: 'SRD 5.2.1' },
      },
    },
  },
  {
    name: 'create_encounter',
    description: 'Assemble an encounter draft for a given party level, party size, and biome.',
    inputSchema: {
      type: 'object',
      required: ['partyLevel'],
      properties: {
        partyLevel: { type: 'number', minimum: 1, maximum: 20 },
        partySize: { type: 'number', minimum: 1, maximum: 10, default: 4 },
        biome: { type: 'string', default: 'dungeon' },
        difficulty: { type: 'string', enum: ['low', 'moderate', 'high'], default: 'moderate' },
        title: { type: 'string' },
      },
    },
  },
  {
    name: 'validate_package',
    description: 'Validate a package folder or .ttrpgh archive (manifest, forbidden extensions, zip-slip).',
    inputSchema: {
      type: 'object',
      required: ['targetPath'],
      properties: {
        targetPath: { type: 'string' },
      },
    },
  },
  {
    name: 'pack_ttrpgh',
    description: 'Validate and pack a folder into a .ttrpgh ZIP archive.',
    inputSchema: {
      type: 'object',
      required: ['sourceDir', 'outputFile'],
      properties: {
        sourceDir: { type: 'string' },
        outputFile: { type: 'string' },
      },
    },
  },
  {
    name: 'unpack_ttrpgh',
    description: 'Safely unpack a .ttrpgh ZIP archive into a directory with security checks.',
    inputSchema: {
      type: 'object',
      required: ['archivePath', 'outputDir'],
      properties: {
        archivePath: { type: 'string' },
        outputDir: { type: 'string' },
      },
    },
  },
];

function send(message: Record<string, unknown>) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

function sendResult(id: string | number | null | undefined, result: unknown) {
  send({ jsonrpc: '2.0', id: id ?? null, result });
}

function sendError(id: string | number | null | undefined, code: number, message: string) {
  send({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });
}

function callTool(name: string, args: Record<string, unknown>) {
  switch (name) {
    case 'create_monster':
      return createMonster(args as unknown as Parameters<typeof createMonster>[0]);
    case 'create_spell':
      return createSpell(args as unknown as Parameters<typeof createSpell>[0]);
    case 'create_encounter':
      return createEncounter(args as unknown as Parameters<typeof createEncounter>[0]);
    case 'validate_package':
      return validatePackage(String(args.targetPath ?? ''));
    case 'pack_ttrpgh':
      return packTtrpgh(String(args.sourceDir ?? ''), String(args.outputFile ?? ''));
    case 'unpack_ttrpgh':
      return unpackTtrpgh(String(args.archivePath ?? ''), String(args.outputDir ?? ''));
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  let req: JsonRpcRequest;
  try {
    req = JSON.parse(trimmed) as JsonRpcRequest;
  } catch {
    sendError(null, -32700, 'Parse error');
    return;
  }

  if (req.method === 'notifications/initialized') {
    return;
  }

  if (req.method === 'ping') {
    sendResult(req.id, {});
    return;
  }

  if (req.method === 'initialize') {
    sendResult(req.id, {
      protocolVersion: '2024-11-05',
      capabilities: {
        tools: {},
      },
      serverInfo: {
        name: 'ttrpg-helper-kit-mcp',
        version: '1.0.0',
      },
    });
    return;
  }

  if (req.method === 'tools/list') {
    sendResult(req.id, { tools: TOOL_DEFINITIONS });
    return;
  }

  if (req.method === 'tools/call') {
    const toolName = String(req.params?.name ?? '');
    const toolArgs = (req.params?.arguments ?? {}) as Record<string, unknown>;
    try {
      const output = callTool(toolName, toolArgs);
      sendResult(req.id, {
        content: [
          {
            type: 'text',
            text: JSON.stringify(output, null, 2),
          },
        ],
      });
    } catch (err) {
      sendResult(req.id, {
        isError: true,
        content: [
          {
            type: 'text',
            text: (err as Error).message,
          },
        ],
      });
    }
    return;
  }

  sendError(req.id, -32601, `Method not found: ${req.method}`);
});
