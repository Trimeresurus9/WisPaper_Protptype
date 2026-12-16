// Local color tracing for the interaction prototype. This does not call an AI model.
export type ColorLayer = { fill: string; d: string };
export type VectorDrawing = { width: number; height: number; gridWidth: number; gridHeight: number; layers: ColorLayer[] };
// Same limits as the production upload: 16 MB and 12 megapixels.
export const maxBytes = 16 * 1024 * 1024;
export const maxPixels = 12_000_000;
export type ImageProblem = 'format' | 'size' | 'dimensions' | 'decode' | 'empty';
export class ImageError extends Error {
  constructor(public reason: ImageProblem) { super(reason); }
}

export async function checkInput(file: File) {
  if (file.size > maxBytes) throw new ImageError('size');
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const png = [137,80,78,71,13,10,26,10].every((v, i) => bytes[i] === v);
  if (!png && !(bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)) throw new ImageError('format');
  // Read the pixel size before handing the file to the tool, so an oversized image is refused on the spot.
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    try { await image.decode(); } catch { throw new ImageError('decode'); }
    if (image.naturalWidth * image.naturalHeight > maxPixels) throw new ImageError('dimensions');
  } finally { URL.revokeObjectURL(url); }
}

type Bin = { key: number; rgb: number[]; n: number };
// Split a weighted color histogram on its widest channel; unlike a fixed palette,
// this keeps the actual fills of flat-color illustrations.
function splitPalette(bins: Bin[], limit: number) {
  const groups = [bins];
  while (groups.length < limit) {
    let score = 0, best = -1, channel = 0;
    groups.forEach((group, index) => {
      const weight = group.reduce((s, b) => s + b.n, 0);
      for (let c = 0; c < 3; c++) {
        let min = 255, max = 0;
        for (const b of group) { min = Math.min(min, b.rgb[c]); max = Math.max(max, b.rgb[c]); }
        const priority = (max - min) * Math.cbrt(weight);
        if (max - min >= 12 && priority > score) { score = priority; best = index; channel = c; }
      }
    });
    if (best < 0) break;
    const group = groups[best].sort((a,b) => a.rgb[channel] - b.rgb[channel]);
    const middle = group.reduce((s,b) => s + b.n, 0) / 2;
    let sum = 0, cut = 0;
    do { sum += group[cut++].n; } while (sum < middle && cut < group.length - 1);
    groups.splice(best, 1, group.slice(0,cut), group.slice(cut));
  }
  return groups;
}

export function tracePixels(data: Uint8ClampedArray, w: number, h: number, paletteSize = 8): ColorLayer[] {
  const keys = new Int32Array(w*h).fill(-1);
  const bins = new Map<number, Bin>();
  for (let i = 0; i < keys.length; i++) {
    const [r,g,b,a] = data.subarray(4*i, 4*i+4);
    if (a < 32) continue;
    const key = (r >> 3) << 10 | (g >> 3) << 5 | (b >> 3);
    const bin = bins.get(key) ?? { key, rgb: [0,0,0], n: 0 };
    bin.n++; bin.rgb[0] += r; bin.rgb[1] += g; bin.rgb[2] += b;
    bins.set(key, bin); keys[i] = key;
  }
  if (!bins.size) throw new ImageError('empty');
  for (const bin of bins.values()) bin.rgb = bin.rgb.map(v => v / bin.n);
  const groups = splitPalette([...bins.values()], paletteSize).sort((a,b) =>
    b.reduce((s,v) => s + v.n,0) - a.reduce((s,v) => s + v.n,0));
  const ids = new Map<number,number>();
  const layers = groups.map((group, index) => {
    group.forEach(b => ids.set(b.key,index));
    const n = group.reduce((s,b) => s + b.n,0);
    const fill = '#' + [0,1,2].map(c => Math.round(group.reduce((s,b) => s + b.n*b.rgb[c],0)/n).toString(16).padStart(2,'0')).join('');
    return { fill, d: '' };
  });
  // Merge identical horizontal runs on consecutive scanlines. Each layer is a
  // compound native path; there are no raster images or external references.
  type Run = { x: number; y: number; width: number; height: number; layer: number };
  let previous = new Map<string,Run>();
  const emit = (r: Run) => { layers[r.layer].d += 'M'+r.x+' '+r.y+'h'+r.width+'v'+r.height+'h-'+r.width+'Z'; };
  for (let y=0; y<h; y++) {
    const current = new Map<string,Run>();
    for (let x=0; x<w;) {
      const start = x, index = ids.get(keys[y*w+x++]);
      while (x<w && ids.get(keys[y*w+x]) === index) x++;
      if (index === undefined) continue;
      const key = index + ':' + start + ':' + x;
      const run = previous.get(key) ?? { x:start, y, width:x-start, height:0, layer:index };
      previous.delete(key); run.height++; current.set(key,run);
    }
    previous.forEach(emit); previous = current;
  }
  previous.forEach(emit);
  return layers;
}

export async function traceImage(file: File): Promise<VectorDrawing> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    try { await image.decode(); } catch { throw new ImageError('decode'); }
    const width = image.naturalWidth, height = image.naturalHeight;
    if (width * height > maxPixels) throw new ImageError('dimensions');
    const longest = Math.max(width,height);
    const scale = Math.min(1, 384 / longest);
    const canvas = document.createElement('canvas');
    const w = canvas.width = Math.max(1, Math.round(width * scale));
    const h = canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(image,0,0,w,h);
    const pixels = ctx.getImageData(0,0,w,h).data;
    const layers = tracePixels(pixels,w,h);
    // Diagrams compress into relatively few runs. Trace those again at the
    // higher resolution to retain small labels and accent colors;
    // keep the compact grid for photographs with dense paths.
    if (longest>384 && layers.reduce((sum,l)=>sum+l.d.length,0)<w*h) {
      const detail=Math.min(1,960/longest);
      const gridWidth=canvas.width=Math.max(1,Math.round(width*detail));
      const gridHeight=canvas.height=Math.max(1,Math.round(height*detail));
      ctx.drawImage(image,0,0,gridWidth,gridHeight);
      const data=ctx.getImageData(0,0,gridWidth,gridHeight).data;
      return { width,height,gridWidth,gridHeight,layers:tracePixels(data,gridWidth,gridHeight,12) };
    }
    return { width, height, gridWidth:w, gridHeight:h, layers };
  } finally { URL.revokeObjectURL(url); }
}

export function svgDocument(drawing: VectorDrawing) {
  const {width,height,gridWidth,gridHeight,layers} = drawing;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+gridWidth+' '+gridHeight+'" preserveAspectRatio="none" shape-rendering="crispEdges">\n'
    + layers.map((layer,i) => '  <path id="layer-'+(i+1)+'" fill="'+layer.fill+'" d="'+layer.d+'"/>').join('\n')+'\n</svg>\n';
}
