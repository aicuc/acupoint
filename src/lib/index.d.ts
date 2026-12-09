export type BodyMaterialMode = 'jade' | 'bronze' | 'xray' | 'ivory';
export type AtlasCameraView = 'front' | 'side' | 'back' | 'head' | 'hand' | 'foot';
export type TherapyMode = 'none' | 'needle' | 'moxa' | 'press';

export interface ShichenDescriptor {
  branchIdx: number;
  branch: string;
  shichen: string;
  hours: string;
  organ: string;
  short: string;
  meridian: string;
  element: string;
}

export interface AcupressureBreathState {
  phase: 'inhale' | 'press' | 'exhale' | 'done';
  label: string;
  phaseProgress: number;
  phaseRemain: number;
  cycleIndex: number;
  totalCycles: number;
  totalRemain: number;
  overallProgress: number;
  completed: boolean;
}

export interface TherapyState {
  mode: TherapyMode;
  intensity: number;
  moxaPecking?: boolean;
  pressPaused?: boolean;
  deqiActive: boolean;
  breath: AcupressureBreathState | null;
}

export interface LocatingMethod {
  posture: string | null;
  locate: string;
  renji: string;
  caution?: string | null;
  modeled?: boolean;
  code?: string;
  name?: string;
}

export interface AcupointAssociation {
  kind: string;
  source: string;
  note: string;
  targets: Array<[string, [number, number, number]]>;
}

export interface AcupointRecord {
  id: number;
  code: string;
  name: string;
  pinyin: string;
  channel: string;
  meridian: string;
  order: number;
  region: string;
  bilateral: boolean;
  modeled: boolean;
  important: boolean;
  specialTag: string | null;
  pos?: [number, number, number];
  view?: string;
  location: string;
  locating: LocatingMethod | null;
  association: AcupointAssociation | null;
}

export interface ChannelDescriptor {
  code: string;
  name: string;
  color: string;
  route: string;
  names: string[];
}

export interface CunReferenceItem {
  label: string;
  value: string;
  note: string;
}

export interface ClassicCombo {
  id: string;
  name: string;
  subtitle: string;
  codes: string[];
  note: string;
}

export interface TourStatus {
  active: boolean;
  meridian?: string;
  index?: number;
  total?: number;
  point?: AcupointRecord;
}

export interface QuizAttemptResult {
  point: AcupointRecord;
  distance: number;
  approxCun: number;
  grade: 'perfect' | 'close' | 'miss';
}

export interface AcupointGuideAnchor {
  code?: string;
  landmark?: string;
  pos?: [number, number, number];
  bilateral?: boolean;
  label: string;
}

export interface AcupointGuideSpec {
  mode: 'measure' | 'span' | 'cross';
  formula: string;
  shortTip: string;
  anchors: AcupointGuideAnchor[];
  ticks: number;
}

export interface AtlasSceneOptions {
  point?: string;
  material?: BodyMaterialMode;
  side?: 1 | -1;
  view?: AtlasCameraView;
  focusOnInit?: boolean;
  shichenBranchIdx?: number;
  showLabels?: boolean;
  showLines?: boolean;
  showWire?: boolean;
  showEffects?: boolean;
  showGuide?: boolean;
  effectPaused?: boolean;
  autoRotate?: boolean;
  avoidLegendBottomLeft?: boolean;
  filter?: {
    scope?: 'model' | 'catalog' | 'favorites';
    region?: string;
    channel?: string;
    query?: string;
    favoritesSet?: Set<string> | null;
  };
  onSelect?: (point: AcupointRecord, meta: { focus: boolean; guideSpec: AcupointGuideSpec | null }) => void;
  onHover?: (point: AcupointRecord | null) => void;
  onViewChange?: (view: AtlasCameraView | null) => void;
  onMaterialChange?: (mode: BodyMaterialMode) => void;
  onAutoRotateChange?: (active: boolean) => void;
  onTourChange?: (status: TourStatus) => void;
  onQuizAttempt?: (result: QuizAttemptResult) => void;
  onTherapyChange?: (state: TherapyState) => void;
  onBreathTick?: (breath: AcupressureBreathState) => void;
  onShichenChange?: (shichen: ShichenDescriptor) => void;
  onError?: (error: unknown) => void;
}

export interface AtlasSceneHandle {
  selectPoint(codeOrId: string | number, options?: { focus?: boolean }): AcupointRecord | null;
  setView(view: AtlasCameraView): void;
  focusPoint(): void;
  frameEffects(): void;
  setBodyMaterial(mode: BodyMaterialMode): void;
  setFilter(patch: Partial<NonNullable<AtlasSceneOptions['filter']>>): void;
  setSide(side: 1 | -1): void;
  setComboCodes(codes: string[]): void;
  startTour(meridian?: string, intervalMs?: number): boolean;
  stopTour(): void;
  isTourActive(): boolean;
  startQuizQuestion(code: string): AcupointRecord | null;
  clearQuiz(): void;
  isQuizActive(): boolean;
  setAutoRotate(enabled: boolean): void;
  setShowLabels(enabled: boolean): void;
  setShowLines(enabled: boolean): void;
  setShowWire(enabled: boolean): void;
  setShowEffects(enabled: boolean): void;
  setEffectPaused(paused: boolean): void;
  setShowGuide(enabled: boolean): void;
  replayGuide(): void;
  setTherapyMode(mode: TherapyMode, options?: { intensity?: number; focus?: boolean; sound?: boolean }): TherapyState | null;
  setTherapyIntensity(value: number, options?: { sound?: boolean }): TherapyState | null;
  setMoxaPecking(enabled: boolean): TherapyState | null;
  togglePressPause(): boolean;
  resetPressTimer(): TherapyState | null;
  triggerDeqiPulse(options?: { sound?: boolean }): TherapyState | null;
  getTherapyState(): TherapyState;
  setSoundEnabled(enabled: boolean): boolean;
  isSoundEnabled(): boolean;
  setShichenBranch(
    branchIdx: number,
    options?: { highlightMeridian?: boolean; focusFirst?: boolean; lockRotation?: boolean; sound?: boolean }
  ): ShichenDescriptor;
  getShichenBranch(): ShichenDescriptor;
  zoom(factor: number): void;
  getSelected(): AcupointRecord | null;
  getMaterial(): BodyMaterialMode;
  getModeledCountVisible(): number;
  destroy(): void;
}

export const channels: ChannelDescriptor[];
export const acupoints: AcupointRecord[];
export const modeledAcupoints: AcupointRecord[];
export const acupointsByCode: Record<string, AcupointRecord>;
export const modeledByCode: Record<string, AcupointRecord>;
export const locatingMethods: Record<string, LocatingMethod>;
export const cunReference: CunReferenceItem[];
export const channelLocatingNotes: Record<string, string>;
export const associations: Record<string, AcupointAssociation>;
export const symptomKeywords: Record<string, string>;
export const classicCombos: ClassicCombo[];
export const SHICHEN_CYCLE: readonly ShichenDescriptor[];
export const THERAPY_MODES: readonly TherapyMode[];

/** Japanese (ja) localization dictionaries keyed by the source Simplified-Chinese strings / codes. */
export const meridianNamesJa: Record<string, string>;
export const regionNamesJa: Record<string, string>;
export const uiTermsJa: Record<string, string>;
export const acupointNamesJa: Record<string, string>;
export const cunReferenceJa: CunReferenceItem[];
export const channelLocatingNotesJa: Record<string, string>;
export function localizeAcupointJa(point: AcupointRecord | null): AcupointRecord | null;

export function getAcupoint(codeOrQuery: string): AcupointRecord | null;
export function getShichenByIndex(branchIdx?: number): ShichenDescriptor;
export function getCurrentShichenMeridian(date?: Date): ShichenDescriptor;
export function computeAcupressureBreathState(elapsedSec?: number, totalSec?: number): AcupressureBreathState;
export function matchAcupointRank(point: AcupointRecord, normalizedQuery: string): 0 | 1 | 2;
export function searchAcupoints(
  query?: string,
  options?: { meridian?: string; region?: string; modeledOnly?: boolean; favoritesSet?: Set<string> | null }
): AcupointRecord[];
export function getLocatingMethod(code: string): LocatingMethod | null;
export function resolveGuideSpec(point: AcupointRecord, pointsByCode: Record<string, AcupointRecord>): AcupointGuideSpec;
export function mountAcupointAtlas(container: HTMLElement, options?: AtlasSceneOptions): AtlasSceneHandle;

export class Acupoint3DAtlasElement extends HTMLElement {
  selectPoint(codeOrId: string | number, focus?: boolean): AcupointRecord | null;
  setMaterial(mode: BodyMaterialMode): void;
  setView(view: AtlasCameraView): void;
  focusPoint(): void;
  replayGuide(): void;
  setTherapyMode(mode: TherapyMode, options?: { intensity?: number; focus?: boolean; sound?: boolean }): TherapyState | null;
  setShichenBranch(
    branchIdx: number,
    options?: { highlightMeridian?: boolean; focusFirst?: boolean; lockRotation?: boolean; sound?: boolean }
  ): ShichenDescriptor | null;
}

export function registerAcupointViewer(tagName?: string): string;
