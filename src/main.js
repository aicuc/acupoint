/**
 * Application controller for the GuanXue (观穴) 3D Oriental Acupoint Atlas page.
 */
import {
  channels,
  acupoints,
  modeledAcupoints,
  acupointsByCode,
  modeledByCode,
  channelColors,
  channelMeta,
  cunReference,
  associations,
  classicCombos,
  symptomKeywords,
  getCurrentShichenMeridian,
  getLocatingMethod,
  searchAcupoints,
} from './data/index.js';
import { mountAcupointAtlas, MATERIAL_MODES } from './scene/atlas-scene.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

const FAV_STORAGE_KEY = 'guanxue_favs_v1';

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAV_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return new Set(parsed.filter((c) => Boolean(acupointsByCode[c])));
  } catch {
    // Ignore storage errors in private browsing modes
  }
  return new Set();
}

function saveFavorites(set) {
  try {
    localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // Ignore storage errors
  }
}

const urlParams = new URLSearchParams(location.search);
const requestedCode = (urlParams.get('point') || location.hash.replace(/^#/, '')).toUpperCase();
const initialMaterial = MATERIAL_MODES.includes(urlParams.get('mat')) ? urlParams.get('mat') : 'jade';
const initialPoint = (requestedCode && modeledByCode[requestedCode]) || acupointsByCode.LI4 || modeledAcupoints[0];

let selectedPt = initialPoint;
let currentMaterial = initialMaterial;
let region = '全部';
let query = '';
let channelFilter = '全部';
let scope = 'model';
let effectPaused = false;
let autoRotate = false;
let activeComboId = null;
const favoritesSet = loadFavorites();

// Quiz state
let quizActive = false;
let quizDeck = [];
let quizCurrentPt = null;
let quizScore = 0;
let quizStreak = 0;

function syncUrlParams() {
  if (!history?.replaceState || !selectedPt) return;
  const params = new URLSearchParams(location.search);
  params.set('point', selectedPt.code);
  params.set('mat', currentMaterial);
  history.replaceState(null, '', `${location.pathname}?${params.toString()}`);
}

const activeShichen = getCurrentShichenMeridian();
if ($('#shichenText')) {
  $('#shichenText').textContent = `${activeShichen.shichen}当令 · ${activeShichen.meridian}`;
}

function syncFavUI() {
  if ($('#favCount')) $('#favCount').textContent = String(favoritesSet.size);
  const btn = $('#favPointBtn');
  if (btn && selectedPt) {
    const isFav = favoritesSet.has(selectedPt.code);
    btn.textContent = isFav ? '★' : '☆';
    btn.classList.toggle('active', isFav);
    btn.setAttribute('aria-pressed', String(isFav));
    btn.title = isFav ? '已收藏，点击移出研习夹' : '收藏此穴位至研习夹';
  }
}

function getSiblings() {
  return acupoints
    .filter((p) => p.meridian === selectedPt.meridian && (scope === 'catalog' || p.modeled))
    .sort((a, b) => a.order - b.order);
}

function syncMeridianPills() {
  $$('#meridianPills button').forEach((b) => {
    b.classList.toggle('active', b.dataset.channel === channelFilter);
  });
  if ($('#immMeridian') && $('#immMeridian').value !== channelFilter) {
    $('#immMeridian').value = channelFilter;
  }
  if ($('#channelBadgeMini')) {
    $('#channelBadgeMini').textContent =
      channelFilter === '全部' ? '全部' : channelMeta[channelFilter]?.short || channelFilter;
  }
  const filterBadge = $('#activeFilterBadge');
  if (filterBadge) {
    const parts = [];
    if (scope === 'favorites') parts.push(`收藏 (${favoritesSet.size})`);
    if (channelFilter !== '全部') parts.push(channelMeta[channelFilter]?.short || channelFilter);
    if (region !== '全部' && scope !== 'catalog') parts.push(region);
    if (query) parts.push(`“${query}”`);
    if (activeComboId) {
      const combo = classicCombos.find((c) => c.id === activeComboId);
      if (combo) parts.push(`配穴：${combo.name}`);
    }
    filterBadge.hidden = parts.length === 0;
    filterBadge.textContent = '筛选：' + parts.join(' · ');
  }
}

function renderPointList() {
  const filtered = searchAcupoints(query, {
    meridian: channelFilter,
    region,
    modeledOnly: scope === 'model',
    favoritesSet: scope === 'favorites' ? favoritesSet : null,
  });

  // Preserve search rank when query is active; otherwise sort cleanly by meridian order
  if (!query) {
    filtered.sort((a, b) => (a.meridian === b.meridian ? a.order - b.order : 0));
  }

  const modeledCount = filtered.filter((p) => p.modeled).length;
  $('#count').textContent = `共 ${filtered.length} 穴`;
  $('#stageCount').textContent = `${modeledCount} 个 3D 穴位`;

  const normQ = query.trim().toLowerCase();
  const emptyMsg =
    scope === 'favorites' && favoritesSet.size === 0
      ? '尚未收藏穴位。点击右侧档案标题栏的「☆」即可加入研习收藏夹。'
      : '没有匹配的穴位。试试输入症状（如牙痛、失眠、胃痛），或重置筛选。';

  $('#list').innerHTML = filtered.length
    ? filtered
        .map((p) => {
          const sym = normQ && symptomKeywords[p.code]?.includes(normQ) ? ` · 关联「${query}」` : '';
          return `<button class="point-row ${p.id === selectedPt.id ? 'active' : ''}" data-id="${p.id}">
            <span>
              <b>
                <i class="row-dot" style="background:${channelColors[p.meridian]};color:${channelColors[p.meridian]}"></i>
                ${p.name}
                ${favoritesSet.has(p.code) ? '<i class="fav-mini">★</i>' : ''}
                ${p.important ? '<i class="key-badge">重点</i>' : ''}
                ${associations[p.code] ? '<i class="fx-badge">流光</i>' : ''}
              </b>
              <small>${p.meridian} · ${p.modeled ? p.region + ' · 3D' : '仅目录'}${sym}</small>
            </span>
            <span>${p.code}</span>
          </button>`;
        })
        .join('')
    : `<p class="muted" style="padding:14px 4px">${emptyMsg}</p>`;

  $('#list')
    .querySelectorAll('button')
    .forEach((b) => (b.onclick = () => atlas?.selectPoint(+b.dataset.id, { focus: true })));

  const c = channels.find((ch) => ch.name === channelFilter);
  const meta = channelMeta[channelFilter];
  const metaEl = $('#channelMeta');
  if (c && meta) {
    metaEl.hidden = false;
    metaEl.innerHTML = `<span class="meta-tag gold">${meta.element}</span><span class="meta-tag">${meta.shichen}</span>`;
    $('#channelSummary').textContent = `循行：${c.route}（共 ${c.names.length} 穴，3D 建模 ${modeledAcupoints.filter((p) => p.meridian === c.name).length} 穴）`;
  } else {
    metaEl.hidden = true;
    $('#channelSummary').textContent = '收录十四经脉 361 穴与 2 奇穴，支持穴名、编码及常见症状反向检索。';
  }
  syncMeridianPills();
}

function renderDossier(p) {
  selectedPt = p;
  for (const key of ['code', 'name', 'pinyin', 'meridian', 'location']) {
    $('#' + key).textContent = p[key];
  }
  const mColor = channelColors[p.meridian] || '#6ef2de';
  $('#meridian').style.borderColor = mColor + '66';
  $('#meridian').style.color = mColor;

  const meta = channelMeta[p.meridian] || { element: '经穴', shichen: '' };
  if ($('#elementBadge')) $('#elementBadge').textContent = meta.element;
  if ($('#bilateralBadge')) $('#bilateralBadge').textContent = p.bilateral ? '左右双穴' : '正中单穴';

  const spEl = $('#specialBadge');
  if (spEl) {
    spEl.hidden = !p.specialTag;
    if (p.specialTag) spEl.textContent = p.specialTag;
  }

  $('#modelStatus').textContent = p.important ? '★ 重点选录穴位' : p.modeled ? '● 3D 空间点位' : '○ 仅目录索引';
  $('#modelStatus').classList.toggle('important', p.important);

  $('#focus').disabled = !p.modeled;
  $('#focus').innerHTML = p.modeled
    ? '<span>聚焦此穴位 · 光针特写</span><span class="focus-arrow">↗</span>'
    : '<span>此穴位暂未配置三维坐标</span>';

  $('#tip').textContent = p.modeled
    ? p.bilateral
      ? '成对分布于人体左右两侧。可切换顶部「观察侧」或点击带 ↗ 的体表基准标签联动寻穴。'
      : '位于躯干或头面正中线（任督二脉）。场景已叠加脊柱/正中骨度虚线轴辅助折量。'
    : '当前收录标准国际编码与所属经脉顺序。点击带「3D」标记的穴位可在三维人体上查看。';

  const loc = getLocatingMethod(p.code);
  if (loc && loc.modeled) {
    $('#locSourceTag').textContent = '人纪 · 骨度参照';
    $('#locPostureRow').hidden = false;
    $('#locPosture').textContent = loc.posture;
    $('#locStandard').textContent = loc.locate;
    $('#locRenji').textContent = loc.renji;
    $('#locCaution').hidden = !loc.caution;
    if (loc.caution) $('#locCautionText').textContent = loc.caution;
  } else if (loc) {
    $('#locSourceTag').textContent = '经脉寻穴基准';
    $('#locPostureRow').hidden = true;
    $('#locStandard').textContent = loc.locate;
    $('#locRenji').textContent = loc.renji;
    $('#locCaution').hidden = true;
  }
  if ($('#replayGuide')) $('#replayGuide').disabled = !p.modeled;

  const c = channels.find((ch) => ch.name === p.meridian);
  $('#routeInfo').textContent = c ? `循行方向：${c.route}` : '不归属于十四经脉的经验选录奇穴。';
  if ($('#shichenDetail')) {
    $('#shichenDetail').innerHTML = `<span>子午流注：<b>${meta.shichen}</b></span><span>属性：<b>${meta.element}</b></span>`;
  }
  $('#channelTotal').textContent = c
    ? `本经 ${c.names.length} 穴 · 3D ${modeledAcupoints.filter((x) => x.meridian === c.name).length} 穴`
    : '经外奇穴 · 选录 2 穴';

  const sib = getSiblings();
  const i = sib.findIndex((x) => x.id === p.id);
  $('#neighborIndex').textContent = `${i + 1} / ${sib.length}`;
  if ($('#meridianProgress i')) {
    const pct = sib.length > 0 ? Math.max(8, ((i + 1) / sib.length) * 100) : 100;
    $('#meridianProgress i').style.width = `${pct.toFixed(1)}%`;
  }
  $('#previous').disabled = i <= 0;
  $('#next').disabled = i < 0 || i === sib.length - 1;
  $('#nearby').innerHTML = sib
    .slice(Math.max(0, i - 3), i + 4)
    .map((x) => `<button data-id="${x.id}" class="${x.id === p.id ? 'active' : ''}">${x.name}<small>${x.code}</small></button>`)
    .join('');
  $('#nearby')
    .querySelectorAll('button')
    .forEach((b) => (b.onclick = () => atlas?.selectPoint(+b.dataset.id, { focus: true })));

  $$('#effectExamples button').forEach((b) => b.classList.toggle('active', b.dataset.code === p.code));

  const info = associations[p.code];
  const symText = symptomKeywords[p.code] ? `常见检索词：${symptomKeywords[p.code]}` : '';
  $('#effectSummary').textContent = info
    ? info.note + (symText ? `（${symText}）` : '')
    : symText || '此穴位暂未收录可视化部位关联，当前不绘制三维流光连线。';
  $('#effectKind').textContent = info ? info.kind : '传统选录';
  $('#effectTargets').textContent = info ? '关联区域：' + info.targets.map((t) => t[0]).join(' · ') : '暂未配置区域连线';
  $('#effectSource').hidden = !info;
  if (info) $('#effectSource').href = info.source;
  $('#pauseEffects').disabled = !info;
  $('#fitEffects').disabled = !info;

  syncFavUI();
  renderPointList();
  const activeRow = $('#list .point-row.active');
  if (activeRow) activeRow.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  syncUrlParams();
}

// 初始化静态筛选与参考面板
$('#regions').innerHTML = ['全部', '头颈', '躯干', '背部', '上肢', '手部', '下肢', '足部']
  .map((r) => `<button class="${r === '全部' ? 'active' : ''}">${r}</button>`)
  .join('');

$('#meridianPills').innerHTML =
  `<button data-channel="全部" class="active" title="全部十四经脉与奇穴">全部</button>` +
  channels
    .map(
      (c) =>
        `<button data-channel="${c.name}" title="${c.name} · ${c.route}"><i style="background:${c.color}"></i>${channelMeta[c.name]?.short || c.code}</button>`
    )
    .join('') +
  `<button data-channel="经外奇穴" title="经外奇穴"><i style="background:${channelColors['经外奇穴']}"></i>奇穴</button>`;

if ($('#immMeridian')) {
  $('#immMeridian').innerHTML =
    `<option value="全部">全部十四经脉</option>` +
    channels.map((c) => `<option value="${c.name}">${c.name}</option>`).join('') +
    `<option value="经外奇穴">经外奇穴</option>`;
}

$('#effectExamples').innerHTML = ['LI4', 'PC6', 'ST36', 'GB20', 'CV12', 'BL40', 'LU7', 'LR3']
  .map((code) => `<button data-code="${code}">${acupointsByCode[code].name}</button>`)
  .join('');

if ($('#comboPills')) {
  $('#comboPills').innerHTML = classicCombos
    .map(
      (combo) =>
        `<button class="combo-pill" data-combo="${combo.id}" type="button">
          <b>${combo.name}</b>
          <small>${combo.subtitle}</small>
        </button>`
    )
    .join('');
}

if ($('#cunGrid')) {
  $('#cunGrid').innerHTML = cunReference
    .map(
      (item) => `<div class="cun-item">
        <div class="cun-item-head"><span>${item.label}</span><b>${item.value}</b></div>
        <small>${item.note}</small>
      </div>`
    )
    .join('');
}

$('#summaryCounts').textContent = `${modeledAcupoints.length} 个三维定位与取穴法 · 支持症状反查与实测`;
$('#footerCount').textContent = `收录 361 正经穴 + 2 奇穴 · ${modeledAcupoints.length} 个 3D 空间点位`;
syncFavUI();

// 启动共享 3D 经穴引擎
const atlas = mountAcupointAtlas($('#canvas'), {
  point: initialPoint.code,
  material: initialMaterial,
  focusOnInit: Boolean(requestedCode && modeledByCode[requestedCode]),
  shichenBranchIdx: activeShichen.branchIdx,
  filter: { favoritesSet },
  overlays: {
    leaderSvgEl: $('#leaderLines'),
    labelsEl: $('#labels'),
    effectLabelsEl: $('#effectLabels'),
    guideLabelsEl: $('#guideLabels'),
    pinLocCardEl: $('#pinLocCard'),
    pinLocPointEl: $('#pinLocPoint'),
    pinLocPostureEl: $('#pinLocPosture'),
    pinLocFormulaEl: $('#pinLocFormula'),
    pinLocTipEl: $('#pinLocTip'),
    hoverTipEl: $('#hoverTip'),
  },
  onSelect(pt) {
    renderDossier(pt);
  },
  onViewChange(view) {
    $$('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  },
  onMaterialChange(mode) {
    currentMaterial = mode;
    $$('#materialSwitch button').forEach((b) => b.classList.toggle('active', b.dataset.mat === mode));
    $$('[data-imm-mat]').forEach((b) => b.classList.toggle('active', b.dataset.immMat === mode));
    syncUrlParams();
  },
  onAutoRotateChange(active) {
    autoRotate = active;
    $('#rotate').classList.toggle('active', active);
  },
  onTourChange(status) {
    const label = status.active ? `⏸ 漫游中 ${status.index}/${status.total}` : '▶ 循经漫游';
    if ($('#tourBtn')) {
      $('#tourBtn').textContent = label;
      $('#tourBtn').classList.toggle('active', status.active);
    }
    if ($('#immTourBtn')) {
      $('#immTourBtn').textContent = status.active ? '⏸ 停止漫游' : '▶ 循经漫游';
      $('#immTourBtn').classList.toggle('active', status.active);
    }
    if ($('#immTourStatus')) {
      $('#immTourStatus').hidden = !status.active;
      if (status.active && status.point) {
        $('#immTourStatus').textContent = `${channelMeta[status.meridian]?.short || status.meridian} · ${status.index}/${status.total} · ${status.point.name}`;
      }
    }
  },
  onQuizAttempt({ point, approxCun, grade }) {
    if (grade === 'perfect') {
      quizScore += 100;
      quizStreak += 1;
    } else if (grade === 'close') {
      quizScore += 60;
      quizStreak += 1;
    } else {
      quizStreak = 0;
    }
    if ($('#quizStats')) $('#quizStats').textContent = `得分 ${quizScore} · 连胜 ${quizStreak}`;
    if ($('#quizNextBtn')) $('#quizNextBtn').textContent = '下一题 →';
    const resEl = $('#quizResult');
    if (resEl) {
      resEl.hidden = false;
      resEl.dataset.grade = grade;
      const loc = getLocatingMethod(point.code);
      const verdict =
        grade === 'perfect'
          ? `🎯 正中穴位！误差约 ${approxCun} 寸 (+100分)`
          : grade === 'close'
            ? `✦ 邻近得气！误差约 ${approxCun} 寸 (+60分)`
            : `↺ 偏差约 ${approxCun} 寸 · 已标出纠偏虚线与真穴标尺`;
      resEl.innerHTML = `<strong>${verdict}</strong><span>要诀：${loc?.renji || point.location}</span>`;
    }
  },
  onError(err) {
    console.error(err);
    $('#error').hidden = false;
  },
});

// 经典配穴组合切换
function setActiveCombo(comboId) {
  activeComboId = comboId;
  const combo = classicCombos.find((c) => c.id === comboId) || null;
  $$('#comboPills .combo-pill').forEach((b) => b.classList.toggle('active', b.dataset.combo === comboId));
  if ($('#clearComboBtn')) $('#clearComboBtn').hidden = !combo;
  const noteEl = $('#comboNote');
  if (noteEl) {
    noteEl.hidden = !combo;
    if (combo) {
      const pointButtons = combo.codes
        .map((code) => `<button class="combo-jump" data-code="${code}" type="button">${acupointsByCode[code]?.name || code} ${code}</button>`)
        .join('');
      noteEl.innerHTML = `<div class="combo-jumps">${pointButtons}</div><p>${combo.note}</p>`;
      noteEl.querySelectorAll('.combo-jump').forEach((btn) => {
        btn.onclick = () => atlas.selectPoint(btn.dataset.code, { focus: true });
      });
    }
  }
  if (combo) {
    if (channelFilter !== '全部' || region !== '全部' || scope === 'favorites') {
      channelFilter = '全部';
      region = '全部';
      if (scope === 'favorites') {
        scope = 'model';
        $$('#scope button').forEach((x) => x.classList.toggle('active', x.dataset.scope === 'model'));
      }
      $('#regions').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.textContent === '全部'));
      atlas.setFilter({ channel: '全部', region: '全部', scope });
    }
    atlas.setComboCodes(combo.codes);
    const firstPt = modeledByCode[combo.codes[0]];
    if (firstPt) {
      atlas.selectPoint(firstPt.code, { focus: false });
      const prefersBack = combo.codes.every((c) => modeledByCode[c]?.view === 'back');
      atlas.setView(prefersBack ? 'back' : 'front');
    }
  } else {
    atlas.setComboCodes([]);
  }
  syncMeridianPills();
}

$$('#comboPills .combo-pill').forEach((btn) => {
  btn.onclick = () => {
    const id = btn.dataset.combo;
    setActiveCombo(activeComboId === id ? null : id);
  };
});
if ($('#clearComboBtn')) $('#clearComboBtn').onclick = () => setActiveCombo(null);

// 右侧档案双分页切换
$$('.dossier-tabs button').forEach((tabBtn) => {
  tabBtn.onclick = () => {
    const target = tabBtn.dataset.dtab;
    $$('.dossier-tabs button').forEach((b) => {
      const active = b === tabBtn;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    if ($('#dtabLocate')) $('#dtabLocate').hidden = target !== 'locate';
    if ($('#dtabFlow')) $('#dtabFlow').hidden = target !== 'flow';
  };
});

// 穴位收藏按钮
if ($('#favPointBtn')) {
  $('#favPointBtn').onclick = () => {
    if (!selectedPt) return;
    if (favoritesSet.has(selectedPt.code)) favoritesSet.delete(selectedPt.code);
    else favoritesSet.add(selectedPt.code);
    saveFavorites(favoritesSet);
    atlas.setFilter({ favoritesSet });
    syncFavUI();
    renderPointList();
  };
}

// 循经漫游触发
function toggleMeridianTour() {
  if (atlas.isTourActive()) {
    atlas.stopTour();
    return;
  }
  if (quizActive) setQuizMode(false);
  if ($('#showGuide') && !$('#showGuide').checked) {
    $('#showGuide').checked = true;
    atlas.setShowGuide(true);
  }
  const targetMeridian = channelFilter !== '全部' ? channelFilter : selectedPt?.meridian || '手太阴肺经';
  atlas.startTour(targetMeridian, 3900);
}
if ($('#tourBtn')) $('#tourBtn').onclick = toggleMeridianTour;
if ($('#immTourBtn')) $('#immTourBtn').onclick = toggleMeridianTour;

// 3D 寻穴实测模式
function buildQuizDeck() {
  const shuffle = (arr) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const keyPts = shuffle(modeledAcupoints.filter((p) => p.important));
  const restPts = shuffle(modeledAcupoints.filter((p) => !p.important));
  return [...keyPts, ...restPts];
}

function nextQuizQuestion() {
  if (!quizDeck.length) quizDeck = buildQuizDeck();
  quizCurrentPt = quizDeck.shift();
  if (!quizCurrentPt) return;
  if ($('#quizPrompt')) {
    $('#quizPrompt').innerHTML = `请在三维人体上点击定位：<b>${quizCurrentPt.name}</b> <small>${quizCurrentPt.code}</small> · <span>${quizCurrentPt.meridian}（${quizCurrentPt.region}）</span>`;
  }
  if ($('#quizHintText')) $('#quizHintText').hidden = true;
  if ($('#quizResult')) $('#quizResult').hidden = true;
  if ($('#quizNextBtn')) $('#quizNextBtn').textContent = '跳过 →';
  atlas.startQuizQuestion(quizCurrentPt.code);
}

function setQuizMode(enable) {
  quizActive = Boolean(enable);
  document.body.classList.toggle('quiz-active', quizActive);
  if ($('#quizToggleBtn')) {
    $('#quizToggleBtn').setAttribute('aria-pressed', String(quizActive));
    $('#quizToggleBtn').classList.toggle('active', quizActive);
  }
  if ($('#quizPanel')) $('#quizPanel').hidden = !quizActive;

  if (quizActive) {
    atlas.stopTour();
    setActiveCombo(null);
    // Reset restrictive filters so all 3D points are candidate targets without spoilers
    if (scope !== 'model' || channelFilter !== '全部' || region !== '全部' || query !== '') {
      scope = 'model';
      channelFilter = '全部';
      region = '全部';
      query = '';
      $('#search').value = '';
      $$('#scope button').forEach((x) => x.classList.toggle('active', x.dataset.scope === 'model'));
      $('#regionSection').hidden = false;
      $('#regions').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.textContent === '全部'));
      atlas.setFilter({ scope, channel: '全部', region: '全部', query: '' });
      renderPointList();
    }
    if (!quizDeck.length) quizDeck = buildQuizDeck();
    nextQuizQuestion();
  } else {
    atlas.clearQuiz();
  }
}

if ($('#quizToggleBtn')) $('#quizToggleBtn').onclick = () => setQuizMode(!quizActive);
if ($('#quizCloseBtn')) $('#quizCloseBtn').onclick = () => setQuizMode(false);
if ($('#quizNextBtn')) $('#quizNextBtn').onclick = () => nextQuizQuestion();
if ($('#quizHintBtn')) {
  $('#quizHintBtn').onclick = () => {
    if (!quizCurrentPt || !$('#quizHintText')) return;
    const loc = getLocatingMethod(quizCurrentPt.code);
    $('#quizHintText').hidden = !$('#quizHintText').hidden;
    $('#quizHintText').textContent = loc
      ? `体位：${loc.posture} ｜ 骨度线索：${loc.locate}`
      : `部位线索：${quizCurrentPt.location}`;
  };
}

// UI 事件绑定
if ($('#shichenBtn')) {
  $('#shichenBtn').onclick = () => {
    channelFilter = activeShichen.meridian;
    atlas.setFilter({ channel: channelFilter });
    const first = modeledAcupoints.find((p) => p.meridian === activeShichen.meridian);
    if (first) atlas.selectPoint(first.id, { focus: true });
    else renderPointList();
  };
}

$('#regions').querySelectorAll('button').forEach((b) => {
  b.onclick = () => {
    region = b.textContent;
    $('#regions').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
    atlas.setFilter({ region });
    renderPointList();
    if (region === '背部') atlas.setView('back');
    else if (region === '头颈') atlas.setView('head');
    else if (region === '足部') atlas.setView('foot');
    else if (region === '手部') atlas.setView('hand');
    else atlas.setView('front');
  };
});

function applyChannelSelection(nextChannel) {
  channelFilter = nextChannel;
  atlas.setFilter({ channel: channelFilter });
  renderPointList();
  if (channelFilter !== '全部') {
    const first = modeledAcupoints.find((p) => p.meridian === channelFilter);
    if (first && selectedPt?.meridian !== channelFilter) {
      atlas.selectPoint(first.id, { focus: false });
      const backMeridian = first.view === 'back';
      atlas.setView(backMeridian ? 'back' : 'front');
    }
  }
}

$('#meridianPills').querySelectorAll('button').forEach((b) => {
  b.onclick = () => applyChannelSelection(b.dataset.channel);
});

if ($('#immMeridian')) {
  $('#immMeridian').onchange = (e) => applyChannelSelection(e.target.value);
}

$('#search').oninput = (e) => {
  query = e.target.value.trim();
  atlas.setFilter({ query });
  renderPointList();
};

$('#scope').querySelectorAll('button').forEach((b) => {
  b.onclick = () => {
    scope = b.dataset.scope;
    $('#scope').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
    $('#regionSection').hidden = scope === 'catalog';
    atlas.setFilter({ scope, favoritesSet });
    renderDossier(selectedPt);
  };
});

$('#clear').onclick = () => {
  region = '全部';
  query = '';
  channelFilter = '全部';
  $('#search').value = '';
  setActiveCombo(null);
  if (scope === 'favorites') {
    scope = 'model';
    $$('#scope button').forEach((x) => x.classList.toggle('active', x.dataset.scope === 'model'));
    $('#regionSection').hidden = false;
  }
  $('#regions').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.textContent === '全部'));
  atlas.setFilter({ scope, region, query, channel: channelFilter });
  renderPointList();
  atlas.setView('front');
};

$('#previous').onclick = () => {
  const sib = getSiblings();
  const i = sib.findIndex((p) => p.id === selectedPt.id);
  if (i > 0) atlas.selectPoint(sib[i - 1].id, { focus: true });
};

$('#next').onclick = () => {
  const sib = getSiblings();
  const i = sib.findIndex((p) => p.id === selectedPt.id);
  if (i >= 0 && i < sib.length - 1) atlas.selectPoint(sib[i + 1].id, { focus: true });
};

$('#sideChoice').onchange = () => atlas.setSide(Number($('#sideChoice').value));
$('#effectExamples').querySelectorAll('button').forEach((b) => {
  b.onclick = () => {
    $('#clear').click();
    atlas.selectPoint(b.dataset.code, { focus: true });
  };
});

$('#showEffects').onchange = () => atlas.setShowEffects($('#showEffects').checked);
$('#pauseEffects').onclick = () => {
  effectPaused = !effectPaused;
  atlas.setEffectPaused(effectPaused);
  $('#pauseEffects').textContent = effectPaused ? '继续流动' : '暂停流动';
};
$('#fitEffects').onclick = () => atlas.frameEffects();

const triggerGuideReplay = () => {
  if ($('#showGuide') && !$('#showGuide').checked) $('#showGuide').checked = true;
  atlas.replayGuide();
};
if ($('#showGuide')) $('#showGuide').onchange = () => atlas.setShowGuide($('#showGuide').checked);
if ($('#replayGuide')) $('#replayGuide').onclick = triggerGuideReplay;
if ($('#cardReplayGuide')) $('#cardReplayGuide').onclick = triggerGuideReplay;

if ($('#sharePoint')) {
  $('#sharePoint').onclick = async () => {
    syncUrlParams();
    try {
      await navigator.clipboard.writeText(location.href);
      $('#sharePoint').textContent = '✓ 已复制';
      $('#sharePoint').classList.add('copied');
      setTimeout(() => {
        $('#sharePoint').textContent = '🔗';
        $('#sharePoint').classList.remove('copied');
      }, 1600);
    } catch {
      prompt('复制下方链接即可直达当前穴位：', location.href);
    }
  };
}

$$('[data-view]').forEach((b) => (b.onclick = () => atlas.setView(b.dataset.view)));
$$('#materialSwitch button').forEach((b) => (b.onclick = () => atlas.setBodyMaterial(b.dataset.mat)));
$$('[data-imm-mat]').forEach((b) => (b.onclick = () => atlas.setBodyMaterial(b.dataset.immMat)));
$('#reset').onclick = () => atlas.setView('front');
$('#plus').onclick = () => atlas.zoom(0.78);
$('#minus').onclick = () => atlas.zoom(1.25);
$('#rotate').onclick = () => atlas.setAutoRotate(!autoRotate);
if ($('#showLabels')) $('#showLabels').onchange = () => atlas.setShowLabels($('#showLabels').checked);
if ($('#showLines')) $('#showLines').onchange = () => atlas.setShowLines($('#showLines').checked);
if ($('#showWire')) $('#showWire').onchange = (e) => atlas.setShowWire(e.target.checked);
$('#focus').onclick = () => atlas.focusPoint();

const immersiveButton = $('#immersive');
const setImmersive = (value) => {
  const nextVal = Boolean(value);
  document.body.classList.toggle('immersive', nextVal);
  if ($('#immersiveDock')) $('#immersiveDock').hidden = !nextVal;
  if (immersiveButton) {
    immersiveButton.setAttribute('aria-pressed', String(nextVal));
    immersiveButton.textContent = nextVal ? '↙ 退出沉浸' : '⛶ 沉浸探索';
  }
};

if (immersiveButton) {
  immersiveButton.onclick = () => setImmersive(!document.body.classList.contains('immersive'));
}
if ($('#immExitBtn')) {
  $('#immExitBtn').onclick = () => setImmersive(false);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (quizActive) setQuizMode(false);
    else if (document.body.classList.contains('immersive')) setImmersive(false);
  }
  if (document.activeElement === $('#search')) return;
  if (e.key === '/') {
    e.preventDefault();
    $('#search').focus();
  } else if (e.key === 'ArrowLeft') {
    $('#previous').click();
  } else if (e.key === 'ArrowRight') {
    $('#next').click();
  }
});
