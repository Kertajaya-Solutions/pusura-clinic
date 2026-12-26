// Sura, the little shark: one set of shapes and poses, shared by the website and the sketch sheet.
// Colours are the logo's, set as --sura-* tokens. Rules for where Sura may appear: design.md.
export type Pose = 'greet' | 'point' | 'cheer' | 'wait' | 'listen';

const line = 'stroke:var(--sura-line);stroke-width:6;stroke-linejoin:round;stroke-linecap:round';
const path = (d: string, fill = 'none') => `<path d="${d}" style="fill:${fill};${line}"/>`;
const dot = (x: number, y: number, rx: number, ry: number, fill: string) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" style="fill:${fill}"/>`;

const CYAN = 'var(--sura-cyan)', WHITE = 'var(--sura-white)', LINE = 'var(--sura-line)';
// Fins are open paths that start and end on the body outline: the fill covers it, so they join cleanly.
const FINS = {
  low: ['M38 99 C22 104 10 118 10 136 C24 138 36 134 37 128', 'M162 99 C178 104 190 118 190 136 C176 138 164 134 163 128'],
  raised: ['M41 139 C16 124 8 96 10 68 C26 74 34 90 38 101', 'M159 139 C184 124 192 96 190 68 C174 74 166 90 162 101'],
  out: 'M163 103 C176 98 188 100 198 108 C188 120 174 130 160 136',
};

// `cross` draws the clinic's own logo cross on the belly, cut from the logo file. Pass no logo for small sizes.
// `soft` is the large-size drawing: thinner outline, rounder eyes, lighter gills, a little shine.
export function sura(pose: Pose, { logo, cross = true, soft = false }: { logo?: string; cross?: boolean; soft?: boolean } = {}) {
  const [lowL, lowR] = FINS.low, [upL, upR] = FINS.raised;
  const left = pose === 'cheer' ? upL : lowL;
  const right = pose === 'greet' || pose === 'cheer' ? upR : pose === 'point' ? FINS.out : lowR;
  const happy = pose === 'cheer';
  const eyes = [78, 122].map((x) => happy ? path(`M${x - 9} 85 Q${x} 72 ${x + 9} 85`)
    : pose === 'wait' ? path(`M${x - 9} 80 Q${x} 89 ${x + 9} 80`)
    : soft ? dot(x, 82, 10, 12, LINE) + dot(x + 3.5, 77, 4, 4, WHITE) + dot(x - 3, 87, 2, 2, WHITE)
    : dot(x, 81, 7, 8, LINE) + dot(x + 2.5, 78, 2.5, 2.5, WHITE)).join('');
  const gills = soft ? ['M46 80 Q51 88 47 96', 'M154 80 Q149 88 153 96'] : ['M47 72 Q54 82 48 93', 'M57 66 Q64 76 58 87', 'M153 72 Q146 82 152 93', 'M143 66 Q136 76 142 87'];
  // a stethoscope chest piece on the belly; the tube leaves the picture, so nobody else is drawn
  const listen = pose === 'listen'
    ? '<path d="M128 142 C160 140 168 104 214 92" style="fill:none;stroke:var(--color-ink);stroke-width:5;stroke-linecap:round"/><circle cx="122" cy="143" r="13" style="fill:var(--color-paper-3);stroke:var(--color-ink);stroke-width:5"/><circle cx="122" cy="143" r="4" style="fill:var(--color-ink)"/>'
    : '';
  const drawing = path('M138 160 C156 160 170 152 178 140 Q186 128 197 126 Q198 146 185 162 Q200 176 198 196 Q184 194 172 184 C160 178 148 178 132 178', CYAN)
    + path('M70 40 L103 5 Q112 -2 114 9 L128 40', CYAN)
    + path('M100 30 C145 30 165 75 165 116 C165 160 136 182 100 182 C64 182 35 160 35 116 C35 75 55 30 100 30 Z', CYAN)
    + path('M100 112 C130 112 146 130 146 148 C146 168 126 179 100 179 C74 179 54 168 54 148 C54 130 70 112 100 112 Z', WHITE)
    + (logo && cross ? `<svg x="79" y="124" width="42" height="42" viewBox="13.5 9.8 64 64"><image href="${logo}" width="350" height="80"/></svg>` : '')
    + path(left, CYAN) + path(right, CYAN)
    + (soft ? '<path d="M64 62 Q76 42 98 39" style="fill:none;stroke:var(--sura-white);stroke-width:9;stroke-linecap:round;opacity:.55"/>' : '')
    + gills.map((d) => path(d)).join('')
    + eyes
    + dot(58, 103, 8, 5, 'var(--sura-magenta)') + dot(142, 103, 8, 5, 'var(--sura-magenta)')
    + (happy ? path('M84 96 Q100 122 116 96 Z', LINE) : pose === 'wait' ? path('M91 102 Q100 107 109 102') : path('M86 98 Q100 110 114 98'))
    + (happy ? dot(34, 40, 5, 5, 'var(--sura-orange)') + dot(54, 18, 5, 5, 'var(--sura-magenta)') + dot(150, 20, 5, 5, 'var(--sura-green)') + dot(170, 42, 5, 5, 'var(--sura-orange)') : '')
    + listen;
  return soft ? drawing.replaceAll('stroke-width:6;', 'stroke-width:3.5;') : drawing;
}
