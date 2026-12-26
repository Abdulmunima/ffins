// Choosing a photo, then moving and zooming it inside its frame.
// The result is redrawn on a canvas, so the file we save is small and carries nothing
// from the original: no location, no camera, no date.
export const SHAPES = { post: { w: 1080, h: 1350 }, face: { w: 400, h: 400 }, cover: { w: 1350, h: 928 } };

export function openPhoto(file, shape) {
  return new Promise((done, fail) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => im.naturalWidth ? done({ im, url, shape, x: .5, y: .5, z: 1 }) : fail(); im.onerror = () => { URL.revokeObjectURL(url); fail() }; im.src = url;
  });
}
// size of the picture relative to its frame, always covering it
const size = c => { const s = SHAPES[c.shape], frame = s.w / s.h, pic = c.im.naturalWidth / c.im.naturalHeight; return pic > frame ? [pic / frame * c.z, c.z] : [c.z, frame / pic * c.z] };
// x and y say which part of the spare picture is showing: 0 is one edge, 1 the other
export const place = c => { const [w, h] = size(c); return `width:${w * 100}%;height:${h * 100}%;left:${-(w - 1) * c.x * 100}%;top:${-(h - 1) * c.y * 100}%` };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function move(c, dx, dy) { const [w, h] = size(c); if (w > 1.0001) c.x = clamp(c.x - dx / (w - 1), 0, 1); if (h > 1.0001) c.y = clamp(c.y - dy / (h - 1), 0, 1) }
// zoom and keep the middle of the frame where it is
export function zoom(c, z) {
  const [w, h] = size(c), mx = ((w - 1) * c.x + .5) / w, my = ((h - 1) * c.y + .5) / h; c.z = clamp(z, 1, 4);
  const [w2, h2] = size(c); c.x = w2 > 1.0001 ? clamp((mx * w2 - .5) / (w2 - 1), 0, 1) : .5; c.y = h2 > 1.0001 ? clamp((my * h2 - .5) / (h2 - 1), 0, 1) : .5;
}
const blob = (cv, q) => new Promise((done, fail) => cv.toBlob(b => b ? done(b) : fail(new Error('no picture')), 'image/jpeg', q));
function draw(c, W) {
  const s = SHAPES[c.shape], H = Math.round(W * s.h / s.w), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const [w, h] = size(c), x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(c.im, -(w - 1) * c.x * W, -(h - 1) * c.y * H, w * W, h * H); return cv;
}
export async function finish(c) {
  const full = draw(c, SHAPES[c.shape].w); let q = .84, big = await blob(full, q); while (big.size > 9e5 && q > .4) big = await blob(full, q -= .12);
  const small = c.shape === 'post' ? await blob(draw(c, 240), .8) : null; URL.revokeObjectURL(c.url); return { big, small, url: URL.createObjectURL(big) };
}
