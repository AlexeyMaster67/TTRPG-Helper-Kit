import * as fs from 'node:fs';
import * as path from 'node:path';
import * as zlib from 'node:zlib';

export const FORBIDDEN_EXTENSIONS = new Set([
  '.exe',
  '.dll',
  '.bat',
  '.cmd',
  '.ps1',
  '.vbs',
]);

export const VALID_PACKAGE_TYPES = new Set([
  'compendium',
  'theme',
  'system',
  'module',
  'atlas',
  'worldbuilding',
]);

const CRC32_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let j = 0; j < 8; j++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC32_TABLE[i] = c >>> 0;
}

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'entry';
}

export function isUnsafeZipPath(entryName: string): boolean {
  if (!entryName || entryName.includes('\0')) return true;
  if (entryName.startsWith('/') || entryName.startsWith('\\')) return true;
  if (/^[a-zA-Z]:/.test(entryName)) return true;
  const normalized = entryName.replace(/\\/g, '/');
  const parts = normalized.split('/');
  return parts.some((p) => p === '..');
}

function hasForbiddenExtension(entryName: string): boolean {
  const lower = entryName.toLowerCase();
  const ext = path.extname(lower);
  return FORBIDDEN_EXTENSIONS.has(ext);
}

export interface ZipEntry {
  name: string;
  data: Buffer;
}

export function createZipBuffer(entries: ZipEntry[], useDeflate = true): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const cleanName = entry.name.replace(/\\/g, '/').replace(/^\/+/, '');
    if (isUnsafeZipPath(cleanName)) {
      throw new Error(`Unsafe archive path: ${entry.name}`);
    }
    const nameBuf = Buffer.from(cleanName, 'utf8');
    const uncompressed = entry.data;
    const checksum = crc32(uncompressed);

    let method = 0;
    let payload: Buffer = uncompressed;
    if (useDeflate && uncompressed.length > 0) {
      const deflated = zlib.deflateRawSync(uncompressed);
      if (deflated.length < uncompressed.length) {
        method = 8;
        payload = deflated;
      }
    }

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // signature
    localHeader.writeUInt16LE(20, 4); // version needed
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 flag
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(0, 10); // mod time
    localHeader.writeUInt16LE(0x5421, 12); // mod date
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(payload.length, 18);
    localHeader.writeUInt32LE(uncompressed.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // extra len

    localParts.push(localHeader, nameBuf, payload);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // signature
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 flag
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0x5421, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(payload.length, 20);
    centralHeader.writeUInt32LE(uncompressed.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // extra len
    centralHeader.writeUInt16LE(0, 32); // comment len
    centralHeader.writeUInt16LE(0, 34); // disk start
    centralHeader.writeUInt16LE(0, 36); // internal attrs
    centralHeader.writeUInt32LE(0, 38); // external attrs
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + payload.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDir, eocd]);
}

export function readZipBuffer(zipBuf: Buffer): ZipEntry[] {
  let eocdOffset = -1;
  const minOffset = Math.max(0, zipBuf.length - 65557);
  for (let i = zipBuf.length - 22; i >= minOffset; i--) {
    if (zipBuf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Invalid ZIP archive: End of Central Directory not found.');
  }

  const totalEntries = zipBuf.readUInt16LE(eocdOffset + 10);
  const centralOffset = zipBuf.readUInt32LE(eocdOffset + 16);
  const entries: ZipEntry[] = [];
  let ptr = centralOffset;

  for (let i = 0; i < totalEntries; i++) {
    if (zipBuf.readUInt32LE(ptr) !== 0x02014b50) {
      throw new Error('Invalid ZIP archive: corrupt Central Directory entry.');
    }
    const method = zipBuf.readUInt16LE(ptr + 10);
    const compressedSize = zipBuf.readUInt32LE(ptr + 20);
    const uncompressedSize = zipBuf.readUInt32LE(ptr + 24);
    const nameLen = zipBuf.readUInt16LE(ptr + 28);
    const extraLen = zipBuf.readUInt16LE(ptr + 30);
    const commentLen = zipBuf.readUInt16LE(ptr + 32);
    const localOffset = zipBuf.readUInt32LE(ptr + 42);
    const name = zipBuf.subarray(ptr + 46, ptr + 46 + nameLen).toString('utf8');
    ptr += 46 + nameLen + extraLen + commentLen;

    if (zipBuf.readUInt32LE(localOffset) !== 0x04034b50) {
      throw new Error(`Invalid ZIP archive: corrupt local header for ${name}`);
    }
    const localNameLen = zipBuf.readUInt16LE(localOffset + 26);
    const localExtraLen = zipBuf.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const rawData = zipBuf.subarray(dataStart, dataStart + compressedSize);

    let data: Buffer;
    if (method === 0) {
      data = Buffer.from(rawData);
    } else if (method === 8) {
      data = zlib.inflateRawSync(rawData);
    } else {
      throw new Error(`Unsupported ZIP compression method ${method} for ${name}`);
    }

    if (data.length !== uncompressedSize) {
      throw new Error(`ZIP size mismatch for ${name}`);
    }

    entries.push({ name, data });
  }

  return entries;
}

function collectFilesRecursive(rootDir: string, currentDir = rootDir): ZipEntry[] {
  const entries: ZipEntry[] = [];
  const items = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const item of items) {
    const fullPath = path.join(currentDir, item.name);
    if (item.isDirectory()) {
      entries.push(...collectFilesRecursive(rootDir, fullPath));
    } else if (item.isFile()) {
      const rel = path.relative(rootDir, fullPath).replace(/\\/g, '/');
      entries.push({ name: rel, data: fs.readFileSync(fullPath) });
    }
  }
  return entries;
}

const CR_XP: Record<string, number> = {
  '0': 10,
  '1/8': 25,
  '1/4': 50,
  '1/2': 100,
  '1': 200,
  '2': 450,
  '3': 700,
  '4': 1100,
  '5': 1800,
  '6': 2300,
  '7': 2900,
  '8': 3900,
  '9': 5000,
  '10': 5900,
};

function crToNumeric(cr: string): number {
  if (cr.includes('/')) {
    const [a, b] = cr.split('/').map(Number);
    return b ? a / b : 0;
  }
  const n = Number(cr);
  return Number.isFinite(n) ? n : 1;
}

function proficiencyBonus(cr: string): number {
  const n = crToNumeric(cr);
  if (n < 5) return 2;
  if (n < 9) return 3;
  if (n < 13) return 4;
  if (n < 17) return 5;
  return 6;
}

export interface CreateMonsterArgs {
  name: string;
  cr?: string;
  type?: string;
  size?: string;
  alignment?: string;
  ac?: number;
  hpAverage?: number;
  hpFormula?: string;
  speedWalk?: number;
  source?: 'SRD 5.2.1' | 'custom';
  abilities?: Partial<Record<'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha', number>>;
  traits?: Array<{ name: string; description: string }>;
  actions?: Array<{ name: string; attackBonus?: number; reach?: string; damage?: string; description?: string }>;
}

export function createMonster(args: CreateMonsterArgs) {
  if (!args.name || !args.name.trim()) {
    throw new Error('Monster name is required.');
  }
  const cr = args.cr ?? '1';
  const crNum = crToNumeric(cr);
  const pb = proficiencyBonus(cr);
  const abilities = {
    str: args.abilities?.str ?? Math.min(24, Math.max(6, Math.round(10 + crNum))),
    dex: args.abilities?.dex ?? 12,
    con: args.abilities?.con ?? Math.min(22, Math.max(8, Math.round(10 + crNum * 0.8))),
    int: args.abilities?.int ?? 10,
    wis: args.abilities?.wis ?? 10,
    cha: args.abilities?.cha ?? 8,
  };
  const strMod = Math.floor((abilities.str - 10) / 2);
  const hitDiceCount = Math.max(1, Math.round(crNum * 3) || 1);
  const conMod = Math.floor((abilities.con - 10) / 2);
  const computedHp = Math.max(4, hitDiceCount * (4.5 + conMod));

  return {
    id: slugify(args.name),
    name: args.name.trim(),
    size: args.size ?? 'Medium',
    type: args.type ?? 'Humanoid',
    alignment: args.alignment ?? 'Unaligned',
    cr,
    xp: CR_XP[cr] ?? Math.round(crNum * 400),
    proficiencyBonus: pb,
    ac: args.ac ?? Math.min(20, 11 + Math.floor(crNum * 0.5) + Math.floor((abilities.dex - 10) / 2)),
    hp: {
      average: args.hpAverage ?? Math.round(computedHp),
      formula: args.hpFormula ?? `${hitDiceCount}d8${conMod >= 0 ? ` + ${hitDiceCount * conMod}` : ` - ${hitDiceCount * Math.abs(conMod)}`}`,
    },
    speed: { walk: args.speedWalk ?? 30 },
    abilities,
    traits: args.traits ?? [],
    actions: args.actions ?? [
      {
        name: 'Strike',
        attackBonus: strMod + pb,
        reach: '5 ft.',
        damage: `1d8${strMod >= 0 ? ` + ${strMod}` : ` - ${Math.abs(strMod)}`} bludgeoning`,
      },
    ],
    source: args.source ?? 'SRD 5.2.1',
  };
}

export interface CreateSpellArgs {
  name: string;
  level?: number;
  school?: string;
  castingTime?: string;
  range?: string;
  components?: string[];
  duration?: string;
  concentration?: boolean;
  ritual?: boolean;
  description: string;
  source?: 'SRD 5.2.1' | 'custom';
}

export function createSpell(args: CreateSpellArgs) {
  if (!args.name || !args.name.trim()) {
    throw new Error('Spell name is required.');
  }
  if (!args.description || !args.description.trim()) {
    throw new Error('Spell description is required.');
  }
  const level = args.level ?? 1;
  if (!Number.isInteger(level) || level < 0 || level > 9) {
    throw new Error('Spell level must be an integer between 0 and 9.');
  }
  return {
    id: slugify(args.name),
    name: args.name.trim(),
    level,
    school: args.school ?? 'Evocation',
    castingTime: args.castingTime ?? '1 action',
    range: args.range ?? '60 feet',
    components: args.components ?? ['V', 'S'],
    duration: args.duration ?? 'Instantaneous',
    concentration: Boolean(args.concentration),
    ritual: Boolean(args.ritual),
    description: args.description.trim(),
    source: args.source ?? 'SRD 5.2.1',
  };
}

const BIOME_ROSTERS: Record<string, Array<{ name: string; cr: string; role: string }>> = {
  forest: [
    { name: 'Bramble Stalker', cr: '1/2', role: 'Skirmisher' },
    { name: 'Mossbound Bear', cr: '1', role: 'Brute' },
    { name: 'Canopy Archer', cr: '1/4', role: 'Ranged' },
    { name: 'Elder Treant Guard', cr: '3', role: 'Controller' },
  ],
  dungeon: [
    { name: 'Crypt Sentinel', cr: '1/2', role: 'Soldier' },
    { name: 'Rust Scavenger', cr: '1', role: 'Bruiser' },
    { name: 'Shadow Acolyte', cr: '1/4', role: 'Caster' },
    { name: 'Iron Golem Shard', cr: '3', role: 'Defender' },
  ],
  mountain: [
    { name: 'Crag Wolf', cr: '1/2', role: 'Skirmisher' },
    { name: 'Ridge Wyvernling', cr: '2', role: 'Striker' },
    { name: 'Stonecaller', cr: '1', role: 'Caster' },
  ],
  swamp: [
    { name: 'Mire Lurker', cr: '1/2', role: 'Ambusher' },
    { name: 'Bog Shambler', cr: '2', role: 'Brute' },
    { name: 'Spore Weaver', cr: '1', role: 'Controller' },
  ],
  urban: [
    { name: 'Rooftop Cutthroat', cr: '1/2', role: 'Skirmisher' },
    { name: 'Alley Enforcer', cr: '1', role: 'Brute' },
    { name: 'Street Hexer', cr: '1/4', role: 'Caster' },
  ],
};

export interface CreateEncounterArgs {
  partyLevel: number;
  partySize?: number;
  biome?: string;
  difficulty?: 'low' | 'moderate' | 'high';
  title?: string;
}

export function createEncounter(args: CreateEncounterArgs) {
  const level = Math.max(1, Math.min(20, Math.round(args.partyLevel)));
  const partySize = Math.max(1, Math.min(10, Math.round(args.partySize ?? 4)));
  const biomeKey = (args.biome ?? 'dungeon').toLowerCase();
  const difficulty = args.difficulty ?? 'moderate';
  const roster = BIOME_ROSTERS[biomeKey] ?? BIOME_ROSTERS.dungeon;

  const perCharBudget =
    difficulty === 'low' ? level * 75 :
    difficulty === 'high' ? level * 175 :
    level * 120;
  const xpBudget = perCharBudget * partySize;

  let remaining = xpBudget;
  const counts = new Map<string, { name: string; cr: string; role: string; count: number; xpEach: number }>();

  for (let i = 0; i < roster.length && remaining > 0; i++) {
    const pick = roster[(roster.length - 1 - i) % roster.length];
    const xpEach = CR_XP[pick.cr] ?? 200;
    if (xpEach <= remaining) {
      const qty = Math.max(1, Math.min(4, Math.floor(remaining / xpEach)));
      counts.set(pick.name, { ...pick, count: qty, xpEach });
      remaining -= qty * xpEach;
    }
  }

  if (counts.size === 0) {
    const fallback = roster[0];
    counts.set(fallback.name, { ...fallback, count: 1, xpEach: CR_XP[fallback.cr] ?? 100 });
  }

  const participants = Array.from(counts.values());
  const totalXp = participants.reduce((sum, p) => sum + p.count * p.xpEach, 0);

  return {
    id: slugify(args.title ?? `${biomeKey}-encounter-lvl-${level}`),
    title: args.title ?? `${biomeKey.charAt(0).toUpperCase() + biomeKey.slice(1)} Encounter (Lv. ${level})`,
    biome: biomeKey,
    partyLevel: level,
    partySize,
    difficulty,
    xpBudget,
    totalXp,
    participants,
    notes: 'Generated encounter template. Adjust creature HP and terrain features before play.',
  };
}

export interface ValidationResult {
  valid: boolean;
  target: string;
  fileCount: number;
  manifest?: Record<string, unknown>;
  errors: string[];
  warnings: string[];
}

function validateEntries(target: string, entries: ZipEntry[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  let manifest: Record<string, unknown> | undefined;

  for (const entry of entries) {
    const norm = entry.name.replace(/\\/g, '/');
    if (isUnsafeZipPath(norm)) {
      errors.push(`Unsafe path detected (zip-slip): ${entry.name}`);
      continue;
    }
    if (hasForbiddenExtension(norm)) {
      errors.push(`Forbidden file type detected: ${entry.name}`);
    }
  }

  const manifestEntry = entries.find((e) => e.name.replace(/\\/g, '/') === 'manifest.json');
  if (!manifestEntry) {
    errors.push('Missing required root file: manifest.json');
  } else {
    try {
      const parsed = JSON.parse(manifestEntry.data.toString('utf8'));
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        errors.push('manifest.json must be a JSON object.');
      } else {
        manifest = parsed as Record<string, unknown>;
        for (const field of ['id', 'name', 'version', 'type']) {
          if (typeof manifest[field] !== 'string' || !(manifest[field] as string).trim()) {
            errors.push(`manifest.json is missing non-empty string field "${field}".`);
          }
        }
        if (typeof manifest.type === 'string' && !VALID_PACKAGE_TYPES.has(manifest.type)) {
          warnings.push(`Unknown package type "${manifest.type}". Expected one of: ${Array.from(VALID_PACKAGE_TYPES).join(', ')}.`);
        }
        if (typeof manifest.entry === 'string') {
          const entryNorm = manifest.entry.replace(/\\/g, '/');
          if (!entries.some((e) => e.name.replace(/\\/g, '/') === entryNorm)) {
            errors.push(`manifest.json entry file not found in package: ${manifest.entry}`);
          }
        }
      }
    } catch (err) {
      errors.push(`Invalid JSON in manifest.json: ${(err as Error).message}`);
    }
  }

  return {
    valid: errors.length === 0,
    target,
    fileCount: entries.length,
    manifest,
    errors,
    warnings,
  };
}

export function validatePackage(targetPath: string): ValidationResult {
  const resolved = path.resolve(targetPath);
  if (!fs.existsSync(resolved)) {
    return {
      valid: false,
      target: resolved,
      fileCount: 0,
      errors: [`Path does not exist: ${resolved}`],
      warnings: [],
    };
  }
  const stat = fs.statSync(resolved);
  if (stat.isDirectory()) {
    return validateEntries(resolved, collectFilesRecursive(resolved));
  }
  const zipBuf = fs.readFileSync(resolved);
  const entries = readZipBuffer(zipBuf);
  return validateEntries(resolved, entries);
}

export function packTtrpgh(sourceDir: string, outputFile: string) {
  const resolvedSrc = path.resolve(sourceDir);
  if (!fs.existsSync(resolvedSrc) || !fs.statSync(resolvedSrc).isDirectory()) {
    throw new Error(`Source directory does not exist: ${resolvedSrc}`);
  }
  const entries = collectFilesRecursive(resolvedSrc);
  const validation = validateEntries(resolvedSrc, entries);
  if (!validation.valid) {
    throw new Error(`Package validation failed: ${validation.errors.join('; ')}`);
  }

  const resolvedOut = path.resolve(outputFile);
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });
  const zipBuf = createZipBuffer(entries, true);
  fs.writeFileSync(resolvedOut, zipBuf);

  return {
    outputFile: resolvedOut,
    bytes: zipBuf.length,
    fileCount: entries.length,
    manifestId: validation.manifest?.id ?? null,
    manifestVersion: validation.manifest?.version ?? null,
  };
}

export function unpackTtrpgh(archivePath: string, outputDir: string) {
  const resolvedArchive = path.resolve(archivePath);
  if (!fs.existsSync(resolvedArchive) || !fs.statSync(resolvedArchive).isFile()) {
    throw new Error(`Archive file does not exist: ${resolvedArchive}`);
  }
  const zipBuf = fs.readFileSync(resolvedArchive);
  const entries = readZipBuffer(zipBuf);
  const validation = validateEntries(resolvedArchive, entries);
  if (!validation.valid) {
    throw new Error(`Unsafe or invalid package: ${validation.errors.join('; ')}`);
  }

  const resolvedOut = path.resolve(outputDir);
  fs.mkdirSync(resolvedOut, { recursive: true });

  const written: string[] = [];
  for (const entry of entries) {
    const norm = entry.name.replace(/\\/g, '/');
    if (norm.endsWith('/')) continue;
    const dest = path.resolve(resolvedOut, norm);
    if (!dest.startsWith(resolvedOut + path.sep) && dest !== resolvedOut) {
      throw new Error(`Blocked path traversal attempt: ${entry.name}`);
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, entry.data);
    written.push(norm);
  }

  return {
    outputDir: resolvedOut,
    extractedFiles: written,
    fileCount: written.length,
  };
}
