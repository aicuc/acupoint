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
  getCurrentShichenMeridian,
  getLocatingMethod,
  searchAcupoints,
} from './data/index.js';
import { mountAcupointAtlas, MATERIAL_MODES } from './scene/atlas-scene.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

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

function getSiblings() {
  return acupoints
    .filter((p) => p.meridian === selectedPt.meridian && (scope === 'catalog' || p.modeled))
    .sort((a, b) => a.order - b.order);
}

function syncMeridianPills() {
  $$('#meridianPills button').forEach((b) => {
    b.classList.toggle('active', b.dataset.channel === channelFilter);
  });
  if ($('#channelBadgeMini')) {
    $('#channelBadgeMini').textContent =
      channelFilter === '全部' ? '全部' : channelMeta[channelFilter]?.short || channelFilter;
  }
  const filterBadge = $('#activeFilterBadge');
  if (filterBadge) {
    const parts = [];
    if (channelFilter !== '全部') parts.push(channelMeta[channelFilter]?.short || channelFilter);
    if (region !== '全部' && scope === 'model') parts.push(region);
    if (query) parts.push(`“${query}”`);
    filterBadge.hidden = parts.length === 0;
    filterBadge.textContent = '筛选：' + parts.join(' · ');
  }
}

function renderPointList() {
  const filtered = searchAcupoints(query, {
    meridian: channelFilter,
    region,
    modeledOnly: scope !== 'catalog',
  }).sort((a, b) => (a.meridian === b.meridian ? a.order - b.order : 0));

  const modeledCount = filtered.filter((p) => p.modeled).length;
  $('#count').textContent = `共 ${filtered.length} 穴`;
  $('#stageCount').textContent = `${modeledCount} 个 3D 穴位`;

  $('#list').innerHTML = filtered.length
    ? filtered
        .map(
          (p) => `<button class="point-row ${p.id === selectedPt.id ? 'active' : ''}" data-id="${p.id}">
            <span>
              <b>
                <i class="row-dot" style="background:${channelColors[p.meridian]};color:${channelColors[p.meridian]}"></i>
                ${p.name}
                ${p.important ? '<i class="key-badge">重点</i>' : ''}
                ${associations[p.code] ? '<i class="fx-badge">流光</i>' : ''}
              </b>
              <small>${p.meridian} · ${p.modeled ? p.region + ' · 3D' : '仅目录'}</small>
            </span>
            <span>${p.code}</span>
          </button>`
        )
        .join('')
    : '<p class="muted" style="padding:14px 4px">没有匹配的穴位。试试重置筛选，或切换至「完整目录」。</p>';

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
    $('#channelSummary').textContent = '收录十四经脉 361 穴与 2 奇穴，点击矩阵切换单经探穴。';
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
      ? '成对分布于人体左右两侧。可切换顶部「观察侧」或拖动模型，观察经脉光路与体表标志。'
      : '位于躯干或头面正中线（任督二脉）。结合正面或背面视角，可清晰追踪经脉上下贯通关系。'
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
  $('#effectSummary').textContent = info ? info.note : '此穴位暂未收录可视化部位关联，当前不绘制三维流光连线。';
  $('#effectKind').textContent = info ? info.kind : '暂无关联';
  $('#effectTargets').textContent = info ? '关联区域：' + info.targets.map((t) => t[0]).join(' · ') : '暂未配置区域连线';
  $('#effectSource').hidden = !info;
  if (info) $('#effectSource').href = info.source;
  $('#pauseEffects').disabled = !info;
  $('#fitEffects').disabled = !info;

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
    .map((c) => `<button data-channel="${c.name}" title="${c.name} · ${c.route}"><i style="background:${c.color}"></i>${channelMeta[c.name]?.short || c.code}</button>`)
    .join('') +
  `<button data-channel="经外奇穴" title="经外奇穴"><i style="background:${channelColors['经外奇穴']}"></i>奇穴</button>`;

$('#effectExamples').innerHTML = ['LI4', 'PC6', 'ST36', 'GB20', 'CV12', 'BL40', 'LU7', 'LR3']
  .map((code) => `<button data-code="${code}">${acupointsByCode[code].name}</button>`)
  .join('');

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

$('#summaryCounts').textContent = `${modeledAcupoints.length} 个三维定位与取穴法 · ${modeledAcupoints.filter((p) => associations[p.code]).length} 个流光`;
$('#footerCount').textContent = `收录 361 正经穴 + 2 奇穴 · ${modeledAcupoints.length} 个 3D 空间点位`;

// 启动共享 3D 经穴引擎
const atlas = mountAcupointAtlas($('#canvas'), {
  point: initialPoint.code,
  material: initialMaterial,
  focusOnInit: Boolean(requestedCode && modeledByCode[requestedCode]),
  shichenBranchIdx: activeShichen.branchIdx,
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
    syncUrlParams();
  },
  onAutoRotateChange(active) {
    autoRotate = active;
    $('#rotate').classList.toggle('active', active);
  },
  onError(err) {
    console.error(err);
    $('#error').hidden = false;
  },
});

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

$('#meridianPills').querySelectorAll('button').forEach((b) => {
  b.onclick = () => {
    channelFilter = b.dataset.channel;
    atlas.setFilter({ channel: channelFilter });
    renderPointList();
  };
});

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
    atlas.setFilter({ scope });
    renderDossier(selectedPt);
  };
});

$('#clear').onclick = () => {
  region = '全部';
  query = '';
  channelFilter = '全部';
  $('#search').value = '';
  $('#regions').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.textContent === '全部'));
  atlas.setFilter({ region, query, channel: channelFilter });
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
$('#reset').onclick = () => atlas.setView('front');
$('#plus').onclick = () => atlas.zoom(0.78);
$('#minus').onclick = () => atlas.zoom(1.25);
$('#rotate').onclick = () => atlas.setAutoRotate(!autoRotate);
if ($('#showLabels')) $('#showLabels').onchange = () => atlas.setShowLabels($('#showLabels').checked);
if ($('#showLines')) $('#showLines').onchange = () => atlas.setShowLines($('#showLines').checked);
if ($('#showWire')) $('#showWire').onchange = (e) => atlas.setShowWire(e.target.checked);
$('#focus').onclick = () => atlas.focusPoint();

const immersiveButton = $('#immersive');
if (immersiveButton) {
  const setImmersive = (value) => {
    document.body.classList.toggle('immersive', value);
    immersiveButton.setAttribute('aria-pressed', String(value));
    immersiveButton.textContent = value ? '↙ 退出沉浸' : '⛶ 沉浸探索';
  };
  immersiveButton.onclick = () => setImmersive(!document.body.classList.contains('immersive'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setImmersive(false);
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
}
