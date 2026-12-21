import { pluginService } from '../services/pluginService';

export type AtlasStampCategory = 'nature' | 'civilization';

export interface AtlasStampPath {
  d: string;
  fill?: 'land' | 'accent' | 'stroke' | 'none';
  strokeWidth?: number;
  closed?: boolean;
}

export interface AtlasStampDef {
  id: string;
  category: AtlasStampCategory;
  labelKey: string;
  defaultScale: number;
  viewBox: number;
  paths: AtlasStampPath[];
}

export interface AtlasPaletteColors {
  id: string;
  ocean: string;
  shallow: string;
  shelfStroke: string;
  coastStroke: string;
  plains: string;
  forest: string;
  hills: string;
  mountain: string;
  desert: string;
  swamp: string;
  snow: string;
  river: string;
  road: string;
  stampStroke: string;
  stampFill: string;
  stampAccent: string;
  text: string;
  textHalo: string;
  grid: string;
  fogFill: string;
}

export const ATLAS_STAMP_DEFS: AtlasStampDef[] = [
  // Nature
  {
    id: 'mountain',
    category: 'nature',
    labelKey: 'wb.stampMountain',
    defaultScale: 1,
    viewBox: 32,
    paths: [
      { d: 'M 4 26 L 16 6 L 28 26 Z', fill: 'land', strokeWidth: 1.6, closed: true },
      { d: 'M 16 6 L 19 14 L 15 18 L 16 26', fill: 'none', strokeWidth: 1.2 },
    ],
  },
  {
    id: 'mountain_range',
    category: 'nature',
    labelKey: 'wb.stampMountainRange',
    defaultScale: 1.2,
    viewBox: 32,
    paths: [
      { d: 'M 2 25 L 10 11 L 17 25 Z', fill: 'land', strokeWidth: 1.4, closed: true },
      { d: 'M 14 25 L 22 9 L 30 25 Z', fill: 'land', strokeWidth: 1.4, closed: true },
      { d: 'M 8 26 L 16 7 L 24 26 Z', fill: 'land', strokeWidth: 1.6, closed: true },
      { d: 'M 16 7 L 18 15 L 15 20', fill: 'none', strokeWidth: 1.1 },
    ],
  },
  {
    id: 'volcano',
    category: 'nature',
    labelKey: 'wb.stampVolcano',
    defaultScale: 1.05,
    viewBox: 32,
    paths: [
      { d: 'M 4 26 L 12 10 L 20 10 L 28 26 Z', fill: 'land', strokeWidth: 1.6, closed: true },
      { d: 'M 12 10 Q 16 12 20 10', fill: 'accent', strokeWidth: 1.3 },
      { d: 'M 16 7 Q 18 4 21 3', fill: 'none', strokeWidth: 1.2 },
      { d: 'M 14 8 Q 12 5 10 4', fill: 'none', strokeWidth: 1.1 },
    ],
  },
  {
    id: 'hills',
    category: 'nature',
    labelKey: 'wb.stampHills',
    defaultScale: 1,
    viewBox: 32,
    paths: [
      { d: 'M 3 23 Q 11 13 19 23', fill: 'land', strokeWidth: 1.5 },
      { d: 'M 13 24 Q 21 15 29 24', fill: 'land', strokeWidth: 1.5 },
      { d: 'M 7 25 Q 15 19 23 25', fill: 'none', strokeWidth: 1.2 },
    ],
  },
  {
    id: 'conifer_forest',
    category: 'nature',
    labelKey: 'wb.stampConiferForest',
    defaultScale: 1,
    viewBox: 32,
    paths: [
      { d: 'M 16 4 L 9 15 L 13 15 L 7 24 L 25 24 L 19 15 L 23 15 Z', fill: 'land', strokeWidth: 1.5, closed: true },
      { d: 'M 16 24 L 16 28', fill: 'none', strokeWidth: 1.6 },
    ],
  },
  {
    id: 'deciduous_forest',
    category: 'nature',
    labelKey: 'wb.stampDeciduousForest',
    defaultScale: 1,
    viewBox: 32,
    paths: [
      { d: 'M 10 21 A 6 6 0 1 1 16 11 A 6 6 0 1 1 22 21 Z', fill: 'land', strokeWidth: 1.5, closed: true },
      { d: 'M 16 21 L 16 28', fill: 'none', strokeWidth: 1.6 },
    ],
  },
  {
    id: 'palm_trees',
    category: 'nature',
    labelKey: 'wb.stampPalmTrees',
    defaultScale: 0.95,
    viewBox: 32,
    paths: [
      { d: 'M 16 27 Q 15 18 17 11', fill: 'none', strokeWidth: 1.6 },
      { d: 'M 17 11 Q 10 8 6 12', fill: 'none', strokeWidth: 1.4 },
      { d: 'M 17 11 Q 23 8 27 12', fill: 'none', strokeWidth: 1.4 },
      { d: 'M 17 11 Q 13 5 10 6', fill: 'none', strokeWidth: 1.3 },
      { d: 'M 17 11 Q 21 5 24 6', fill: 'none', strokeWidth: 1.3 },
    ],
  },
  {
    id: 'cliffs',
    category: 'nature',
    labelKey: 'wb.stampCliffs',
    defaultScale: 1,
    viewBox: 32,
    paths: [
      { d: 'M 4 24 L 8 10 L 16 9 L 24 11 L 28 24', fill: 'land', strokeWidth: 1.5 },
      { d: 'M 10 11 L 11 22', fill: 'none', strokeWidth: 1.1 },
      { d: 'M 16 10 L 16 23', fill: 'none', strokeWidth: 1.1 },
      { d: 'M 22 12 L 21 22', fill: 'none', strokeWidth: 1.1 },
    ],
  },

  // Civilization
  {
    id: 'capital',
    category: 'civilization',
    labelKey: 'wb.stampCapital',
    defaultScale: 1.05,
    viewBox: 32,
    paths: [
      { d: 'M 16 4 L 19 11 L 27 11 L 21 16 L 23 24 L 16 19 L 9 24 L 11 16 L 5 11 L 13 11 Z', fill: 'accent', strokeWidth: 1.5, closed: true },
      { d: 'M 16 12 A 3 3 0 1 1 15.9 12 Z', fill: 'land', strokeWidth: 1.2 },
    ],
  },
  {
    id: 'city',
    category: 'civilization',
    labelKey: 'wb.stampCity',
    defaultScale: 1,
    viewBox: 32,
    paths: [
      { d: 'M 16 7 A 9 9 0 1 1 15.9 7 Z', fill: 'land', strokeWidth: 1.6 },
      { d: 'M 16 12 A 4 4 0 1 1 15.9 12 Z', fill: 'accent', strokeWidth: 1.3 },
    ],
  },
  {
    id: 'village',
    category: 'civilization',
    labelKey: 'wb.stampVillage',
    defaultScale: 0.9,
    viewBox: 32,
    paths: [
      { d: 'M 6 24 L 6 15 L 12 10 L 18 15 L 18 24 Z', fill: 'land', strokeWidth: 1.5, closed: true },
      { d: 'M 18 24 L 18 17 L 22 13 L 26 17 L 26 24 Z', fill: 'land', strokeWidth: 1.4, closed: true },
    ],
  },
  {
    id: 'castle',
    category: 'civilization',
    labelKey: 'wb.stampCastle',
    defaultScale: 1.05,
    viewBox: 32,
    paths: [
      { d: 'M 6 25 L 6 10 L 9 10 L 9 13 L 13 13 L 13 8 L 19 8 L 19 13 L 23 13 L 23 10 L 26 10 L 26 25 Z', fill: 'land', strokeWidth: 1.5, closed: true },
      { d: 'M 14 25 L 14 19 A 2 2 0 0 1 18 19 L 18 25', fill: 'none', strokeWidth: 1.3 },
    ],
  },
  {
    id: 'port',
    category: 'civilization',
    labelKey: 'wb.stampPort',
    defaultScale: 0.95,
    viewBox: 32,
    paths: [
      { d: 'M 16 6 L 16 24', fill: 'none', strokeWidth: 1.6 },
      { d: 'M 11 11 L 21 11', fill: 'none', strokeWidth: 1.5 },
      { d: 'M 8 18 Q 16 27 24 18', fill: 'none', strokeWidth: 1.6 },
      { d: 'M 16 4 A 2 2 0 1 1 15.9 4', fill: 'accent', strokeWidth: 1.4 },
    ],
  },
  {
    id: 'wizard_tower',
    category: 'civilization',
    labelKey: 'wb.stampWizardTower',
    defaultScale: 1,
    viewBox: 32,
    paths: [
      { d: 'M 12 26 L 13 12 L 19 12 L 20 26 Z', fill: 'land', strokeWidth: 1.5, closed: true },
      { d: 'M 10 12 L 16 3 L 22 12 Z', fill: 'accent', strokeWidth: 1.5, closed: true },
      { d: 'M 16 16 L 16 20', fill: 'none', strokeWidth: 1.3 },
    ],
  },
  {
    id: 'ruins',
    category: 'civilization',
    labelKey: 'wb.stampRuins',
    defaultScale: 0.95,
    viewBox: 32,
    paths: [
      { d: 'M 7 25 L 7 12 L 11 14 L 11 25', fill: 'land', strokeWidth: 1.5 },
      { d: 'M 15 25 L 15 16 L 19 15 L 19 25', fill: 'land', strokeWidth: 1.5 },
      { d: 'M 22 25 L 22 19 L 26 21 L 26 25', fill: 'land', strokeWidth: 1.5 },
      { d: 'M 5 25 L 27 25', fill: 'none', strokeWidth: 1.4 },
    ],
  },
  {
    id: 'camp',
    category: 'civilization',
    labelKey: 'wb.stampCamp',
    defaultScale: 0.9,
    viewBox: 32,
    paths: [
      { d: 'M 5 24 L 16 8 L 27 24 Z', fill: 'land', strokeWidth: 1.5, closed: true },
      { d: 'M 16 8 L 16 24', fill: 'none', strokeWidth: 1.2 },
      { d: 'M 13 6 L 16 8 L 19 6', fill: 'none', strokeWidth: 1.2 },
    ],
  },
  {
    id: 'pass',
    category: 'civilization',
    labelKey: 'wb.stampPass',
    defaultScale: 0.95,
    viewBox: 32,
    paths: [
      { d: 'M 4 24 L 11 10 L 14 24', fill: 'land', strokeWidth: 1.5 },
      { d: 'M 18 24 L 21 10 L 28 24', fill: 'land', strokeWidth: 1.5 },
      { d: 'M 12 26 Q 16 18 20 26', fill: 'none', strokeWidth: 1.4 },
    ],
  },
  {
    id: 'bridge',
    category: 'civilization',
    labelKey: 'wb.stampBridge',
    defaultScale: 0.95,
    viewBox: 32,
    paths: [
      { d: 'M 4 17 Q 16 12 28 17', fill: 'none', strokeWidth: 1.8 },
      { d: 'M 6 23 Q 16 16 26 23', fill: 'none', strokeWidth: 1.4 },
      { d: 'M 8 16 L 8 23 M 24 16 L 24 23', fill: 'none', strokeWidth: 1.4 },
    ],
  },
];

export const ATLAS_STAMP_MAP: Record<string, AtlasStampDef> = Object.fromEntries(
  ATLAS_STAMP_DEFS.map((s) => [s.id, s])
);

export function getAllAtlasStampDefs(): AtlasStampDef[] {
  const pluginStamps = pluginService.getActiveStamps();
  return pluginStamps.length > 0 ? [...ATLAS_STAMP_DEFS, ...pluginStamps] : ATLAS_STAMP_DEFS;
}

export function getAtlasStampDef(stampId: string): AtlasStampDef | undefined {
  return (
    ATLAS_STAMP_MAP[stampId] ?? pluginService.getActiveStamps().find((s) => s.id === stampId)
  );
}

export function drawAtlasStampOnCanvas(
  ctx: CanvasRenderingContext2D,
  stampId: string,
  x: number,
  y: number,
  scale: number,
  rotationDeg: number,
  palette: AtlasPaletteColors
): void {
  const def = getAtlasStampDef(stampId);
  if (!def || typeof Path2D === 'undefined') return;

  const half = def.viewBox / 2;
  ctx.save();
  ctx.translate(x, y);
  if (rotationDeg) ctx.rotate((rotationDeg * Math.PI) / 180);
  const s = scale * def.defaultScale;
  ctx.scale(s, s);
  ctx.translate(-half, -half);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 2;

  for (const p of def.paths) {
    const path = new Path2D(p.d);
    if (p.fill && p.fill !== 'none') {
      ctx.fillStyle =
        p.fill === 'accent'
          ? palette.stampAccent
          : p.fill === 'stroke'
          ? palette.stampStroke
          : palette.stampFill;
      ctx.fill(path);
    }
    ctx.strokeStyle = palette.stampStroke;
    ctx.lineWidth = p.strokeWidth ?? 1.5;
    ctx.stroke(path);
  }

  ctx.restore();
}

export function renderCompassRoseOnCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  palette: AtlasPaletteColors
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = palette.stampStroke;
  ctx.fillStyle = palette.stampFill;
  ctx.lineWidth = 1.4;

  // Outer ring
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  // 4 cardinal points
  const dirs = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2];
  for (let i = 0; i < dirs.length; i++) {
    ctx.save();
    ctx.rotate(dirs[i]);
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.lineTo(radius * 0.18, -radius * 0.2);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = i === 0 ? palette.stampAccent : palette.stampStroke;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.lineTo(-radius * 0.18, -radius * 0.2);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = palette.stampFill;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.font = `700 ${Math.max(10, Math.round(radius * 0.34))}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = palette.text;
  ctx.fillText('N', 0, -radius - 4);
  ctx.restore();
}

export function renderScaleBarOnCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  widthPx: number,
  label: string,
  palette: AtlasPaletteColors
): void {
  ctx.save();
  ctx.translate(x, y);
  const seg = widthPx / 4;
  const barH = 6;
  ctx.strokeStyle = palette.stampStroke;
  ctx.lineWidth = 1.2;

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? palette.stampStroke : palette.stampFill;
    ctx.fillRect(i * seg, 0, seg, barH);
    ctx.strokeRect(i * seg, 0, seg, barH);
  }

  ctx.font = '600 11px Inter, system-ui, sans-serif';
  ctx.fillStyle = palette.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(label, widthPx / 2, -4);
  ctx.restore();
}

export function buildAtlasStampSvgMarkup(
  stampId: string,
  x: number,
  y: number,
  scale: number,
  rotationDeg: number,
  palette: AtlasPaletteColors
): string {
  const def = getAtlasStampDef(stampId);
  if (!def) return '';
  const half = def.viewBox / 2;
  const s = scale * def.defaultScale;
  const paths = def.paths
    .map((p) => {
      const fill =
        !p.fill || p.fill === 'none'
          ? 'none'
          : p.fill === 'accent'
          ? palette.stampAccent
          : p.fill === 'stroke'
          ? palette.stampStroke
          : palette.stampFill;
      return `<path d="${p.d}" fill="${fill}" stroke="${palette.stampStroke}" stroke-width="${p.strokeWidth ?? 1.5}" stroke-linecap="round" stroke-linejoin="round" />`;
    })
    .join('');

  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotationDeg.toFixed(1)}) scale(${s.toFixed(2)}) translate(${-half},${-half})">${paths}</g>`;
}
