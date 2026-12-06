/**
 * Core data SDK for GuanXue 3D Acupoint & Meridian Atlas.
 * Zero Three.js or DOM runtime dependency — safe for Node.js, bundlers, and browsers.
 */
import { channels, catalog } from './catalog.js';
import { initialPoints, extraPoints } from './points.js';
import { locatingMethods, cunReference, channelLocatingNotes } from './locating.js';
import { associations } from '../scene/effects.js';

export { channels, catalog, initialPoints, extraPoints, locatingMethods, cunReference, channelLocatingNotes, associations };

export const channelColors = Object.freeze({
  ...Object.fromEntries(channels.map((c) => [c.name, c.color])),
  '经外奇穴': '#e6a8b2',
});

export const channelMeta = Object.freeze({
  '手太阴肺经':   { short: '肺经', element: '金 · 阴经', shichen: '寅时 03:00–05:00', branchIdx: 2 },
  '手阳明大肠经': { short: '大肠', element: '金 · 阳经', shichen: '卯时 05:00–07:00', branchIdx: 3 },
  '足阳明胃经':   { short: '胃经', element: '土 · 阳经', shichen: '辰时 07:00–09:00', branchIdx: 4 },
  '足太阴脾经':   { short: '脾经', element: '土 · 阴经', shichen: '巳时 09:00–11:00', branchIdx: 5 },
  '手少阴心经':   { short: '心经', element: '火 · 阴经', shichen: '午时 11:00–13:00', branchIdx: 6 },
  '手太阳小肠经': { short: '小肠', element: '火 · 阳经', shichen: '未时 13:00–15:00', branchIdx: 7 },
  '足太阳膀胱经': { short: '膀胱', element: '水 · 阳经', shichen: '申时 15:00–17:00', branchIdx: 8 },
  '足少阴肾经':   { short: '肾经', element: '水 · 阴经', shichen: '酉时 17:00–19:00', branchIdx: 9 },
  '手厥阴心包经': { short: '心包', element: '相火 · 阴经', shichen: '戌时 19:00–21:00', branchIdx: 10 },
  '手少阳三焦经': { short: '三焦', element: '相火 · 阳经', shichen: '亥时 21:00–23:00', branchIdx: 11 },
  '足少阳胆经':   { short: '胆经', element: '木 · 阳经', shichen: '子时 23:00–01:00', branchIdx: 0 },
  '足厥阴肝经':   { short: '肝经', element: '木 · 阴经', shichen: '丑时 01:00–03:00', branchIdx: 1 },
  '督脉':         { short: '督脉', element: '阳脉之海', shichen: '奇经 · 贯脊属脑', branchIdx: -1 },
  '任脉':         { short: '任脉', element: '阴脉之海', shichen: '奇经 · 总任诸阴', branchIdx: -1 },
  '经外奇穴':     { short: '奇穴', element: '经外选录', shichen: '奇穴 · 经验效穴', branchIdx: -1 },
});

export const specialPoints = Object.freeze({
  LU1: '肺募穴', LU5: '合穴', LU6: '郄穴', LU7: '络穴 · 八脉交会(通任)', LU9: '原穴 · 脉会', LU11: '井穴',
  LI1: '井穴', LI4: '原穴 · 四总穴(面口)', LI5: '经穴', LI6: '络穴', LI11: '合穴',
  ST25: '大肠募穴', ST34: '郄穴', ST36: '合穴 · 四总穴(肚腹)', ST40: '络穴', ST41: '经穴', ST44: '荥穴',
  SP3: '原穴 · 输穴', SP4: '络穴 · 八脉交会(通冲)', SP6: '足三阴交会', SP8: '郄穴', SP9: '合穴',
  HT3: '合穴', HT5: '络穴', HT7: '原穴 · 输穴', HT9: '井穴',
  SI1: '井穴', SI3: '输穴 · 八脉交会(通督)', SI4: '原穴', SI6: '郄穴', SI8: '合穴',
  BL11: '八会穴之骨会', BL13: '肺背俞穴', BL15: '心背俞穴', BL17: '八会穴之血会',
  BL18: '肝背俞穴', BL20: '脾背俞穴', BL21: '胃背俞穴', BL23: '肾背俞穴', BL25: '大肠背俞穴',
  BL28: '膀胱背俞穴', BL40: '合穴 · 四总穴(腰背)', BL60: '经穴', BL62: '八脉交会(通阳跷)', BL67: '井穴',
  KI1: '井穴', KI3: '原穴 · 输穴', KI6: '八脉交会(通阴跷)', KI7: '经穴', KI10: '合穴',
  PC3: '合穴', PC4: '郄穴', PC6: '络穴 · 八脉交会(通阴维)', PC7: '原穴 · 输穴', PC8: '荥穴', PC9: '井穴',
  TE4: '原穴', TE5: '络穴 · 八脉交会(通阳维)', TE6: '经穴', TE10: '合穴',
  GB20: '手足少阳阳维交会', GB24: '胆募穴', GB34: '合穴 · 八会穴之筋会', GB37: '络穴', GB39: '八会穴之髓会', GB40: '原穴', GB41: '输穴 · 八脉交会(通带)',
  LR2: '荥穴', LR3: '原穴 · 输穴', LR5: '络穴', LR8: '合穴', LR13: '脾募穴 · 脏会', LR14: '肝募穴',
  GV4: '命门要穴', GV14: '手足三阳督脉之会', GV20: '诸阳之会', GV26: '急救要穴',
  CV3: '膀胱募穴', CV4: '小肠募穴 · 元气要穴', CV6: '肓之原穴', CV12: '胃募穴 · 腑会', CV17: '心包募穴 · 气会',
  'EX-HN3': '经外奇穴', 'EX-HN5': '经外奇穴',
});

export const keyCodes = new Set([
  'GV20', 'EX-HN3', 'EX-HN5', 'GB20', 'LI20', 'CV17', 'CV12', 'CV6', 'CV4',
  'GV14', 'BL23', 'LI4', 'LI11', 'LU7', 'PC6', 'PC8', 'HT7', 'ST36', 'SP6',
  'SP9', 'GB34', 'KI3', 'KI1', 'LR3', 'BL40',
]);

export function normalizeSearchText(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f\s-]/g, '')
    .replace(/^sj/, 'te')
    .replace(/^du/, 'gv')
    .replace(/^ren/, 'cv');
}

export function getCurrentShichenMeridian(date = new Date()) {
  const h = date.getHours();
  const order = [
    ['足少阳胆经', '子时'],
    ['足厥阴肝经', '丑时'],
    ['手太阴肺经', '寅时'],
    ['手阳明大肠经', '卯时'],
    ['足阳明胃经', '辰时'],
    ['足太阴脾经', '巳时'],
    ['手少阴心经', '午时'],
    ['手太阳小肠经', '未时'],
    ['足太阳膀胱经', '申时'],
    ['足少阴肾经', '酉时'],
    ['手厥阴心包经', '戌时'],
    ['手少阳三焦经', '亥时'],
  ];
  const idx = Math.floor(((h + 1) % 24) / 2);
  return { meridian: order[idx][0], shichen: order[idx][1], branchIdx: idx };
}

export function buildAcupointDataset() {
  const modeledList = [...initialPoints];
  for (const row of extraPoints) {
    const [code, name, pinyin, region, x, y, z, location, view] = row;
    const channel = channels.find((c) => code.startsWith(c.code));
    modeledList.push({
      code,
      name,
      pinyin,
      region,
      pos: [x, y, z],
      location,
      view,
      meridian: channel?.name || '经外奇穴',
      bilateral: !['GV', 'CV'].includes(channel?.code),
    });
  }

  const li4 = modeledList.find((p) => p.code === 'LI4');
  if (li4) li4.region = '手部';
  const lr3 = modeledList.find((p) => p.code === 'LR3');
  if (lr3) lr3.region = '足部';

  const combined = [
    ...modeledList,
    ...catalog
      .filter((p) => !modeledList.some((m) => m.code === p.code))
      .map((p) => ({
        ...p,
        region: '未建模',
        pinyin: p.code,
        location: '已收录穴名、国际标准编码与所属经脉；此穴位暂未配置简化三维坐标。',
        bilateral: !['GV', 'CV'].includes(p.channel),
      })),
  ];

  const allPoints = combined.map((p, id) => {
    const ch = channels.find((c) => c.name === p.meridian);
    return {
      ...p,
      id,
      channel: p.channel || ch?.code || 'EX',
      modeled: Boolean(p.pos),
      important: keyCodes.has(p.code),
      order: parseInt(p.code.match(/\d+$/)?.[0] || '0', 10),
      specialTag: specialPoints[p.code] || null,
      locating: locatingMethods[p.code] || null,
      association: associations[p.code] || null,
    };
  });

  const modeledAcupoints = allPoints.filter((p) => p.modeled);
  const byCode = Object.fromEntries(allPoints.map((p) => [p.code, p]));
  const modeledByCode = Object.fromEntries(modeledAcupoints.map((p) => [p.code, p]));

  return { acupoints: allPoints, modeledAcupoints, byCode, modeledByCode };
}

const dataset = buildAcupointDataset();
export const acupoints = dataset.acupoints;
export const modeledAcupoints = dataset.modeledAcupoints;
export const acupointsByCode = dataset.byCode;
export const modeledByCode = dataset.modeledByCode;

/**
 * Finds an acupoint by international code (e.g. 'LI4', 'ST36'), Chinese name ('合谷'),
 * pinyin ('hegu'), or common alias ('人中', '绝骨').
 */
export function getAcupoint(codeOrQuery) {
  if (!codeOrQuery) return null;
  const upper = String(codeOrQuery).trim().toUpperCase();
  if (acupointsByCode[upper]) return acupointsByCode[upper];
  const norm = normalizeSearchText(codeOrQuery);
  return (
    acupoints.find(
      (p) =>
        normalizeSearchText(p.name) === norm ||
        normalizeSearchText(p.pinyin) === norm ||
        (norm === '人中' && p.code === 'GV26') ||
        (norm === '绝骨' && p.code === 'GB39')
    ) || null
  );
}

/**
 * Searches acupoints by keyword, meridian, region, or modeled-only filter.
 */
export function searchAcupoints(query = '', { meridian = '全部', region = '全部', modeledOnly = true } = {}) {
  const normQ = normalizeSearchText(query);
  return acupoints.filter((p) => {
    if (modeledOnly && !p.modeled) return false;
    if (modeledOnly && region !== '全部' && p.region !== region) return false;
    if (meridian !== '全部' && p.meridian !== meridian && p.channel !== meridian) return false;
    if (!normQ) return true;
    const aliases = (p.code === 'GV26' ? '人中' : '') + (p.code === 'GB39' ? '绝骨' : '');
    const haystack = p.name + p.code + p.pinyin + p.meridian + aliases + (p.locating ? p.locating.posture : '');
    return normalizeSearchText(haystack).includes(normQ);
  });
}

/**
 * Returns locating guidance for any acupoint code, including Renji tips when modeled
 * or channel-level fallback guidance when catalog-only.
 */
export function getLocatingMethod(code) {
  const pt = acupointsByCode[String(code || '').toUpperCase()];
  if (!pt) return null;
  if (pt.locating) return { ...pt.locating, modeled: true, code: pt.code, name: pt.name };
  return {
    posture: null,
    locate: '该穴位当前收录于目录索引中（尚未配置三维锚点），可参照本经体表循行及相邻 3D 穴位进行比例推寻。',
    renji: channelLocatingNotes[pt.meridian] || '请结合患者本人同身寸及本经体表骨度标志寻取。',
    caution: null,
    modeled: false,
    code: pt.code,
    name: pt.name,
  };
}
