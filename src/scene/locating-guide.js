import * as T from '../vendor/three.module.js';
import { nearestSurface } from './human-model.js';
import { locatingMethods } from '../data/locating.js';

/**
 * Shared surface-projected anatomical landmarks used as reference origins
 * for 3D bone-proportion ("骨度分寸") and Renji locating rulers.
 * Coordinates with `bilateral: true` have their X component mirrored by `side`.
 */
export const ANATOMICAL_LANDMARKS = {
  qigu: { label: '歧骨(胸剑结合)', pos: [0, 6.036, 0.44], bilateral: false },
  pubis: { label: '耻骨联合上缘', pos: [0, 4.46, 0.47], bilateral: false },
  earTipL: { label: '左耳尖', pos: [-0.376, 7.46, -0.02], bilateral: false },
  earTipR: { label: '右耳尖', pos: [0.376, 7.46, -0.02], bilateral: false },
  acromion: { label: '肩峰外端', pos: [0.955, 6.41, -0.03], bilateral: true },
  fibulaHead: { label: '腓骨小头', pos: [0.60, 2.89, -0.02], bilateral: true },
  nipple: { label: '乳头中点', pos: [0.255, 6.14, 0.48], bilateral: true },
  nippleL: { label: '左乳头', pos: [-0.255, 6.14, 0.48], bilateral: false },
  nippleR: { label: '右乳头', pos: [0.255, 6.14, 0.48], bilateral: false },
  medialMalleolus: { label: '内踝尖', pos: [0.335, 0.754, 0.06], bilateral: true },
  lateralMalleolus: { label: '外踝尖', pos: [0.621, 0.707, 0.094], bilateral: true },
  thumbWeb: { label: '虎口指蹼缘', pos: [1.649, 4.198, 0.142], bilateral: true },
  elbowTip: { label: '肘尖(鹰嘴)', pos: [1.318, 5.508, -0.105], bilateral: true },
  scapulaEdge3cun: { label: '肩胛内缘(3寸)', pos: [0.462, 6.291, -0.232], bilateral: true },
  scapulaInf7: { label: '肩胛下角(3寸)', pos: [0.443, 5.926, -0.14], bilateral: true },
  iliacCrest: { label: '髂嵴旁参照', pos: [0.406, 4.911, -0.197], bilateral: true },
  kneeMedialCorner: { label: '髌底内上缘', pos: [0.30, 3.16, 0.25], bilateral: true },
  iliacCrestMid: { label: '髂嵴连线(L4)', pos: [0, 4.91, -0.22], bilateral: false },
  achillesAnkle: { label: '跟腱后缘', pos: [0.46, 0.74, -0.22], bilateral: true },
  midForearm: { label: '腕肘折半(6寸)', pos: [1.43, 5.03, 0.16], bilateral: true },
  thighLateralTop: { label: '直立垂臂(上段)', pos: [0.76, 4.45, 0.01], bilateral: true },
  noseBottom: { label: '鼻柱底端', pos: [0, 7.27, 0.46], bilateral: false },
  upperLip: { label: '上唇上缘', pos: [0, 7.18, 0.47], bilateral: false },
  eyebrowOut: { label: '眉梢', pos: [0.238, 7.53, 0.26], bilateral: true },
  pupilMid: { label: '瞳孔垂线', pos: [0.138, 7.46, 0.40], bilateral: true },
  mouthCorner: { label: '口角旁', pos: [0.098, 7.15, 0.43], bilateral: true }
};

/**
 * Bespoke 3D proportional ruler specifications for key landmark acupoints.
 * mode:
 *   - 'measure': Origin landmark -> target acupoint (with cun ticks)
 *   - 'span':    Span between two anchors passing through / bisecting target
 *   - 'cross':   Two crossing reference arcs meeting at target
 */
export const GUIDE_SPECS = {
  // === 督脉 & 头颈 ===
  GV20: {
    mode: 'cross',
    formula: '两耳尖直上连线 × 前正中线上行 ──▶ 百会',
    shortTip: '两耳向前折找耳尖，头顶连线与鼻梁正中线交会凹陷处。',
    anchors: [
      { landmark: 'earTipL', label: '左耳尖' },
      { landmark: 'earTipR', label: '右耳尖' },
      { code: 'GV24', label: '前发际中线' }
    ],
    ticks: 2
  },
  GV14: {
    mode: 'measure',
    formula: '低头颈根高骨 · 转头不动第7颈椎棘突下 ──▶ 大椎',
    shortTip: '低头摸颈后高骨并左右转头，不动的那节椎骨下凹陷即大椎。',
    anchors: [{ code: 'GV16', label: '项上正中参照' }],
    ticks: 2
  },
  GV9: {
    mode: 'span',
    formula: '左肩胛下角 ←──[第7胸椎水平连线]──→ 右肩胛下角',
    shortTip: '两臂垂放体侧，两侧肩胛骨下角水平连线正交脊柱处。',
    anchors: [
      { pos: [-0.443, 5.926, -0.14], label: '左肩胛下角' },
      { pos: [0.443, 5.926, -0.14], label: '右肩胛下角' }
    ],
    ticks: 2
  },
  GV4: {
    mode: 'span',
    formula: '髂嵴最高点(L4) ↑ 上数两椎 ──▶ 命门(平前脐神阙)',
    shortTip: '前肚脐神阙水平透后背，或由两髂嵴连线(第4腰椎)向上数 2 节。',
    anchors: [
      { code: 'GV3', label: '第4腰椎(腰阳关)' },
      { pos: [0.406, 5.20, -0.18], bilateral: true, label: '前脐水平透对' }
    ],
    ticks: 2
  },
  GV3: {
    mode: 'span',
    formula: '左髂嵴最高点 ←──[第4腰椎棘突下]──→ 右髂嵴最高点',
    shortTip: '双手叉腰按左右骨盆最高点，水平连线正交后正中线处。',
    anchors: [
      { pos: [-0.406, 4.911, -0.197], label: '左髂嵴最高点' },
      { pos: [0.406, 4.911, -0.197], label: '右髂嵴最高点' }
    ],
    ticks: 2
  },
  GV26: {
    mode: 'span',
    formula: '鼻柱底 ←──[人中沟上 1/3 交界]──→ 上唇缘',
    shortTip: '人中沟分为上中下三段，取最上方 1/3 与中 2/3 交界处。',
    anchors: [
      { landmark: 'noseBottom', label: '鼻柱底(上缘)' },
      { landmark: 'upperLip', label: '上唇缘' }
    ],
    ticks: 3
  },
  GV24: {
    mode: 'measure',
    formula: '两眉间印堂 ──[上量约 3.5寸 · 入前发际 0.5寸]──▶ 神庭',
    shortTip: '沿鼻梁前正中线直上至前发际正中上 0.5 寸。',
    anchors: [{ code: 'EX-HN3', label: '印堂(眉心)' }],
    ticks: 3
  },
  GV23: {
    mode: 'measure',
    formula: '神庭(前发际 0.5寸) ──[直上至发际上 1寸]──▶ 上星',
    shortTip: '从前发际正中神庭继续直上约半寸(发际直上 1 寸)处。',
    anchors: [{ code: 'GV24', label: '神庭' }],
    ticks: 2
  },

  // === 任脉 & 胸腹 ===
  CV17: {
    mode: 'span',
    formula: '左乳头 ←──[两乳头连线折半 · 平第4肋间]──→ 右乳头',
    shortTip: '前胸两乳头之间(8寸)正中点，平第 4 肋间隙。',
    anchors: [
      { landmark: 'nippleL', label: '左乳头(4寸)' },
      { landmark: 'nippleR', label: '右乳头(4寸)' }
    ],
    ticks: 2
  },
  CV14: {
    mode: 'span',
    formula: '歧骨(胸剑结合) ←──[歧骨下 2寸 · 中脘上 2寸]──→ 中脘',
    shortTip: '胸剑结合部与中脘连线的正中点(脐上 6 寸)。',
    anchors: [
      { landmark: 'qigu', label: '歧骨(胸剑结合)' },
      { code: 'CV12', label: '中脘(脐上4寸)' }
    ],
    ticks: 2
  },
  CV13: {
    mode: 'measure',
    formula: '中脘(脐上4寸) ──[直上 1 拇指宽(1寸)]──▶ 上脘',
    shortTip: '先用折半法取中脘，再往上量一拇指宽(脐上 5 寸)。',
    anchors: [{ code: 'CV12', label: '中脘(4寸中点)' }],
    ticks: 2
  },
  CV12: {
    mode: 'span',
    formula: '歧骨(胸剑结合) ←──[8寸对半折取 = 4寸]──→ 神阙(肚脐)',
    shortTip: '《人纪》折半法：歧骨至肚脐恒折为 8 寸，取正对半中点即中脘。',
    anchors: [
      { landmark: 'qigu', label: '歧骨(8寸起点)' },
      { code: 'CV8', label: '神阙(0寸)' }
    ],
    ticks: 2
  },
  CV10: {
    mode: 'span',
    formula: '中脘(脐上4寸) ←──[折半 = 脐上2寸]──→ 神阙(肚脐)',
    shortTip: '肚脐正中与中脘穴连线的正对半中点(三横指)。',
    anchors: [
      { code: 'CV12', label: '中脘(4寸)' },
      { code: 'CV8', label: '神阙(0寸)' }
    ],
    ticks: 2
  },
  CV9: {
    mode: 'measure',
    formula: '神阙(脐中) ──[直上 1 拇指宽(1寸)]──▶ 水分',
    shortTip: '由肚脐中央正上量一拇指宽(脐上 1 寸)正中线上。',
    anchors: [{ code: 'CV8', label: '神阙(脐中)' }],
    ticks: 2
  },
  CV6: {
    mode: 'span',
    formula: '神阙(脐中) ←──[折半 = 脐下1.5寸]──→ 关元(脐下3寸)',
    shortTip: '先定肚脐与关元(下3寸)，取两点正中点即气海(约两横指)。',
    anchors: [
      { code: 'CV8', label: '神阙(脐中)' },
      { code: 'CV4', label: '关元(脐下3寸)' }
    ],
    ticks: 2
  },
  CV4: {
    mode: 'span',
    formula: '神阙(脐中) ──[脐下3寸(四横指)]──▶ 关元 ←── 耻骨上缘(共5寸)',
    shortTip: '脐中至耻骨上缘共折 5 寸，肚脐下 3 寸(3/5 处)即关元。',
    anchors: [
      { code: 'CV8', label: '神阙(脐中)' },
      { landmark: 'pubis', label: '耻骨上缘(5寸)' }
    ],
    ticks: 5
  },
  CV3: {
    mode: 'span',
    formula: '神阙 ──[下4寸]──▶ 中极 ←──[耻骨上缘上 1寸]',
    shortTip: '耻骨联合上缘正上方 1 拇指宽(1 寸)，即脐下 4 寸处。',
    anchors: [
      { code: 'CV8', label: '神阙(0寸)' },
      { landmark: 'pubis', label: '耻骨上缘(5寸)' }
    ],
    ticks: 5
  },
  CV22: {
    mode: 'measure',
    formula: '膻中正中线上行 ──▶ 胸骨上窝软凹正中(斜下贴骨)',
    shortTip: '两锁骨汇合上缘半圆形软窝正中，传统紧贴胸骨后壁斜下示意。',
    anchors: [{ code: 'CV17', label: '前正中线上行' }],
    ticks: 2
  },

  // === 手太阴肺经 (LU) ===
  LU9: {
    mode: 'measure',
    formula: '掌后第一腕横纹桡侧端 ──▶ 桡动脉搏动处(寸口)',
    shortTip: '仰掌在手腕横纹靠大拇指一侧按及明显动脉跳动凹陷。',
    anchors: [{ code: 'PC7', label: '腕横纹中点(大陵)' }],
    ticks: 2
  },
  LU8: {
    mode: 'measure',
    formula: '太渊(腕横纹) ──[直上 1 寸(拇指宽)]──▶ 经渠',
    shortTip: '太渊动脉搏动处直上 1 拇指横宽，桡骨茎突内侧骨沟。',
    anchors: [{ code: 'LU9', label: '太渊(腕横纹)' }],
    ticks: 2
  },
  LU7: {
    mode: 'measure',
    formula: '太渊 ──[上 1.5寸 · 两手虎口交叉食指尖]──▶ 列缺',
    shortTip: '两手虎口水平交叉，食指压对侧桡骨茎突上，指尖所指骨缝凹陷。',
    anchors: [{ code: 'LU9', label: '太渊(腕横纹)' }],
    ticks: 3
  },
  LU6: {
    mode: 'span',
    formula: '太渊(腕) ──[腕肘 12寸折半(6寸)+1寸 = 7寸]──→ 尺泽(肘)',
    shortTip: '太渊至尺泽共 12 寸，先取对半中点再往上 1 寸(共 7 寸)贴骨缘。',
    anchors: [
      { code: 'LU9', label: '太渊(0寸)' },
      { code: 'LU5', label: '尺泽(12寸)' }
    ],
    ticks: 4
  },
  LU5: {
    mode: 'measure',
    formula: '肘横纹正中大筋(肱二头肌腱) ──[外侧/桡侧凹陷]──▶ 尺泽',
    shortTip: '微屈肘摸准肘窝中央大筋，大筋靠大拇指一侧横纹凹陷即尺泽。',
    anchors: [{ code: 'PC3', label: '肘正中大筋内(曲泽)' }],
    ticks: 2
  },

  // === 手阳明大肠经 (LI) ===
  LI4: {
    mode: 'measure',
    formula: '虎口指蹼缘 / 拇指横纹抵缘 ──▶ 第2掌骨桡侧中点(合谷)',
    shortTip: '拇指横纹抵对侧虎口指蹼缘指尖下，或并拢虎口肌鼓高点偏食指侧。',
    anchors: [{ landmark: 'thumbWeb', label: '虎口指蹼缘' }],
    ticks: 2
  },
  LI6: {
    mode: 'measure',
    formula: '阳溪(鼻烟壶窝) ──[一夫法 4横指 = 上 3寸]──▶ 偏历',
    shortTip: '翘起拇指找“鼻烟壶”阳溪凹陷，沿前臂背面直上四横指(3 寸)。',
    anchors: [{ code: 'LI5', label: '阳溪(鼻烟壶窝)' }],
    ticks: 3
  },
  LI10: {
    mode: 'measure',
    formula: '曲池(屈肘横纹尽头) ──[直下 3 横指 = 2寸]──▶ 手三里',
    shortTip: '屈肘找准曲池，沿外侧肌缝向下量三横指(2 寸)最酸胀处。',
    anchors: [{ code: 'LI11', label: '曲池(肘横纹端)' }],
    ticks: 2
  },
  LI11: {
    mode: 'measure',
    formula: '屈肘90° · 尺泽外延至肘横纹外尽头 ──▶ 曲池',
    shortTip: '屈肘成直角，沿肘横纹一直摸向外侧尽头骨缘凹陷即是。',
    anchors: [{ code: 'LU5', label: '尺泽(肘横纹)' }],
    ticks: 2
  },
  LI14: {
    mode: 'span',
    formula: '肩髃 ←──[三角肌下缘止点 · 曲池上 7寸]──→ 曲池',
    shortTip: '稍抬臂可见肩头三角肌倒三角形尖端，止点前缘凹陷处。',
    anchors: [
      { code: 'LI15', label: '肩髃' },
      { code: 'LI11', label: '曲池' }
    ],
    ticks: 3
  },
  LI15: {
    mode: 'measure',
    formula: '平举手臂肩头双窝 · 前下方酒窝凹陷 ──▶ 肩髃',
    shortTip: '手臂外展 90° 平举时肩峰前、后出现两个酒窝，前方深凹即是。',
    anchors: [{ landmark: 'acromion', label: '肩峰外端' }],
    ticks: 2
  },

  // === 足阳明胃经 (ST) ===
  ST21: {
    mode: 'measure',
    formula: '中脘(脐上4寸) ──[正中线旁开 2寸(三横指)]──▶ 梁门',
    shortTip: '先折半定中脘(脐上 4 寸)，水平向外旁开两乳间距 1/4(2 寸)。',
    anchors: [{ code: 'CV12', label: '中脘(正中线)' }],
    ticks: 2
  },
  ST25: {
    mode: 'measure',
    formula: '神阙(脐中) ──[水平旁开 2寸(乳头垂线对半)]──▶ 天枢',
    shortTip: '《人纪》两乳 8 寸折半取 4 寸再折半取 2 寸，与肚脐平齐旁开 2 寸。',
    anchors: [{ code: 'CV8', label: '神阙(脐中)' }],
    ticks: 2
  },
  ST35: {
    mode: 'measure',
    formula: '屈膝90° · 髌骨下缘髌韧带外侧窝 ──▶ 犊鼻(外膝眼)',
    shortTip: '屈膝时膝盖骨正下方粗韧带外侧天然形成的深窝即外膝眼。',
    anchors: [{ pos: [0.43, 3.04, 0.30], bilateral: true, label: '膝盖骨下缘' }],
    ticks: 2
  },
  ST36: {
    mode: 'measure',
    formula: '外膝眼(犊鼻) ──[下 3寸(一夫法 4横指) · 外开 1横指]──▶ 足三里',
    shortTip: '《人纪》顺胫骨前嵴由下往上推至骨突顶住，外开一横指凹陷即是。',
    anchors: [{ code: 'ST35', label: '外膝眼(犊鼻)' }],
    ticks: 3
  },
  ST37: {
    mode: 'measure',
    formula: '足三里 ──[下 3寸(犊鼻下共 6寸)]──▶ 上巨虚',
    shortTip: '从足三里贴胫骨外缘一横指继续直下四横指(3 寸)凹陷中。',
    anchors: [{ code: 'ST36', label: '足三里(3寸)' }],
    ticks: 3
  },
  ST39: {
    mode: 'measure',
    formula: '上巨虚 ──[下 3寸(犊鼻下共 9寸)]──▶ 下巨虚',
    shortTip: '由上巨虚贴胫骨前缘外一横指再直下四横指(3 寸)。',
    anchors: [{ code: 'ST37', label: '上巨虚(6寸)' }],
    ticks: 3
  },
  ST40: {
    mode: 'span',
    formula: '外膝眼(犊鼻) ←──[16寸对半 = 8寸 · 外开2横指]──→ 解溪(踝横纹)',
    shortTip: '《人纪》外膝眼至外踝尖 16 寸取对半中点(平条口)，再外开一横指肌肉丰处。',
    anchors: [
      { code: 'ST35', label: '外膝眼(16寸)' },
      { code: 'ST41', label: '解溪/踝横纹(0寸)' }
    ],
    ticks: 4
  },

  // === 足太阴脾经 (SP) ===
  SP4: {
    mode: 'measure',
    formula: '太白后沿第1跖骨弓向后 ──▶ 越过骨弓前下方凹陷(公孙)',
    shortTip: '《人纪》从大脚趾内侧往后推，越过第 1 跖骨高凸骨弓后的赤白肉际凹陷。',
    anchors: [{ code: 'SP3', label: '太白(第1跖骨头)' }],
    ticks: 2
  },
  SP6: {
    mode: 'measure',
    formula: '内踝尖 ──[直上 3寸(一夫法 4横指) · 胫骨后缘]──▶ 三阴交',
    shortTip: '四横指贴内踝最高点直上量 3 寸，紧靠小腿硬骨(胫骨)后缘凹陷。',
    anchors: [{ landmark: 'medialMalleolus', label: '内踝尖(0寸)' }],
    ticks: 3
  },
  SP8: {
    mode: 'measure',
    formula: '阴陵泉 ──[贴胫骨后缘直下 3寸(4横指)]──▶ 地机',
    shortTip: '找准阴陵泉骨弯凹陷后，贴胫骨内后缘直下四横指压痛明显处。',
    anchors: [{ code: 'SP9', label: '阴陵泉(上端)' }],
    ticks: 3
  },
  SP9: {
    mode: 'measure',
    formula: '顺小腿内侧胫骨后缘向上推 ──▶ 骨弯顶住卡陷处(阴陵泉)',
    shortTip: '《人纪》贴小腿内侧胫骨后缘往上推到膝下骨头弯起卡住的凹陷。',
    anchors: [{ code: 'SP8', label: '沿胫骨后缘上推' }],
    ticks: 2
  },
  SP10: {
    mode: 'measure',
    formula: '对侧掌心盖紧膝盖骨 ──▶ 大拇指尖所落肌隆起(血海)',
    shortTip: '《人纪》屈膝以对侧手掌严密罩住膝盖，拇指尖自然斜按落点即血海。',
    anchors: [{ landmark: 'kneeMedialCorner', label: '髌底内侧端' }],
    ticks: 2
  },
  SP15: {
    mode: 'measure',
    formula: '神阙(肚脐) ──[旁开 4寸 · 乳头垂线直下]──▶ 大横',
    shortTip: '天枢(脐旁 2 寸)再往外加倍至 4 寸，正好在乳头垂线水平脐旁。',
    anchors: [{ code: 'ST25', label: '天枢(2寸)' }],
    ticks: 2
  },

  // === 手少阴心经 & 手太阳小肠经 ===
  HT5: {
    mode: 'measure',
    formula: '神门(腕横纹豌豆骨旁) ──[上 1寸 · 贴尺侧肌腱桡缘]──▶ 通里',
    shortTip: '神门穴直上一拇指宽(1 寸)，仍紧贴尺侧大筋靠掌心一侧缘。',
    anchors: [{ code: 'HT7', label: '神门(腕横纹)' }],
    ticks: 2
  },
  HT7: {
    mode: 'measure',
    formula: '小指侧腕横纹豌豆骨后 ──[尺侧腕屈肌腱桡侧凹陷]──▶ 神门',
    shortTip: '仰掌摸小指下腕纹硬骨(豌豆骨)与大筋，大筋偏掌心侧缝隙即神门。',
    anchors: [{ code: 'PC7', label: '大陵(腕横纹中)' }],
    ticks: 2
  },
  SI4: {
    mode: 'measure',
    formula: '后溪顺手尺侧骨缘向腕推 ──▶ 第5掌骨基底部骨缝(腕骨)',
    shortTip: '由后溪贴第 5 掌骨外下缘往手腕推至骨尽头与腕骨交界凹窝。',
    anchors: [{ code: 'SI3', label: '后溪' }],
    ticks: 2
  },
  SI6: {
    mode: 'measure',
    formula: '食指按尺骨小头转掌向胸 ──▶ 滑入骨缝深隙(养老)',
    shortTip: '《人纪》掌心向外按住腕外小高骨，转掌心向胸即自动滑入骨缝！',
    anchors: [{ code: 'SI4', label: '尺骨茎突下参照' }],
    ticks: 2
  },

  // === 足太阳膀胱经 (BL 背俞穴 1.5寸折半系统 + 下肢) ===
  BL11: {
    mode: 'span',
    formula: '第1胸椎棘突 ←──[肩胛内缘 3寸对半 = 1.5寸]──→ 肩胛骨内缘',
    shortTip: '《人纪》背俞禁以手指横量！统一按脊柱至肩胛内缘(3寸)折半取 1.5 寸。',
    anchors: [
      { code: 'GV14', label: '脊柱中线(T1)' },
      { pos: [0.46, 6.53, -0.30], bilateral: true, label: '肩胛内缘(3寸)' }
    ],
    ticks: 2
  },
  BL12: {
    mode: 'span',
    formula: '第2胸椎棘突 ←──[肩胛内缘 3寸对半 = 1.5寸]──→ 肩胛骨内缘',
    shortTip: '大椎下 2 椎棘突下，按脊柱至肩胛内缘 3 寸折半定位。',
    anchors: [
      { pos: [0, 6.41, -0.32], label: '脊柱中线(T2)' },
      { pos: [0.46, 6.41, -0.32], bilateral: true, label: '肩胛内缘(3寸)' }
    ],
    ticks: 2
  },
  BL13: {
    mode: 'span',
    formula: '身柱(T3棘突) ←──[肩胛内缘 3寸对半 = 1.5寸]──→ 肩胛骨内缘',
    shortTip: '大椎下第 3 胸椎(身柱)，按脊柱至肩胛内缘 3 寸折半取 1.5 寸。',
    anchors: [
      { code: 'GV12', label: '身柱(T3中线)' },
      { landmark: 'scapulaEdge3cun', label: '肩胛内缘(3寸)' }
    ],
    ticks: 2
  },
  BL15: {
    mode: 'span',
    formula: '神道(T5棘突) ←──[肩胛内缘 3寸对半 = 1.5寸]──→ 肩胛骨内缘',
    shortTip: '第 7 胸椎(肩胛下角)上推 2 椎定 T5，取肩胛内缘对半 1.5 寸。',
    anchors: [
      { pos: [0, 6.10, -0.35], label: '脊柱中线(T5)' },
      { pos: [0.46, 6.10, -0.35], bilateral: true, label: '肩胛内缘(3寸)' }
    ],
    ticks: 2
  },
  BL17: {
    mode: 'span',
    formula: '至阳(T7平肩胛下角) ←──[3寸对半 = 1.5寸]──→ 肩胛下角内缘',
    shortTip: '垂臂摸双肩胛骨下角连线定至阳(T7)，旁开半掌骨距(1.5寸)即膈俞。',
    anchors: [
      { code: 'GV9', label: '至阳(T7中线)' },
      { landmark: 'scapulaInf7', label: '肩胛下角(3寸)' }
    ],
    ticks: 2
  },
  BL18: {
    mode: 'span',
    formula: '至阳(T7)↓下2椎(T9) ←──[旁开 1.5寸]──→ 3寸基准线',
    shortTip: '肩胛下角(T7)下数 2 个棘突至第 9 胸椎下，按肩胛折半尺度旁开 1.5 寸。',
    anchors: [
      { pos: [0, 5.71, -0.31], label: '脊柱中线(T9)' },
      { pos: [0.44, 5.71, -0.31], bilateral: true, label: '肩胛线(3寸)' }
    ],
    ticks: 2
  },
  BL20: {
    mode: 'span',
    formula: 'T9下2椎(T11棘突) ←──[旁开 1.5寸]──→ 3寸基准线',
    shortTip: '第 11 胸椎棘突下(至阳下 4 椎)，按背部折半宽度旁开 1.5 寸。',
    anchors: [
      { pos: [0, 5.49, -0.29], label: '脊柱中线(T11)' },
      { pos: [0.44, 5.49, -0.29], bilateral: true, label: '背3寸基准' }
    ],
    ticks: 2
  },
  BL21: {
    mode: 'span',
    formula: 'T12棘突下 ←──[旁开 1.5寸 · 平前中脘上脘]──→ 3寸基准线',
    shortTip: '第 12 胸椎棘突下，按肩胛折半宽度旁开 1.5 寸(脾俞下一椎)。',
    anchors: [
      { pos: [0, 5.37, -0.29], label: '脊柱中线(T12)' },
      { pos: [0.44, 5.37, -0.29], bilateral: true, label: '背3寸基准' }
    ],
    ticks: 2
  },
  BL23: {
    mode: 'span',
    formula: '命门(L2平前脐) ←──[旁开 1.5寸]──→ 腰3寸基准',
    shortTip: '《人纪》与前肚脐水平正对定命门(L2)，按背部折半尺度旁开 1.5 寸。',
    anchors: [
      { code: 'GV4', label: '命门(L2平前脐)' },
      { pos: [0.44, 5.15, -0.32], bilateral: true, label: '腰3寸基准' }
    ],
    ticks: 2
  },
  BL25: {
    mode: 'span',
    formula: '腰阳关(L4平髂嵴连线) ←──[旁开 1.5寸]──→ 髂嵴3寸参照',
    shortTip: '双髂嵴最高点连线平第 4 腰椎腰阳关，旁开肩胛折半尺度 1.5 寸。',
    anchors: [
      { code: 'GV3', label: '腰阳关(L4髂嵴线)' },
      { landmark: 'iliacCrest', label: '髂嵴旁参照' }
    ],
    ticks: 2
  },
  BL37: {
    mode: 'span',
    formula: '承扶(臀横纹中) ←──[14寸上段 · 下 6寸]──→ 委中(腘横纹中)',
    shortTip: '臀下横纹承扶至腘窝委中连线共 14 寸，在承扶下 6 寸肌间。',
    anchors: [
      { code: 'BL36', label: '承扶(臀纹中)' },
      { code: 'BL40', label: '委中(腘窝中)' }
    ],
    ticks: 4
  },
  BL57: {
    mode: 'measure',
    formula: '委中下沿小腿肚下行 ──▶ 踮脚腓肠肌下“人字纹”尖端(承山)',
    shortTip: '踮起脚尖时小腿肚肌肉下方现倒“V”人字纹，纹尖凹陷即是。',
    anchors: [{ code: 'BL40', label: '委中(腘窝中)' }],
    ticks: 2
  },
  BL60: {
    mode: 'span',
    formula: '外踝尖 ←──[平外踝尖 · 两筋骨凹陷中]──→ 跟腱后缘',
    shortTip: '外脚踝最高骨点与背后跟腱之间最深凹陷，与内侧太溪内外相对。',
    anchors: [
      { landmark: 'lateralMalleolus', label: '外踝高点' },
      { landmark: 'achillesAnkle', label: '跟腱缘' }
    ],
    ticks: 2
  },
  BL62: {
    mode: 'measure',
    formula: '外踝尖 ──[垂直向下骨边小凹陷]──▶ 申脉',
    shortTip: '沿外踝骨最高点垂直下滑至骨下缘小凹窝(阳跷脉起点)。',
    anchors: [{ landmark: 'lateralMalleolus', label: '外踝高点' }],
    ticks: 2
  },

  // === 足少阴肾经 (KI) ===
  KI3: {
    mode: 'span',
    formula: '内踝尖 ←──[平内踝高点 · 动脉轻搏凹陷]──→ 跟腱前缘',
    shortTip: '内脚踝最高骨点与后面跟腱正中间的深凹处，与外侧昆仑相对。',
    anchors: [
      { landmark: 'medialMalleolus', label: '内踝高点' },
      { pos: [0.35, 0.74, -0.22], bilateral: true, label: '跟腱缘' }
    ],
    ticks: 2
  },
  KI6: {
    mode: 'measure',
    formula: '内踝尖 ──[直下约 1寸骨缘间隙凹窝]──▶ 照海',
    shortTip: '内踝尖垂直向下一小凹陷，八脉交会通阴跷脉。',
    anchors: [{ landmark: 'medialMalleolus', label: '内踝高点' }],
    ticks: 2
  },
  KI7: {
    mode: 'measure',
    formula: '太溪 ──[贴跟腱前缘直上 2寸(3横指)]──▶ 复溜',
    shortTip: '由内踝后太溪紧贴跟腱前缘直上三横指(2 寸)。',
    anchors: [{ code: 'KI3', label: '太溪(平内踝)' }],
    ticks: 2
  },

  // === 手厥阴心包经 & 手少阳三焦经 ===
  PC3: {
    mode: 'measure',
    formula: '肘横纹大筋(尺泽旁) ──[肌腱内侧/尺侧凹陷]──▶ 曲泽',
    shortTip: '曲肘摸肘窝大筋，大筋靠小指一侧(内侧缘)肘横纹凹陷即曲泽。',
    anchors: [{ code: 'LU5', label: '大筋外(尺泽)' }],
    ticks: 2
  },
  PC4: {
    mode: 'span',
    formula: '曲泽(肘12寸) ──[折半6寸退1寸 = 腕上5寸]──→ 大陵(腕0寸)',
    shortTip: '腕横纹大陵至曲泽 12 寸折半后向下退 1 寸，两筋正中凹陷。',
    anchors: [
      { code: 'PC3', label: '曲泽(12寸)' },
      { code: 'PC7', label: '大陵(0寸)' }
    ],
    ticks: 4
  },
  PC5: {
    mode: 'measure',
    formula: '大陵(腕横纹中) ──[上 3寸(4横指) · 两筋间]──▶ 间使',
    shortTip: '轻握拳显出腕内双大筋，从腕横纹正中直上四横指(3 寸)两筋间。',
    anchors: [{ code: 'PC7', label: '大陵(腕横纹中)' }],
    ticks: 3
  },
  PC6: {
    mode: 'measure',
    formula: '大陵(腕横纹中) ──[上 2寸(三横指) · 两筋间]──▶ 内关',
    shortTip: '《人纪》仰掌微握拳从腕横纹直上三横指(2 寸)，正中两条大筋缝隙内。',
    anchors: [{ code: 'PC7', label: '大陵(腕横纹中)' }],
    ticks: 2
  },
  PC8: {
    mode: 'measure',
    formula: '大陵向掌心 ──[轻握拳 · 中指尖抵掌心处]──▶ 劳宫',
    shortTip: '四指自然轻握成拳，中指指尖轻轻触碰掌心第 2、3 掌骨之间处。',
    anchors: [{ code: 'PC7', label: '腕纹中点直下' }],
    ticks: 2
  },
  TE5: {
    mode: 'measure',
    formula: '阳池(腕背横纹) ──[上 2寸(三横指) · 尺桡骨间]──▶ 外关',
    shortTip: '腕背横纹阳池直上三横指(2 寸)，正与手掌内侧内关穴穿透相对。',
    anchors: [{ code: 'TE4', label: '阳池(腕背纹)' }],
    ticks: 2
  },
  TE6: {
    mode: 'measure',
    formula: '阳池(腕背横纹) ──[上 3寸(4横指) · 两骨正中]──▶ 支沟',
    shortTip: '腕背阳池直上四横指(3 寸)，尺骨与桡骨正中骨间隙(外关上 1 寸)。',
    anchors: [{ code: 'TE4', label: '阳池(腕背纹)' }],
    ticks: 3
  },
  TE10: {
    mode: 'measure',
    formula: '肘尖(尺骨鹰嘴) ──[屈肘直上 1寸凹陷]──▶ 天井',
    shortTip: '屈肘摸最高肘尖骨头，往上量一拇指宽(1 寸)明显骨窝凹陷即是。',
    anchors: [{ landmark: 'elbowTip', label: '肘尖(鹰嘴)' }],
    ticks: 2
  },
  TE14: {
    mode: 'measure',
    formula: '肩髃(前窝)向后 ──▶ 平臂肩峰后下方酒窝(肩髎)',
    shortTip: '平举手臂肩部出现两个窝，前窝为肩髃，后方略下深窝即肩髎。',
    anchors: [{ code: 'LI15', label: '肩髃(前酒窝)' }],
    ticks: 2
  },

  // === 足少阳胆经 & 足厥阴肝经 ===
  GB20: {
    mode: 'measure',
    formula: '风府两侧枕骨下 ──[胸锁乳突肌与斜方肌上端大坑]──▶ 风池',
    shortTip: '拇指沿颈后上摸至后脑勺骨下两旁最深凹窝，传统示教对准对侧眼鼻。',
    anchors: [{ code: 'GV16', label: '风府(正中线)' }],
    ticks: 2
  },
  GB21: {
    mode: 'span',
    formula: '大椎(第7颈椎) ←──[连线折半 1/2 中点]──→ 肩峰外端',
    shortTip: '颈根大椎与肩头最外端肩峰骨连线的正对半中点(直对乳头)。',
    anchors: [
      { code: 'GV14', label: '大椎(中线)' },
      { landmark: 'acromion', label: '肩峰外端' }
    ],
    ticks: 2
  },
  GB31: {
    mode: 'measure',
    formula: '直立垂手贴腿外侧 ──▶ 中指尖所按处(风市)',
    shortTip: '《人纪》站直全身放松垂手贴紧大腿外侧裤缝，中指指尖按到之处即是。',
    anchors: [{ landmark: 'thighLateralTop', label: '立姿沿裤缝垂臂' }],
    ticks: 3
  },
  GB34: {
    mode: 'measure',
    formula: '外膝眼斜后摸圆骨突(腓骨小头) ──[前下方凹陷]──▶ 阳陵泉',
    shortTip: '《人纪》屈膝摸到小腿外上侧突出的圆形小骨(腓骨小头)，其前下方凹窝。',
    anchors: [{ landmark: 'fibulaHead', label: '腓骨小头' }],
    ticks: 2
  },
  GB37: {
    mode: 'measure',
    formula: '外踝尖 ──[贴腓骨前缘直上 5寸]──▶ 光明',
    shortTip: '外踝尖直上量 5 寸(四横指 3寸 + 三横指 2寸)，紧贴外侧腓骨前缘。',
    anchors: [{ landmark: 'lateralMalleolus', label: '外踝尖(0寸)' }],
    ticks: 5
  },
  GB39: {
    mode: 'measure',
    formula: '外踝尖 ──[直上 3寸(4横指) · 骨尽绝骨陷]──▶ 悬钟(绝骨)',
    shortTip: '《人纪》又称绝骨，外踝尖上四横指(3 寸)贴腓骨摸到骨凹尽头处。',
    anchors: [{ landmark: 'lateralMalleolus', label: '外踝尖(0寸)' }],
    ticks: 3
  },
  LR3: {
    mode: 'measure',
    formula: '行间(第1、2趾缝) ──[向上推至第1、2跖骨夹紧顶住]──▶ 太冲',
    shortTip: '《人纪》从大脚趾、二脚趾缝间向上一直推到两根跖骨夹紧卡住的凹陷。',
    anchors: [{ code: 'LR2', label: '行间(1、2趾缝)' }],
    ticks: 2
  },
  LR14: {
    mode: 'measure',
    formula: '乳头(第4肋间) ──[垂线下数 2 肋 = 第6肋间隙]──▶ 期门',
    shortTip: '顺乳头垂直线往下越过第 5 肋间隙，落入第 6 肋间隙即肝募穴。',
    anchors: [{ landmark: 'nipple', label: '乳头(第4肋间)' }],
    ticks: 2
  },
  GB24: {
    mode: 'measure',
    formula: '期门(第6肋间) ──[再下一肋 = 第7肋间隙]──▶ 日月',
    shortTip: '沿乳头垂线在期门穴直下再下一格(第 7 肋间隙)即胆募穴。',
    anchors: [{ code: 'LR14', label: '期门(第6肋间)' }],
    ticks: 2
  },
  GB26: {
    mode: 'span',
    formula: '章门(11肋端)↓与神阙(脐中)水平交点 ──▶ 带脉',
    shortTip: '第 11 游离肋尖端(章门)垂线与肚脐神阙水平线的侧腰交会点。',
    anchors: [
      { code: 'LR13', label: '章门(11肋端)' },
      { pos: [0.46, 5.22, 0.25], bilateral: true, label: '前脐水平线' }
    ],
    ticks: 2
  }
};

// Static anatomical reference offsets mapped cleanly from region/direction
const FALLBACK_OFFSET_BY_REGION = {
  手部: { dy: 0.14, dz: 0.0, label: '近端掌指骨基准' },
  足部: { dy: 0.09, dz: -0.14, label: '近端跖趾/跗骨基准' },
  头颈: { dx: 0, label: '头面中线/邻近骨标志' },
  躯干: { dx: 0, label: '前正中线同平旁开' },
  背部: { dx: 0, label: '后正中线脊柱旁开' },
  上肢: { dy: 0.28, label: '同经上行近端参照' },
  下肢: { dy: 0.34, label: '同经下肢近端参照' }
};

/**
 * Resolves a uniform 3D locating guide descriptor for any of the 152 modeled acupoints.
 * Guaranteed to return `{ mode, formula, shortTip, anchors, ticks }` cleanly.
 */
export function resolveGuideSpec(point, pointsByCode) {
  const loc = locatingMethods[point.code];
  const bespoke = GUIDE_SPECS[point.code];
  if (bespoke) return bespoke;

  // Derive clean anatomical anchor when no bespoke multi-point rule is needed:
  // 1) Torso/Back/Head off-midline points -> anchor to same-Y midline surface point
  // 2) Limb / Hand / Foot points -> anchor to nearest proximal/adjacent same-meridian 3D point or subtle regional offset
  const [px, py, pz] = point.pos;
  let anchor;
  if ((point.region === '躯干' || point.region === '背部' || point.region === '头颈') && Math.abs(px) > 0.06) {
    anchor = {
      pos: [0, py, pz],
      bilateral: false,
      label: point.region === '背部' ? '督脉脊柱平齐' : point.region === '躯干' ? '前正中线平齐' : '头面中线参照'
    };
  } else {
    const channelPrefix = point.code.replace(/\d+$/, '');
    const sameChannel = Object.values(pointsByCode)
      .filter(p => p.code !== point.code && p.code.startsWith(channelPrefix) && p.region === point.region)
      .sort((a, b) => {
        const da = Math.hypot(a.pos[0] - px, a.pos[1] - py, a.pos[2] - pz);
        const db = Math.hypot(b.pos[0] - px, b.pos[1] - py, b.pos[2] - pz);
        return da - db;
      })[0];

    if (sameChannel && Math.hypot(sameChannel.pos[0] - px, sameChannel.pos[1] - py, sameChannel.pos[2] - pz) < 0.72) {
      anchor = {
        code: sameChannel.code,
        label: `邻穴 · ${sameChannel.name}`
      };
    } else {
      const fb = FALLBACK_OFFSET_BY_REGION[point.region] || FALLBACK_OFFSET_BY_REGION.上肢;
      anchor = {
        pos: [
          px * (fb.dx === 0 ? 0.12 : 1),
          Math.max(0.2, Math.min(8.1, py + (fb.dy || 0))),
          pz + (fb.dz || 0)
        ],
        bilateral: point.bilateral,
        label: fb.label
      };
    }
  }

  return {
    mode: 'measure',
    formula: `${anchor.label} ──▶ ${point.name}(${loc ? loc.posture.split(' · ')[0] : '局部寻按'})`,
    shortTip: loc ? loc.renji : point.location,
    anchors: [anchor],
    ticks: 2
  };
}

/**
 * Builds and manages the 3D on-body proportional locating ruler, reference landmark
 * pins, division ticks, and animated finder orb directly on the human mesh.
 */
export function createLocatingGuide(scene, humanMesh, dotTex, getMarkerPos, pointsByCode) {
  const group = new T.Group();
  group.renderOrder = 14;
  scene.add(group);

  let enabled = true;
  let activePaths = [];
  let landmarkViews = [];
  let rulerBadge = null;
  let sweepStart = 0;

  const goldColor = 0xf5cc7e;
  const cyanColor = 0x6ef2de;

  function extractRulerTag(formula) {
    const m = String(formula || '').match(/\[([^\]]+)\]/);
    if (!m) return null;
    const raw = m[1].split(' · ')[0].trim();
    return raw.length <= 18 ? raw : raw.slice(0, 18);
  }

  function resolveAnchorWorldPos(anchor, side, targetPos) {
    if (anchor.code) {
      const mPos = getMarkerPos(anchor.code, side);
      if (mPos) return mPos.clone();
      const pt = pointsByCode[anchor.code];
      if (pt) {
        const s = pt.bilateral ? side : 1;
        return nearestSurface(humanMesh, new T.Vector3(pt.pos[0] * s, pt.pos[1], pt.pos[2])).point;
      }
    }
    const spec = anchor.landmark ? ANATOMICAL_LANDMARKS[anchor.landmark] : anchor;
    const raw = spec.pos;
    const useSide = (anchor.bilateral ?? spec.bilateral) ? side : 1;
    const rawVec = new T.Vector3(raw[0] * useSide, raw[1], raw[2]);
    const surf = nearestSurface(humanMesh, rawVec);
    return surf.point.clone().addScaledVector(surf.normal, 0.015);
  }

  function buildSurfaceSegment(aPos, bPos) {
    const pts = [];
    const segs = 24;
    const directDist = aPos.distanceTo(bPos);
    for (let i = 0; i <= segs; i++) {
      const p = new T.Vector3().lerpVectors(aPos, bPos, i / segs);
      if (directDist > 0.1) {
        const hit = nearestSurface(humanMesh, p);
        if (hit.point.distanceTo(p) < 0.35) {
          pts.push(hit.point.clone().addScaledVector(hit.normal, 0.017));
          continue;
        }
      }
      pts.push(p);
    }
    return new T.CatmullRomCurve3(pts);
  }

  function addSkeletalReferenceAxis(point) {
    const isPosteriorBack = point.region === '背部' || (point.code.startsWith('GV') && point.pos[2] < -0.1);
    const isAnteriorTrunk =
      point.region === '躯干' && point.pos[2] > 0.12 && (point.code.startsWith('CV') || Math.abs(point.pos[0]) <= 0.48);
    if (!isPosteriorBack && !isAnteriorTrunk) return;

    const rawNodes = isPosteriorBack
      ? [
          [0, 6.66, -0.31], // C7 大椎
          [0, 6.30, -0.35], // T3 身柱
          [0, 5.90, -0.35], // T7 至阳 (平肩胛下角)
          [0, 5.49, -0.30], // T11 脊中
          [0, 5.21, -0.32], // L2 命门 (平脐)
          [0, 4.95, -0.35]  // L4 腰阳关 (平髂嵴)
        ]
      : [
          [0, 6.67, 0.28],  // 胸骨上窝 天突
          [0, 6.21, 0.45],  // 平第4肋 膻中
          [0, 6.036, 0.518],// 歧骨 (剑突)
          [0, 5.64, 0.58],  // 中脘
          [0, 5.24, 0.56],  // 神阙 (脐中)
          [0, 4.442, 0.552] // 耻骨联合上缘
        ];

    const worldNodes = rawNodes.map(([x, y, z]) => {
      const hit = nearestSurface(humanMesh, new T.Vector3(x, y, z));
      return hit.point.clone().addScaledVector(hit.normal, 0.014);
    });

    const axisCurve = new T.CatmullRomCurve3(worldNodes);
    const axisTube = new T.Mesh(
      new T.TubeGeometry(axisCurve, 40, 0.0035, 6, false),
      new T.MeshBasicMaterial({
        color: 0x8ae8ff,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
        depthTest: true
      })
    );
    group.add(axisTube);

    for (const nodePos of worldNodes) {
      const bead = new T.Mesh(
        new T.SphereGeometry(0.0085, 8, 6),
        new T.MeshBasicMaterial({
          color: 0xaef2ff,
          transparent: true,
          opacity: 0.48,
          depthWrite: false,
          depthTest: true
        })
      );
      bead.position.copy(nodePos);
      group.add(bead);
    }
  }

  function clear() {
    while (group.children.length) {
      const child = group.children.pop();
      child.traverse?.(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    }
    activePaths = [];
    landmarkViews = [];
    rulerBadge = null;
  }

  function addLandmarkDiamond(pos, label, isMidTick = false, code = null) {
    const size = isMidTick ? 0.010 : 0.018;
    const mesh = new T.Mesh(
      isMidTick ? new T.SphereGeometry(size, 10, 8) : new T.OctahedronGeometry(size, 0),
      new T.MeshBasicMaterial({
        color: isMidTick ? goldColor : cyanColor,
        transparent: true,
        opacity: isMidTick ? 0.92 : 0.96,
        depthWrite: false,
        depthTest: true
      })
    );
    mesh.position.copy(pos);
    group.add(mesh);

    if (!isMidTick && dotTex) {
      const halo = new T.Sprite(
        new T.SpriteMaterial({
          map: dotTex,
          color: cyanColor,
          transparent: true,
          opacity: 0.52,
          depthWrite: false,
          depthTest: true,
          blending: T.AdditiveBlending
        })
      );
      halo.scale.set(0.08, 0.08, 1);
      mesh.add(halo);
    }

    if (!isMidTick && label) {
      landmarkViews.push({ pos: pos.clone(), label, code });
    }
  }

  function addSweepPath(curve, offsetPhase = 0) {
    const outerTube = new T.Mesh(
      new T.TubeGeometry(curve, 44, 0.009, 8, false),
      new T.MeshBasicMaterial({
        color: goldColor,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
        depthTest: true,
        blending: T.AdditiveBlending
      })
    );
    const innerTube = new T.Mesh(
      new T.TubeGeometry(curve, 44, 0.0042, 8, false),
      new T.MeshBasicMaterial({
        color: 0xffe49c,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
        depthTest: true
      })
    );
    group.add(outerTube, innerTube);

    const orb = new T.Sprite(
      new T.SpriteMaterial({
        map: dotTex,
        color: 0xfff8dc,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
        depthTest: true,
        blending: T.AdditiveBlending
      })
    );
    orb.scale.set(0.085, 0.085, 1);
    group.add(orb);
    activePaths.push({ curve, orb, offsetPhase });
  }

  function show(point, targetMarkerPos, side = 1) {
    clear();
    if (!point || !point.modeled || !targetMarkerPos) return null;

    addSkeletalReferenceAxis(point);

    const spec = resolveGuideSpec(point, pointsByCode);
    const resolvedAnchors = spec.anchors.map(a => ({
      pos: resolveAnchorWorldPos(a, side, targetMarkerPos),
      label: a.label || ANATOMICAL_LANDMARKS[a.landmark]?.label || '',
      code: a.code || null
    }));

    const tagText = extractRulerTag(spec.formula);
    let primaryMidpoint = null;

    if (spec.mode === 'span' && resolvedAnchors.length >= 2) {
      const [a0, a1] = resolvedAnchors;
      addLandmarkDiamond(a0.pos, a0.label, false, a0.code);
      addLandmarkDiamond(a1.pos, a1.label, false, a1.code);

      const c1 = buildSurfaceSegment(a0.pos, targetMarkerPos);
      const c2 = buildSurfaceSegment(a1.pos, targetMarkerPos);
      addSweepPath(c1, 0);
      addSweepPath(c2, 0.05);
      if (a0.pos.distanceTo(targetMarkerPos) > 0.24) primaryMidpoint = c1.getPoint(0.5);

      const totalTicks = Math.max(2, spec.ticks || 2);
      for (const curve of [c1, c2]) {
        const subTicks = Math.max(1, Math.floor(totalTicks / 2));
        for (let k = 1; k < subTicks; k++) {
          addLandmarkDiamond(curve.getPoint(k / subTicks), '', true);
        }
      }
    } else if (spec.mode === 'cross' && resolvedAnchors.length >= 3) {
      for (let i = 0; i < resolvedAnchors.length; i++) {
        addLandmarkDiamond(resolvedAnchors[i].pos, resolvedAnchors[i].label, false, resolvedAnchors[i].code);
        const curve = buildSurfaceSegment(resolvedAnchors[i].pos, targetMarkerPos);
        addSweepPath(curve, i * 0.14);
      }
    } else {
      resolvedAnchors.forEach((a, idx) => {
        addLandmarkDiamond(a.pos, a.label, false, a.code);
        const curve = buildSurfaceSegment(a.pos, targetMarkerPos);
        addSweepPath(curve, idx * 0.18);
        if (idx === 0 && a.pos.distanceTo(targetMarkerPos) > 0.24) primaryMidpoint = curve.getPoint(0.5);
        const ticks = Math.max(2, spec.ticks || 2);
        for (let k = 1; k < ticks; k++) {
          addLandmarkDiamond(curve.getPoint(k / ticks), '', true);
        }
      });
    }

    if (tagText && primaryMidpoint) {
      rulerBadge = { pos: primaryMidpoint, text: tagText };
    }

    sweepStart = performance.now();
    group.visible = enabled;
    return spec;
  }

  /**
   * Draws a 3D surface correction arc from the player's clicked point to the true acupoint.
   */
  function showQuizFeedback(clickPos, targetPos, isHit) {
    const clickRing = new T.Mesh(
      new T.RingGeometry(0.022, 0.026, 36),
      new T.MeshBasicMaterial({
        color: isHit ? 0x6ef2de : 0xff7b72,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        depthTest: true
      })
    );
    const hitSurf = nearestSurface(humanMesh, clickPos);
    clickRing.position.copy(hitSurf.point).addScaledVector(hitSurf.normal, 0.015);
    clickRing.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), hitSurf.normal);
    group.add(clickRing);

    if (clickPos.distanceTo(targetPos) > 0.08) {
      const errCurve = buildSurfaceSegment(clickRing.position, targetPos);
      const errTube = new T.Mesh(
        new T.TubeGeometry(errCurve, 32, 0.0045, 6, false),
        new T.MeshBasicMaterial({
          color: isHit ? 0x6ef2de : 0xff8f70,
          transparent: true,
          opacity: 0.88,
          depthWrite: false,
          depthTest: true
        })
      );
      group.add(errTube);
    }
  }

  function update(time) {
    group.visible = enabled && activePaths.length > 0;
    if (!group.visible) return;
    const elapsedSec = (time - sweepStart) * 0.001;
    for (const p of activePaths) {
      const progress = (elapsedSec * 0.52 + p.offsetPhase) % 1;
      const eased = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      p.orb.position.copy(p.curve.getPoint(eased));
      const pulse = 0.082 + 0.02 * Math.sin(time * 0.008);
      p.orb.scale.set(pulse, pulse, 1);
    }
  }

  function replay() {
    sweepStart = performance.now();
  }

  function setEnabled(val) {
    enabled = Boolean(val);
    group.visible = enabled && activePaths.length > 0;
  }

  function getLandmarks() {
    return enabled ? landmarkViews : [];
  }

  function getRulerBadge() {
    return enabled ? rulerBadge : null;
  }

  return { show, showQuizFeedback, update, replay, setEnabled, getLandmarks, getRulerBadge, clear };
}
