/**
 * Core data SDK for GuanXue 3D Acupoint & Meridian Atlas.
 * Zero Three.js or DOM runtime dependency — safe for Node.js, bundlers, and browsers.
 */
import { channels, catalog } from './catalog.js';
import { initialPoints, extraPoints } from './points.js';
import { locatingMethods, cunReference, channelLocatingNotes } from './locating.js';
import {
  meridianNamesJa,
  regionNamesJa,
  uiTermsJa,
  acupointNamesJa,
  cunReferenceJa,
  channelLocatingNotesJa,
  localizeAcupointJa,
} from './i18n.ja.js';
import { associations } from '../scene/effects.js';

export {
  channels,
  catalog,
  initialPoints,
  extraPoints,
  locatingMethods,
  cunReference,
  channelLocatingNotes,
  associations,
  meridianNamesJa,
  regionNamesJa,
  uiTermsJa,
  acupointNamesJa,
  cunReferenceJa,
  channelLocatingNotesJa,
  localizeAcupointJa,
};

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

// Educational traditional indication tags for reverse-lookup search (not clinical advice).
export const symptomKeywords = Object.freeze({
  LI4: '牙痛 齿痛 头痛 面口 面瘫 咽痛 感冒 鼻塞 止痛 四关 四总穴',
  LI20: '鼻塞 流涕 鼻炎 鼻鼽 嗅觉 面痒',
  LI11: '发热 咽痛 肘臂痛 高热 湿疹 曲池',
  LI15: '肩痛 肩周 举臂受限 上肢不遂',
  LU7: '头项 咳嗽 咽痛 落枕 颈痛 感冒 四总穴',
  LU5: '咳嗽 气喘 咯血 咽喉肿痛 肘痛',
  LU9: '咳嗽 气喘 无脉 腕痛 脉会',
  LU10: '咽干 咽喉肿痛 失音 发热 掌中热',
  LU11: '咽喉肿痛 急救 高热 昏迷 扁桃体',
  ST36: '胃痛 胃胀 腹痛 消化不良 腹泻 便秘 虚劳 膝痛 肚腹 四总穴 保健',
  ST25: '腹胀 腹泻 便秘 肠鸣 绕脐痛 痛经',
  ST40: '痰多 咳嗽 哮喘 头晕 眩晕 化痰 祛痰',
  ST44: '牙痛 胃火 咽痛 鼻衄 足背肿痛',
  ST6: '牙痛 颊肿 口眼歪斜 咬肌痉挛',
  ST7: '耳鸣 耳聋 聤耳 牙关紧闭 面痛',
  ST2: '目赤 目翳 眼睑瞤动 近视 面痛',
  SP6: '失眠 痛经 月经不调 带下 妇科 腹胀 水肿 下肢酸痛',
  SP4: '胃痛 呕吐 腹痛 心胸 泄泻 冲脉',
  SP8: '痛经 急症 崩漏 腹胀',
  SP9: '水肿 腹胀 小便不利 膝痛 祛湿',
  SP10: '月经不调 痛经 湿疹 荨麻疹 风疹 膝痛 活血',
  HT7: '失眠 健忘 心悸 多梦 心烦 焦虑 怔忡 安神',
  PC6: '恶心 呕吐 晕车 心悸 胸闷 胃痛 失眠 心痛',
  PC8: '心烦 口舌生疮 中暑 掌中热 呕吐',
  SI3: '落枕 颈椎 项强 腰扭伤 腰痛 头痛 耳鸣 督脉',
  SI19: '耳鸣 耳聋 聤耳 齿痛',
  BL40: '腰痛 腰背 坐骨神经 下肢痿痹 膝痛 腹痛吐泻 四总穴',
  BL23: '腰痛 腰酸 耳鸣 遗尿 水肿 虚劳 补肾',
  BL57: '小腿抽筋 腰痛 痔疮 便秘 腓肠肌',
  BL60: '头痛 项强 腰骶痛 足跟痛 难产',
  BL62: '失眠 嗜睡 眩晕 头痛 腰腿酸痛 踝痛',
  BL2: '头痛 目视不明 迎风流泪 眼疲劳 眉棱骨痛',
  BL13: '咳嗽 气喘 感冒 盗汗 鼻塞',
  BL15: '心悸 失眠 健忘 胸闷 梦遗',
  BL17: '呕逆 呃逆 贫血 荨麻疹 血虚 咳血',
  BL18: '胁痛 目赤 目眩 头晕 易怒',
  BL20: '腹胀 便溏 消化不良 水肿 乏力',
  BL21: '胃脘痛 腹胀 呕吐 消化不良 肠鸣',
  BL25: '腰痛 腹胀 腹泻 便秘 坐骨痛',
  KI1: '失眠 头顶痛 眩晕 昏迷 急救 足心热 咽痛 引火归元',
  KI3: '咽干 咽痛 耳鸣 腰痛 失眠 足跟痛 牙痛 补肾',
  KI6: '咽干 咽痛 失眠 梅核气 月经不调 小便频数',
  TE5: '感冒 发热 偏头痛 耳鸣 落枕 胁肋痛 上肢痛',
  TE6: '便秘 胁肋痛 耳鸣 暴喑 习惯性便秘',
  TE17: '耳鸣 耳聋 口眼歪斜 牙痛 颊肿 呃逆',
  GB20: '头痛 眩晕 感冒 颈椎 落枕 鼻塞 目赤 耳鸣 高血压 失眠',
  GB21: '肩背痛 颈肩僵硬 落枕 头痛 乳痈',
  GB30: '坐骨神经 腰腿痛 下肢痿痹 臀痛 半身不遂',
  GB31: '下肢痿痹 遍身瘙痒 风疹 腿外侧麻木',
  GB34: '胁痛 口苦 抽筋 筋病 膝关节痛 下肢麻木 胆囊',
  GB37: '目痛 夜盲 近视 视物不清 眼疲劳',
  GB39: '颈项强痛 偏头痛 髓会 下肢痿痹 落枕',
  LR3: '头痛 眩晕 失眠 目赤 胁痛 郁闷 痛经 疏肝 四关',
  LR2: '目赤肿痛 失眠 胁痛 易怒 头痛 月经过多',
  CV12: '胃痛 胃胀 反酸 呕吐 腹胀 消化不良 食欲不振 化痰',
  CV17: '胸闷 气短 咳嗽 气喘 心悸 产后缺乳 宽胸理气',
  CV6: '乏力 气短 腹胀 痛经 虚寒 元气',
  CV4: '腰膝酸软 痛经 遗尿 小便频数 腹泻 培元补气',
  CV8: '腹痛 久泻 脱肛 虚寒 温阳 隔盐灸',
  CV22: '咳嗽 哮喘 咽喉肿痛 暴喑 梅核气 呃逆',
  GV20: '头痛 眩晕 失眠 健忘 脱肛 低血压 升阳 提神',
  GV14: '发热 感冒 咳嗽 气喘 颈项强痛 疟疾 退热',
  GV4: '腰痛 腰膝冷痛 遗尿 腹泻 虚寒 温肾阳',
  GV26: '昏迷 晕厥 中暑 急救 闪腰 急性腰扭伤 醒脑',
  'EX-HN3': '失眠 头痛 眩晕 鼻塞 鼻渊 安神 焦虑',
  'EX-HN5': '偏头痛 头痛 目赤 眼疲劳 牙痛 三叉神经',
});

export const classicCombos = Object.freeze([
  {
    id: 'siguan',
    name: '四关穴',
    subtitle: '疏肝理气 · 开达气机',
    codes: ['LI4', 'LR3'],
    note: '合谷属阳主气，太冲属阴主血，一升一降，为传统针灸调畅全身气机最著名之对穴。',
  },
  {
    id: 'sizong',
    name: '四总穴',
    subtitle: '肚腹三里 · 腰背委中 · 头项列缺 · 面口合谷',
    codes: ['ST36', 'BL40', 'LU7', 'LI4'],
    note: '明代《四总穴歌》传世纲领，四穴统摄全身四大部位常见传统不适区域。',
  },
  {
    id: 'piwei',
    name: '调理中焦组',
    subtitle: '中脘 + 内关 + 足三里 + 公孙',
    codes: ['CV12', 'PC6', 'ST36', 'SP4'],
    note: '结合胃之募穴中脘、胃下合穴足三里及“公孙内关胃心胸”八脉交会对穴。',
  },
  {
    id: 'anshen',
    name: '宁心安神组',
    subtitle: '神门 + 内关 + 三阴交 + 印堂',
    codes: ['HT7', 'PC6', 'SP6', 'EX-HN3'],
    note: '传统养心安神、交通心肾与舒缓眉心紧绷的经典研习配伍。',
  },
  {
    id: 'jingjian',
    name: '颈肩舒通组',
    subtitle: '风池 + 肩井 + 后溪 + 列缺',
    codes: ['GB20', 'GB21', 'SI3', 'LU7'],
    note: '头项寻列缺，后溪通督脉，配合枕下风池与肩上肩井展示头颈肩背循行联动。',
  },
  {
    id: 'yaobei',
    name: '强腰固本组',
    subtitle: '命门 + 肾俞 + 委中 + 昆仑',
    codes: ['GV4', 'BL23', 'BL40', 'BL60'],
    note: '腰背委中求，配合腰部督脉命门、肾俞及远端足太阳经昆仑穴前后呼应。',
  },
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

export const SHICHEN_CYCLE = Object.freeze([
  { branchIdx: 0, branch: '子', shichen: '子时', hours: '23:00–01:00', organ: '胆', short: '胆经', meridian: '足少阳胆经', element: '木 · 阳经' },
  { branchIdx: 1, branch: '丑', shichen: '丑时', hours: '01:00–03:00', organ: '肝', short: '肝经', meridian: '足厥阴肝经', element: '木 · 阴经' },
  { branchIdx: 2, branch: '寅', shichen: '寅时', hours: '03:00–05:00', organ: '肺', short: '肺经', meridian: '手太阴肺经', element: '金 · 阴经' },
  { branchIdx: 3, branch: '卯', shichen: '卯时', hours: '05:00–07:00', organ: '大肠', short: '大肠', meridian: '手阳明大肠经', element: '金 · 阳经' },
  { branchIdx: 4, branch: '辰', shichen: '辰时', hours: '07:00–09:00', organ: '胃', short: '胃经', meridian: '足阳明胃经', element: '土 · 阳经' },
  { branchIdx: 5, branch: '巳', shichen: '巳时', hours: '09:00–11:00', organ: '脾', short: '脾经', meridian: '足太阴脾经', element: '土 · 阴经' },
  { branchIdx: 6, branch: '午', shichen: '午时', hours: '11:00–13:00', organ: '心', short: '心经', meridian: '手少阴心经', element: '火 · 阴经' },
  { branchIdx: 7, branch: '未', shichen: '未时', hours: '13:00–15:00', organ: '小肠', short: '小肠', meridian: '手太阳小肠经', element: '火 · 阳经' },
  { branchIdx: 8, branch: '申', shichen: '申时', hours: '15:00–17:00', organ: '膀胱', short: '膀胱', meridian: '足太阳膀胱经', element: '水 · 阳经' },
  { branchIdx: 9, branch: '酉', shichen: '酉时', hours: '17:00–19:00', organ: '肾', short: '肾经', meridian: '足少阴肾经', element: '水 · 阴经' },
  { branchIdx: 10, branch: '戌', shichen: '戌时', hours: '19:00–21:00', organ: '心包', short: '心包', meridian: '手厥阴心包经', element: '相火 · 阴经' },
  { branchIdx: 11, branch: '亥', shichen: '亥时', hours: '21:00–23:00', organ: '三焦', short: '三焦', meridian: '手少阳三焦经', element: '相火 · 阳经' },
]);

export function getShichenByIndex(branchIdx = 0) {
  const idx = ((Math.round(Number(branchIdx) || 0) % 12) + 12) % 12;
  return { ...SHICHEN_CYCLE[idx] };
}

export function getCurrentShichenMeridian(date = new Date()) {
  const h = date.getHours();
  const idx = Math.floor(((h + 1) % 24) / 2);
  return getShichenByIndex(idx);
}

/**
 * Pure 4s-inhale / 4s-press / 4s-exhale guided acupressure rhythm calculator.
 */
export function computeAcupressureBreathState(elapsedSec = 0, totalSec = 60) {
  const safeTotal = Math.max(12, Number(totalSec) || 60);
  const clamped = Math.max(0, Math.min(safeTotal, Number(elapsedSec) || 0));
  const completed = (Number(elapsedSec) || 0) >= safeTotal;
  const cycleT = completed ? 0 : clamped % 12;
  let phase = 'inhale';
  let label = '吸气 · 轻触蓄力';
  let phaseProgress = 0;
  let phaseRemain = 4;

  if (completed) {
    phase = 'done';
    label = '圆满 · 气血和畅';
    phaseProgress = 1;
    phaseRemain = 0;
  } else if (cycleT < 4) {
    phase = 'inhale';
    label = '吸气 · 轻触聚气';
    phaseProgress = cycleT / 4;
    phaseRemain = Math.max(1, Math.ceil(4 - cycleT));
  } else if (cycleT < 8) {
    phase = 'press';
    label = '按压 · 得气深揉';
    phaseProgress = (cycleT - 4) / 4;
    phaseRemain = Math.max(1, Math.ceil(8 - cycleT));
  } else {
    phase = 'exhale';
    label = '呼气 · 缓释温散';
    phaseProgress = (cycleT - 8) / 4;
    phaseRemain = Math.max(1, Math.ceil(12 - cycleT));
  }

  const totalCycles = Math.round(safeTotal / 12);
  const cycleIndex = completed ? totalCycles : Math.min(totalCycles, Math.floor(clamped / 12) + 1);
  return {
    phase,
    label,
    phaseProgress,
    phaseRemain,
    cycleIndex,
    totalCycles,
    totalRemain: Math.max(0, Math.ceil(safeTotal - clamped)),
    overallProgress: clamped / safeTotal,
    completed,
  };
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
 * Checks whether an acupoint matches a normalized search query across name, code,
 * pinyin, meridian, posture, and traditional symptom/indication tags.
 * Returns 0 (no match), 2 (primary identity match), or 1 (symptom/posture match).
 */
export function matchAcupointRank(p, normQ) {
  if (!normQ) return 2;
  const aliases = (p.code === 'GV26' ? '人中' : '') + (p.code === 'GB39' ? '绝骨' : '');
  const primary = normalizeSearchText(p.name + p.code + p.pinyin + p.meridian + aliases);
  if (primary.includes(normQ)) return 2;

  const targetText = p.association ? p.association.targets.map((t) => t[0]).join('') + p.association.note : '';
  const extended = normalizeSearchText(
    (p.locating ? p.locating.posture : '') + (symptomKeywords[p.code] || '') + targetText + (p.specialTag || '')
  );
  return extended.includes(normQ) ? 1 : 0;
}

/**
 * Searches acupoints by keyword (including symptoms like '牙痛', '失眠', '胃痛'),
 * meridian, region, modeled-only, or favorites set.
 */
export function searchAcupoints(
  query = '',
  { meridian = '全部', region = '全部', modeledOnly = true, favoritesSet = null } = {}
) {
  const normQ = normalizeSearchText(query);
  const scored = [];
  for (const p of acupoints) {
    if (favoritesSet && !favoritesSet.has(p.code)) continue;
    if (!favoritesSet && modeledOnly && !p.modeled) continue;
    if (!favoritesSet && modeledOnly && region !== '全部' && p.region !== region) continue;
    if (meridian !== '全部' && p.meridian !== meridian && p.channel !== meridian) continue;
    const rank = matchAcupointRank(p, normQ);
    if (rank > 0) scored.push({ p, rank });
  }
  if (normQ) {
    scored.sort((a, b) => b.rank - a.rank || Number(b.p.important) - Number(a.p.important));
  }
  return scored.map((s) => s.p);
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
