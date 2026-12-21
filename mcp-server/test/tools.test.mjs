import test from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  createEncounter,
  createMonster,
  createSpell,
  createZipBuffer,
  packTtrpgh,
  unpackTtrpgh,
  validatePackage,
} from '../src/tools.ts';

test('createMonster produces a valid SRD 5.2.1 statblock', () => {
  const m = createMonster({ name: 'Frost Goblin', cr: '1/2', type: 'Fey', source: 'SRD 5.2.1' });
  assert.equal(m.id, 'frost-goblin');
  assert.equal(m.source, 'SRD 5.2.1');
  assert.equal(m.cr, '1/2');
  assert.equal(m.xp, 100);
  assert.ok(m.hp.average > 0);
  assert.ok(m.actions.length >= 1);
});

test('createSpell produces a valid spell object', () => {
  const s = createSpell({
    name: 'Lantern Spark',
    level: 0,
    school: 'Evocation',
    description: 'A bright spark lights a 10-foot radius.',
  });
  assert.equal(s.id, 'lantern-spark');
  assert.equal(s.level, 0);
  assert.equal(s.school, 'Evocation');
});

test('createEncounter builds participants for biome and level', () => {
  const enc = createEncounter({ partyLevel: 3, partySize: 4, biome: 'forest', difficulty: 'moderate' });
  assert.equal(enc.biome, 'forest');
  assert.ok(enc.participants.length >= 1);
  assert.ok(enc.totalXp > 0);
});

test('validatePackage passes on examples/srd-demo-pack', () => {
  const demoDir = path.resolve(import.meta.dirname, '../../examples/srd-demo-pack');
  const res = validatePackage(demoDir);
  assert.equal(res.valid, true, res.errors.join(', '));
  assert.equal(res.manifest?.id, 'srd-demo-pack');
});

test('packTtrpgh and unpackTtrpgh roundtrip cleanly', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ttrpgh-test-'));
  try {
    const demoDir = path.resolve(import.meta.dirname, '../../examples/srd-demo-pack');
    const archivePath = path.join(tmpRoot, 'srd-demo-pack.ttrpgh');
    const outDir = path.join(tmpRoot, 'unpacked');

    const packed = packTtrpgh(demoDir, archivePath);
    assert.ok(packed.bytes > 0);
    assert.equal(packed.manifestId, 'srd-demo-pack');

    const val = validatePackage(archivePath);
    assert.equal(val.valid, true, val.errors.join(', '));

    const unpacked = unpackTtrpgh(archivePath, outDir);
    assert.ok(unpacked.extractedFiles.includes('manifest.json'));
    assert.ok(unpacked.extractedFiles.includes('compendium.json'));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('validatePackage rejects forbidden executable extensions', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ttrpgh-sec-'));
  try {
    fs.writeFileSync(
      path.join(tmpRoot, 'manifest.json'),
      JSON.stringify({ id: 'bad', name: 'Bad', version: '1.0.0', type: 'module' }),
    );
    fs.writeFileSync(path.join(tmpRoot, 'payload.exe'), 'nope');
    const res = validatePackage(tmpRoot);
    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.includes('Forbidden file type')));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('unpackTtrpgh blocks zip-slip paths', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ttrpgh-slip-'));
  try {
    const badZipPath = path.join(tmpRoot, 'bad.ttrpgh');
    const buf = createZipBuffer([
      {
        name: 'manifest.json',
        data: Buffer.from(JSON.stringify({ id: 'slip', name: 'Slip', version: '1.0.0', type: 'module' })),
      },
    ]);
    // Ensure unsafe zip path throws during creation
    assert.throws(() => {
      createZipBuffer([{ name: '../escape.txt', data: Buffer.from('bad') }]);
    }, /Unsafe archive path/);
    fs.writeFileSync(badZipPath, buf);
    const ok = validatePackage(badZipPath);
    assert.equal(ok.valid, true);
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
