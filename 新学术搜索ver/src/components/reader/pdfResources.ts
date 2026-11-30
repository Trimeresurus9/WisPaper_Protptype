/// <reference types="vite/client" />
export { default as workerUrl } from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Resolve optional character maps, non-embedded fonts, and image decoders from the local build.
const pdfAssets = import.meta.glob<string>('/node_modules/pdfjs-dist/{cmaps/*.bcmap,standard_fonts/*.{ttf,pfb},wasm/*.wasm}', {
  import: 'default', query: '?url&no-inline', eager: true,
});
const assetFolders = { cMapUrl: 'cmaps', standardFontDataUrl: 'standard_fonts', wasmUrl: 'wasm' } as const;
export class LocalPdfAssets {
  async fetch({ kind, filename }: { kind: keyof typeof assetFolders; filename: string }) {
    const url = pdfAssets[`/node_modules/pdfjs-dist/${assetFolders[kind]}/${filename}`];
    if (!url) throw new Error(`Unknown PDF resource: ${filename}`);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Cannot load PDF resource: ${filename}`);
    return new Uint8Array(await response.arrayBuffer());
  }
}
