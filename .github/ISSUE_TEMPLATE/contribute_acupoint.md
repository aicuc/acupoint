---
name: Contribute 3D Acupoint Coordinates
about: 认领或补充剩余 211 个未建模正经穴的三维坐标与《人纪》取穴法 / Submit missing 3D coordinates & locating tips
title: "[Data] 补充穴位 3D 坐标与取穴方法："
labels: ["good first issue", "help wanted", "enhancement"]
---

## 拟补充穴位 · Target Acupoint(s)
- 所属经脉 / Meridian (e.g. 足太阳膀胱经 BL / 足阳明胃经 ST):
- 穴位编码与名称 / Code & Name (e.g. `BL1 睛明`, `ST1 承泣`):

## 参考坐标与定位描述 · Proposed Data
1. 参考解剖部位 / Anatomical landmark (`x, y, z` 大致区域及基准穴位参照)
2. 标准定位与《人纪》取穴要诀 / Standard & Renji locating notes

## 提交指引 · How to Submit a PR
1. 在 `src/data/points.js` 末尾 `extraPoints` 中追加穴位元组。
2. 在 `src/data/locating.js` 的 `locatingMethods` 中补充对应 `posture / locate / renji`（及必要 `caution`）。
3. 运行 `npm run build:data && npm run check && npm test` 验证坐标边界与 100% 覆盖测试全部通过，并提交 PR！
