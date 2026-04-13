export function exportCanvas(canvas: HTMLCanvasElement, format: 'png' | 'jpg', filename = 'thermalize'): void {
  const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
  const quality = format === 'jpg' ? 0.92 : undefined;
  const dataUrl = canvas.toDataURL(mimeType, quality);

  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `${filename}.${format}`;
  a.click();
}
