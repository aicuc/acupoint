<div align="center">

# 観穴（GuanXue）· 3D 東洋人体経絡経穴アトラス
### GuanXue — インストール可能な 3D 東洋経穴 Web コンポーネント、データセット & インタラクティブアトラス

[**🇨🇳 简体中文**](./README.md) · [**🇺🇸 English**](./README.en.md) · [**🇯🇵 日本語**](./README.ja.md)

[![Live Demo](https://img.shields.io/badge/🌐_オンライン3Dプレビュー-Live_Demo-2dd4bf?style=for-the-badge)](https://xuewei.hicuc.com/)
[![GitHub Stars](https://img.shields.io/github/stars/aicuc/3d-acupoint-atlas?style=for-the-badge&logo=github&color=f5cc7e)](https://github.com/aicuc/3d-acupoint-atlas/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/aicuc/3d-acupoint-atlas?style=for-the-badge&logo=github&color=38bdf8)](https://github.com/aicuc/3d-acupoint-atlas/network/members)
[![CI](https://img.shields.io/github/actions/workflow/status/aicuc/3d-acupoint-atlas/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/aicuc/3d-acupoint-atlas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](LICENSE)

**伝統中医学の《内景図》や《天聖針灸銅人》の美意識と、モダン WebGL による 3D デジタル解剖を融合したオープンソース可視化アトラス & 埋め込み可能コンポーネントライブラリ**  
*モジュール化・ランタイム依存ゼロの 3D Three.js `<acupoint-3d-atlas>` Web コンポーネント、361 経穴 + 『人紀』取穴法を収録した構造化 JSON データセット、インタラクティブな中医学アトラス。*

[**👉 オンライン 3D インタラクティブアトラス (Live Demo)**](https://xuewei.hicuc.com/) · [**🧩 埋め込みデモ (Embed Demo)**](https://xuewei.hicuc.com/examples/embed-demo.html) · [**🤝 オープンソース貢献に参加 (Good First Issues)**](https://github.com/aicuc/3d-acupoint-atlas/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)

</div>

---

## 📸 プレビュー · Preview

![観穴 3D 東洋人体経絡経穴アトラスと体表 3D 取穴ガイドのプレビュー](assets/preview.png)

---

## ✨ 主な特徴 · Features

- 🏺 **4 種類の博物館級 3D シェーダーマテリアル（4 Custom GLSL Sculptural Shaders）**：**琉璃青玉（`jade`）**、**天聖銅人（`bronze`）**、**玄冥透影（`xray`）**、**漢白素彫（`ivory`）** をワンクリックで切り替え。
- 📐 **体表 3D 骨度取穴ルーラーとクリック可能な解剖学的基準点（On-Body 3D Locating Rulers & Skeletal Axes）**：**152 経穴**の 3D モデルをすべてクリックすると、体表に金色の比例ルーラー、折量スケールラベル（例：`8寸を半折して = 4寸`）、脊柱/任脈の骨格基準軸、ワンクリックでジャンプできる基準経穴ピル（例：`神闕 ↗`）が投影され、経穴の横に『人紀』の口訣カードが表示されます。
- 🎬 **シネマティックな全画面没入ツアーとスポットライト減光（Cinema Tour & Spotlight Dimming）**：`⛶ 没入モード` をオンにすると `100dvh` のシンプルなステージになり、`▶ 循経ツアー` で経絡の順に自動でカメラが移動し各経穴をデモ。現在の経絡以外のノイズを自動的に暗くし、メインの経絡の流光を際立たせます。
- 🎯 **3D インタラクティブ取穴ブラインドテスト & 症状からの逆引き検索（Interactive 3D Locating Quiz & Reverse Search）**：よくある症状（`歯痛`、`不眠`、`吐き気`、`胃痛`、`腰痛` など）から経穴を逆引き。ローカルの `★ お気に入り`、6 組の**古典配穴マルチ共振リング**（四関穴、四総穴など）に加え、ラベルを隠して 3D 人体に直接針を置いて採点・補正する**取穴クイズ**を搭載。
- 🧭 **十二地支・子午流注コンパス台座（Ziwu Liuzhu Compass）**：システムの現在時刻（時辰）にリアルタイムで同期し、当令経絡のセクターをハイライト。
- 📦 **他のプロジェクトから直接インストールできるコンポーネント & JSON データパッケージ**：ネイティブ `<acupoint-3d-atlas>` Web コンポーネント、`mountAcupointAtlas` エンジン API、ピュア JS データクエリ SDK、`data/acupoint-atlas.json`（TypeScript `.d.ts` 型定義付き、外部ランタイム依存ゼロ）を提供。

---

## 📦 コンポーネント / データパッケージとしてのインストール · Install as a Library

追加のバンドル依存は不要で、GitHub から直接インストールできます（npm 公開後は `npm install guanxue-3d-acupoint-atlas` にも対応）：

```bash
# フロントエンド / Node プロジェクトへ GitHub から直接インストール
npm install github:aicuc/3d-acupoint-atlas
```

### 1. ゼロコンフィグで `<acupoint-3d-atlas>` Web コンポーネントを埋め込み（React / Vue / Svelte / ネイティブ HTML 共通）

```html
<script type="module">
  import 'guanxue-3d-acupoint-atlas/viewer';
</script>

<acupoint-3d-atlas
  point="CV12"
  material="jade"
  guide="true"
  controls="true"
  style="width: 100%; height: 640px;">
</acupoint-3d-atlas>
```

### 2. 共有 Three.js シーンエンジンを呼び出す（`mountAcupointAtlas`）

```js
import { mountAcupointAtlas } from 'guanxue-3d-acupoint-atlas/scene';

const atlas = mountAcupointAtlas(document.getElementById('stage'), {
  point: 'ST36',
  material: 'bronze',
  showGuide: true,
  onSelect: (pt) => console.log(pt.code, pt.locating?.renji),
});
```

### 3. 構造化された経穴・『人紀』取穴データのみをインポート（Three.js / DOM 依存なし、Node & Edge Runtime 対応）

```js
import { getAcupoint, searchAcupoints, getLocatingMethod, localizeAcupointJa } from 'guanxue-3d-acupoint-atlas/data';
import atlasJson from 'guanxue-3d-acupoint-atlas/data.json' with { type: 'json' };

console.log(getAcupoint('合谷'));             // -> { code: 'LI4', pos: [...], locating: {...} }
console.log(getLocatingMethod('ST36').renji); // -> 『人紀』脛骨前稜に沿って上方へ...
console.log(searchAcupoints('牙痛'));         // -> [合谷 LI4, 頬車 ST6, 下関 ST7, 内庭 ST44, ...]
console.log(localizeAcupointJa(getAcupoint('GB20'))); // -> { nameJa: '風池', meridianJa: '足少陽胆経', ... }
console.log(atlasJson.counts);                // -> { channels: 14, catalogTotal: 363, modeled3D: 152, ... }
```

---

## 🚀 ローカル実行とテスト · Local Development

```bash
git clone https://github.com/aicuc/3d-acupoint-atlas.git
cd 3d-acupoint-atlas

npm start            # ローカル開発プレビューを起動 (http://127.0.0.1:4173、埋め込みデモ /examples/embed-demo.html)
npm run build:data   # src/data から最新の data/acupoint-atlas.json を生成
npm run check        # index.html の参照・ESM インポート・構文を検証
npm test             # 全ユニットテストを実行 (node:test)
npm pack --dry-run   # npm 公開パッケージの構成を事前チェック
```

---

## 🤝 外部コントリビューター募集中 · Contributors Wanted

世界中のオープンソース開発者と中医学文化の愛好者から、以下の Pull Request を常時募集しています（詳細は [CONTRIBUTING.md](CONTRIBUTING.md)）：

- 🧭 **残り 209 経穴の 3D 座標と『人紀』取穴法の追加**：現在 152 穴の 3D モデリングが完了しています。`src/data/points.js` と `src/data/locating.js` に経穴をいくつか追加し、`npm test` を通せば PR を提出できます（**Good First Issue** に最適！）。
- 🌍 **多言語対応（i18n）翻訳**：**English (`en`)**、**日本語 (`ja`)**、**한국어 (`ko`)**、**繁體中文 (`zh-TW`)** の UI 語彙と WHO 標準経穴名の翻訳を募集中です。
- 🎨 **Web コンポーネント / Three.js シェーダーと教学モードの拡張**：`<acupoint-3d-atlas>` の改善、React/Vue サンプルの提供、「インタラクティブ取穴クイズ」の開発を歓迎します。

---

## 🗂️ リポジトリ構成 · Repository Structure

```text
3d-acupoint-atlas/
├── .github/                     # CI 検証、npm Release 自動公開ワークフロー、PR/Issue テンプレート
├── assets/preview.png           # 高解像度インタラクティブプレビュー画像
├── data/acupoint-atlas.json     # 363 経穴の構造化 JSON データセット（152 経穴の 3D 座標と『人紀』取穴法を収録）
├── examples/embed-demo.html     # <acupoint-3d-atlas> 単体埋め込みデモページ
├── licenses/                    # CC0 人体メッシュと MIT Three.js のサードパーティライセンス
├── scripts/                     # dev-server.mjs / build-data.mjs / check-integrity.mjs
├── src/
│   ├── data/                    # catalog.js / points.js / locating.js / i18n.ja.js / index.js (ピュア JS データ SDK)
│   ├── lib/                     # acupoint-viewer.js (<acupoint-3d-atlas>) / index.js / index.d.ts
│   ├── scene/                   # atlas-scene.js / locating-guide.js / effects.js / human-model.js
│   ├── styles/main.css          # 観穴メインサイトのスタイルシート
│   ├── vendor/                  # Three.js r170 コアモジュールと OrbitControls
│   └── main.js                  # 観穴公式サイトのメインコントローラー
├── tests/atlas.test.mjs         # node:test 自動テストスイート
├── index.html                   # 観穴公式サイトのルートエントリ（GitHub Pages Root / デプロイ対応）
├── LICENSE                      # MIT License
└── package.json                 # 標準パッケージ設定と exports マニフェスト
```

---

## 🌐 デプロイと公開 · GitHub Pages & npm Publish

- **GitHub Pages**：フォーク後、**Settings → Pages** で `Deploy from a branch` → `main` → `/ (root)` を選ぶだけで公開できます！
- **npm への公開**：本リポジトリには `.github/workflows/npm-publish.yml` を設定済み。ローカルで `npm login && npm publish --access public` を実行するか、リポジトリの Secrets に `NPM_TOKEN` を追加して GitHub Release を発行すれば、完全自動でリリースされます。

## 🌌 オープンインタラクティブアトラススイート · Open Interactive Atlas Suite

同じシリーズの、**外部ランタイム依存ゼロ・埋め込み可能な Web コンポーネント**による 3D / 可視化オープンソースツール群も、ぜひ体験して Star / Fork をお願いします：

| プロジェクト | 分野 | オンラインプレビュー | GitHub リポジトリ |
| :--- | :--- | :--- | :--- |
| **🏺 観穴 GuanXue** | 3D 東洋人体経絡経穴と骨度取穴アトラス | [オンライン体験](https://xuewei.hicuc.com/) | [aicuc/3d-acupoint-atlas](https://github.com/aicuc/3d-acupoint-atlas) |
| **⚡ 観痛 GuanTong** | 3D 筋筋膜トリガーポイントと関連痛リバースルックアップアトラス | [オンライン体験](https://guantong.hicuc.com/) | [aicuc/trigger-point-atlas](https://github.com/aicuc/trigger-point-atlas) |
| **🍵 観草 GuanCao** | 東洋の節気・食養と体質別養生茶ブレンドコンパス | [オンライン体験](https://guancao.hicuc.com/) | [aicuc/herbal-tea-compass](https://github.com/aicuc/herbal-tea-compass) |
| **🏯 観構 GuanGou** | 3D 東洋古建築の斗栱・榫卯と屋根規制の分解アトラス | [オンライン体験](https://guangou.hicuc.com/) | [aicuc/dougong-3d-atlas](https://github.com/aicuc/dougong-3d-atlas) |
| **🚨 破門 PoMen** | 3D EV 断電メカニカルドア開放と脱窓避難アトラス | [オンライン体験](https://pomen.hicuc.com/) | [aicuc/ev-escape-atlas](https://github.com/aicuc/ev-escape-atlas) |
| **🏠 透壁 TouBi** | 3D 住宅の隠蔽配管と逆流/漏水チェック用サンドボックス | [オンライン体験](https://toubi.hicuc.com/) | [aicuc/home-xray-lab](https://github.com/aicuc/home-xray-lab) |
| **💊 辨薬 BianYao** | 家庭薬箱の併用禁忌と漢方薬に隠れた西洋薬成分レーダー | [オンライン体験](https://bianyao.hicuc.com/) | [aicuc/otc-conflict-radar](https://github.com/aicuc/otc-conflict-radar) |

---

## ⚠️ 免責事項 · Disclaimer

本プロジェクトの 3D 人体モデル、経穴の空間座標、同一経絡上の体表ライン、3D 骨度ルーラー、取穴のコツは、すべて**伝統文化の啓発およびデジタル可視化の学習サンプル**であり、実際の解剖学的神経/血管の経路や確定した臨床効果を示すものではありません。**臨床での針刺定位、医療診断、疾病治療には使用できません。** 医学や鍼灸による診療については、必ず資格を持つ専門の中医師（伝統中医医療従事者）にご相談ください。
