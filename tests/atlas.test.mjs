import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { channels, catalog } from '../src/data/catalog.js';
import { initialPoints, extraPoints } from '../src/data/points.js';
import { locatingMethods, cunReference, channelLocatingNotes } from '../src/data/locating.js';
import {
  acupoints,
  modeledAcupoints,
  modeledByCode,
  classicCombos,
  symptomKeywords,
  getAcupoint,
  searchAcupoints,
  getLocatingMethod,
} from '../src/data/index.js';
import {
  mountAcupointAtlas,
  Acupoint3DAtlasElement,
  registerAcupointViewer,
} from '../src/lib/index.js';
import { ANATOMICAL_LANDMARKS, resolveGuideSpec } from '../src/scene/locating-guide.js';
import { associations } from '../src/scene/effects.js';
import { createHuman, nearestSurface } from '../src/scene/human-model.js';
import * as THREE from '../src/vendor/three.module.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function normalizePoints() {
  return [
    ...initialPoints.map((pt) => ({
      code: pt.code,
      name: pt.name,
      region: pt.region,
      pos: pt.pos,
      location: pt.location,
    })),
    ...extraPoints.map(([code, name, _pinyin, region, x, y, z, location]) => ({
      code,
      name,
      region,
      pos: [x, y, z],
      location,
    })),
  ];
}

test('repository layout contains standard project files at root', () => {
  for (const relPath of [
    'index.html',
    'package.json',
    'LICENSE',
    'README.md',
    '.nojekyll',
    'assets/preview.png',
    'licenses/HUMAN-MODEL-LICENSE.txt',
    'licenses/THREE-LICENSE.txt',
    'src/main.js',
    'src/styles/main.css',
    'src/lib/index.js',
    'src/lib/index.d.ts',
    'src/lib/acupoint-viewer.js',
    'src/scene/atlas-scene.js',
    'src/data/index.js',
    'data/acupoint-atlas.json',
    'examples/embed-demo.html',
  ]) {
    assert.equal(fs.existsSync(path.join(ROOT_DIR, relPath)), true, `Expected ${relPath} to exist`);
  }
});

test('meridian catalog covers 14 channels and 361 unique acupoint codes', () => {
  assert.equal(channels.length, 14);
  assert.equal(catalog.length, 361);

  const channelCodes = new Set();
  for (const ch of channels) {
    assert.ok(ch.code && ch.name && ch.route, `Channel missing metadata: ${JSON.stringify(ch)}`);
    assert.match(ch.color, /^#[0-9a-f]{6}$/i, `Invalid channel color on ${ch.code}`);
    assert.ok(Array.isArray(ch.names) && ch.names.length > 0, `Channel ${ch.code} has no points`);
    assert.equal(channelCodes.has(ch.code), false, `Duplicate channel code ${ch.code}`);
    channelCodes.add(ch.code);
  }

  const catalogCodes = new Set();
  for (const item of catalog) {
    assert.ok(channelCodes.has(item.channel), `Unknown channel ${item.channel} on ${item.code}`);
    assert.equal(catalogCodes.has(item.code), false, `Duplicate catalog code ${item.code}`);
    catalogCodes.add(item.code);
  }
});

test('3D acupoint dataset has 152 unique points with valid bounding-box coordinates', () => {
  const allPoints = normalizePoints();
  assert.equal(allPoints.length, 152);

  const seenCodes = new Set();
  for (const pt of allPoints) {
    assert.ok(pt.code && pt.name && pt.region && pt.location, `Point missing fields: ${JSON.stringify(pt)}`);
    assert.equal(seenCodes.has(pt.code), false, `Duplicate 3D acupoint code ${pt.code}`);
    seenCodes.add(pt.code);

    assert.equal(Array.isArray(pt.pos) && pt.pos.length === 3, true, `${pt.code}.pos must be a 3D vector`);
    const [x, y, z] = pt.pos;
    for (const [axis, value] of [['x', x], ['y', y], ['z', z]]) {
      assert.equal(Number.isFinite(value), true, `${pt.code}.${axis} must be finite`);
    }
    assert.ok(x >= -4 && x <= 4, `${pt.code}.x out of bounds: ${x}`);
    assert.ok(y >= 0 && y <= 8.5, `${pt.code}.y out of bounds: ${y}`);
    assert.ok(z >= -2 && z <= 2, `${pt.code}.z out of bounds: ${z}`);
  }
});

test('traditional symptom associations map to valid codes and 3D targets', () => {
  const pointCodes = new Set(normalizePoints().map((pt) => pt.code));
  const entries = Object.entries(associations);
  assert.equal(entries.length, 149);

  for (const [code, data] of entries) {
    assert.ok(pointCodes.has(code), `Association ${code} is not in 3D points dataset`);
    assert.ok(data.kind && data.note, `Association ${code} missing kind or note`);
    assert.ok(Array.isArray(data.targets) && data.targets.length > 0, `Association ${code} missing targets`);

    for (const [label, coords] of data.targets) {
      assert.equal(typeof label, 'string', `Invalid target label in ${code}`);
      assert.equal(Array.isArray(coords) && coords.length === 3, true, `Invalid coords in ${code}`);
      assert.equal(coords.every(Number.isFinite), true, `Non-finite coords in ${code}`);
    }
  }
});

test('human base mesh builds cleanly and surface projection returns valid hit', () => {
  const human = createHuman();
  assert.ok(human && human.geometry, 'createHuman() must return a Three.js mesh');

  const posAttr = human.geometry.getAttribute('position');
  assert.ok(posAttr && posAttr.count > 10000, 'Human geometry should contain dense vertex positions');

  const hit = nearestSurface(human, new THREE.Vector3(0.45, 5.4, 0.4));
  assert.ok(hit && hit.point && hit.normal, 'nearestSurface() must return point and normal');
  assert.equal(Number.isFinite(hit.point.x) && Number.isFinite(hit.point.y) && Number.isFinite(hit.point.z), true);
  assert.ok(Math.abs(hit.normal.length() - 1) < 0.05, 'Surface normal should be normalized');
});

test('all 152 3D acupoints provide complete locating methods and Renji tips', () => {
  const allPoints = normalizePoints();
  const codes = new Set(allPoints.map((pt) => pt.code));

  assert.equal(Object.keys(locatingMethods).length, allPoints.length);

  for (const pt of allPoints) {
    const entry = locatingMethods[pt.code];
    assert.ok(entry, `Missing locating method for ${pt.code}`);
    assert.ok(typeof entry.posture === 'string' && entry.posture.length > 0, `${pt.code}.posture required`);
    assert.ok(typeof entry.locate === 'string' && entry.locate.length > 0, `${pt.code}.locate required`);
    assert.ok(typeof entry.renji === 'string' && entry.renji.length > 0, `${pt.code}.renji required`);
  }

  for (const code of Object.keys(locatingMethods)) {
    assert.ok(codes.has(code), `Orphan locating method entry ${code}`);
  }

  assert.ok(Array.isArray(cunReference) && cunReference.length >= 6, 'cunReference should provide measurement standards');
  for (const ch of channels) {
    assert.ok(channelLocatingNotes[ch.name], `Missing channelLocatingNotes for ${ch.name}`);
  }
  assert.ok(channelLocatingNotes['经外奇穴'], 'Missing channelLocatingNotes for 经外奇穴');
});

test('all 152 3D acupoints resolve valid 3D surface locating ruler specs', () => {
  const allPoints = normalizePoints();
  const byCode = Object.fromEntries(
    allPoints.map((pt) => [
      pt.code,
      {
        ...pt,
        bilateral: !pt.code.startsWith('GV') && !pt.code.startsWith('CV') && pt.code !== 'EX-HN3',
      },
    ])
  );

  for (const pt of Object.values(byCode)) {
    const spec = resolveGuideSpec(pt, byCode);
    assert.ok(spec && typeof spec.formula === 'string' && spec.formula.length > 0, `${pt.code} missing formula`);
    assert.ok(Array.isArray(spec.anchors) && spec.anchors.length > 0, `${pt.code} missing 3D anchors`);
    for (const anchor of spec.anchors) {
      const resolvedPos = anchor.code
        ? byCode[anchor.code]?.pos
        : anchor.landmark
          ? ANATOMICAL_LANDMARKS[anchor.landmark]?.pos
          : anchor.pos;
      assert.ok(Array.isArray(resolvedPos) && resolvedPos.length === 3, `${pt.code} invalid anchor coordinates`);
      assert.ok(resolvedPos.every(Number.isFinite), `${pt.code} anchor coordinates must be finite`);
    }
  }
});

test('library public SDK, Web Component export, and generated JSON stay synced', () => {
  assert.equal(acupoints.length, 363);
  assert.equal(modeledAcupoints.length, 152);
  assert.equal(typeof mountAcupointAtlas, 'function');
  assert.equal(typeof Acupoint3DAtlasElement, 'function');
  assert.equal(typeof registerAcupointViewer, 'function');

  assert.equal(getAcupoint('合谷')?.code, 'LI4');
  assert.equal(getAcupoint('st36')?.name, '足三里');
  assert.equal(getAcupoint('人中')?.code, 'GV26');

  const hookResults = searchAcupoints('虎口');
  assert.ok(hookResults.some((p) => p.code === 'LI4') && hookResults.some((p) => p.code === 'LU7'));

  const toothacheResults = searchAcupoints('牙痛');
  assert.ok(toothacheResults.some((p) => p.code === 'LI4'), 'Symptom search 牙痛 should match LI4');
  const nauseaResults = searchAcupoints('恶心');
  assert.ok(nauseaResults.some((p) => p.code === 'PC6'), 'Symptom search 恶心 should match PC6');
  const insomniaResults = searchAcupoints('失眠');
  assert.ok(insomniaResults.some((p) => p.code === 'HT7'), 'Symptom search 失眠 should match HT7');

  const favFiltered = searchAcupoints('', { favoritesSet: new Set(['LI4', 'ST36']) });
  assert.deepEqual(
    favFiltered.map((p) => p.code).sort(),
    ['LI4', 'ST36']
  );

  assert.ok(classicCombos.length >= 6, 'Should include at least 6 classic acupoint combos');
  for (const combo of classicCombos) {
    assert.ok(combo.id && combo.name && Array.isArray(combo.codes) && combo.codes.length >= 2);
    for (const code of combo.codes) {
      assert.ok(modeledByCode[code], `Combo ${combo.id} references unmodeled point ${code}`);
    }
  }
  assert.ok(Object.keys(symptomKeywords).length >= 50, 'symptomKeywords should cover 50+ classic points');

  const li4Loc = getLocatingMethod('LI4');
  assert.equal(li4Loc?.modeled, true);
  assert.ok(li4Loc?.renji.includes('虎口'));

  const catalogOnlyLoc = getLocatingMethod('LU4');
  assert.equal(catalogOnlyLoc?.modeled, false);
  assert.ok(catalogOnlyLoc?.renji.length > 0);

  const jsonRaw = fs.readFileSync(path.join(ROOT_DIR, 'data', 'acupoint-atlas.json'), 'utf8');
  const parsed = JSON.parse(jsonRaw);
  assert.equal(parsed.version, '2.4.0');
  assert.equal(parsed.counts.channels, 14);
  assert.equal(parsed.counts.catalogTotal, 363);
  assert.equal(parsed.counts.modeled3D, 152);
  assert.equal(parsed.counts.locatingMethods, 152);
  assert.equal(parsed.counts.associations, 149);
  assert.equal(parsed.counts.classicCombos, classicCombos.length);
  assert.equal(parsed.classicCombos.length, classicCombos.length);
  assert.equal(parsed.acupoints.length, 363);
});
