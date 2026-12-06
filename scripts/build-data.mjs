/**
 * Exports a deterministic structured JSON dataset (`data/acupoint-atlas.json`)
 * combining channels, 361 meridian points + 2 extra points, 152 3D coordinates,
 * locating methods (including Renji tips), proportional cun standards, and
 * 149 symptom associations.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  channels,
  acupoints,
  modeledAcupoints,
  cunReference,
  channelLocatingNotes,
  associations,
  classicCombos,
  symptomKeywords,
} from '../src/data/index.js';
import { resolveGuideSpec } from '../src/scene/locating-guide.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_PATH = path.join(ROOT_DIR, 'data', 'acupoint-atlas.json');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));

const modeledMap = Object.fromEntries(modeledAcupoints.map((p) => [p.code, p]));

const payload = {
  schema: 'https://aicuc.github.io/3d-acupoint-atlas/schema/v1',
  name: pkg.name,
  version: pkg.version,
  disclaimer:
    'Educational visualization reference only. Coordinates, lines, and locating notes do not constitute medical advice or clinical acupuncture guidance.',
  counts: {
    channels: channels.length,
    catalogTotal: acupoints.length,
    modeled3D: modeledAcupoints.length,
    locatingMethods: modeledAcupoints.filter((p) => Boolean(p.locating)).length,
    associations: Object.keys(associations).length,
    classicCombos: classicCombos.length,
  },
  cunReference,
  classicCombos,
  channels: channels.map((c) => ({
    code: c.code,
    name: c.name,
    color: c.color,
    route: c.route,
    locatingRule: channelLocatingNotes[c.name] || '',
    pointCount: c.names.length,
    pointNames: c.names,
  })),
  acupoints: acupoints.map((p) => {
    const guide = p.modeled ? resolveGuideSpec(p, modeledMap) : null;
    return {
      code: p.code,
      name: p.name,
      pinyin: p.pinyin,
      channel: p.channel,
      meridian: p.meridian,
      order: p.order,
      region: p.region,
      bilateral: p.bilateral,
      modeled: p.modeled,
      important: p.important,
      specialTag: p.specialTag,
      pos: p.pos || null,
      location: p.location,
      symptoms: symptomKeywords[p.code] || null,
      locating: p.locating
        ? {
            posture: p.locating.posture,
            locate: p.locating.locate,
            renji: p.locating.renji,
            caution: p.locating.caution || null,
            guideFormula: guide?.formula || null,
          }
        : null,
      association: p.association
        ? {
            kind: p.association.kind,
            source: p.association.source,
            note: p.association.note,
            targets: p.association.targets,
          }
        : null,
    };
  }),
};

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');

console.log(
  `Generated ${path.relative(ROOT_DIR, OUT_PATH)} (${payload.counts.catalogTotal} acupoints, ${payload.counts.modeled3D} modeled in 3D).`
);
