/**
 * Export a pure SVG chart as a PNG (canvas rasterization) with an SVG fallback.
 * No chart library, no network request.
 */

export function buildExportFilename(prefix: string, now = Date.now(), extension = 'png'): string {
  const safe = prefix.trim().replace(/[^a-z0-9-]+/gi, '-').replace(/^-+|-+$/g, '') || 'lightgame';
  return `${safe}-${new Date(now).toISOString().slice(0, 10)}.${extension}`;
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Rasterize an SVG element to PNG and trigger a download.
 * Returns false when the environment cannot rasterize (caller can show a note).
 */
export async function exportSvgAsPng(
  svg: SVGSVGElement | null,
  filename: string,
  scale = 2,
): Promise<boolean> {
  if (!svg || typeof document === 'undefined' || typeof Image === 'undefined') return false;
  const serialized = new XMLSerializer().serializeToString(svg);
  const svgText = serialized.includes('xmlns=') ? serialized : serialized.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const source = URL.createObjectURL(svgBlob);

  try {
    const image = await new Promise<HTMLImageElement | null>((resolve) => {
      const candidate = new Image();
      candidate.onload = () => resolve(candidate);
      candidate.onerror = () => resolve(null);
      candidate.src = source;
    });
    if (!image) {
      downloadBlob(svgBlob, filename.replace(/\.png$/i, '.svg'));
      return false;
    }

    const viewBox = svg.viewBox.baseVal;
    const width = Math.max(1, Math.round((viewBox?.width || svg.clientWidth || 720) * scale));
    const height = Math.max(1, Math.round((viewBox?.height || svg.clientHeight || 260) * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) {
      downloadBlob(svgBlob, filename.replace(/\.png$/i, '.svg'));
      return false;
    }
    context.drawImage(image, 0, 0, width, height);

    const pngBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    });
    if (!pngBlob) {
      downloadBlob(svgBlob, filename.replace(/\.png$/i, '.svg'));
      return false;
    }
    downloadBlob(pngBlob, filename);
    return true;
  } finally {
    URL.revokeObjectURL(source);
  }
}
