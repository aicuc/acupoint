export type BodyMaterialMode = 'jade' | 'bronze' | 'xray' | 'ivory';
export type AtlasCameraView = 'front' | 'side' | 'back' | 'head' | 'hand' | 'foot';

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
    scope?: 'model' | 'catalog';
    region?: string;
    channel?: string;
    query?: string;
  };
  onSelect?: (point: AcupointRecord, meta: { focus: boolean; guideSpec: AcupointGuideSpec | null }) => void;
  onHover?: (point: AcupointRecord | null) => void;
  onViewChange?: (view: AtlasCameraView | null) => void;
  onMaterialChange?: (mode: BodyMaterialMode) => void;
  onAutoRotateChange?: (active: boolean) => void;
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
  setAutoRotate(enabled: boolean): void;
  setShowLabels(enabled: boolean): void;
  setShowLines(enabled: boolean): void;
  setShowWire(enabled: boolean): void;
  setShowEffects(enabled: boolean): void;
  setEffectPaused(paused: boolean): void;
  setShowGuide(enabled: boolean): void;
  replayGuide(): void;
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

export function getAcupoint(codeOrQuery: string): AcupointRecord | null;
export function searchAcupoints(
  query?: string,
  options?: { meridian?: string; region?: string; modeledOnly?: boolean }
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
}

export function registerAcupointViewer(tagName?: string): string;
