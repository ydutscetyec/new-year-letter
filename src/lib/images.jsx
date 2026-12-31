import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('The picture could not be read.'));
    image.src = src;
  });
}

/**
 * Draws one of the SVG illustrations onto a small canvas, so the printable
 * card uses exactly the same art as the page.
 */
export async function rasterize(Shape, { view = '-50 -50 100 100', width = 96, height = width, scale = 2, props = {} } = {}) {
  await Promise.resolve(); // leave React's render phase before flushSync
  const host = document.createElement('div');
  const root = createRoot(host);
  flushSync(() => root.render(<svg viewBox={view} width={width * scale} height={height * scale}><Shape {...props} /></svg>));
  const markup = new XMLSerializer().serializeToString(host.firstChild);
  root.unmount();
  const image = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}
