// Рисует аватар и баннер канала: bash -c '. video/kit/serve.sh; node tools/brand.cjs' (файлы попадают в brand/)
// Баннер YouTube 2560x1440: на телефоне видна только середина 1544x423, на компьютере полоса 2560x423, весь рисунок — на телевизоре.
const { chromium } = require('playwright'), out = process.argv[2] || __dirname + '/../brand';
const draw = async kind => {
  const { piece, C } = await import('/app/pieces.js');
  const put = (t, c, x, y, h, o = {}) => `<ellipse cx="${x}" cy="${y - .02 * h}" rx="${(t === 'p' ? .29 : .35) * h}" ry="${(t === 'p' ? .055 : .065) * h}" fill="#04262c" opacity=".3"/><g opacity="${o.op ?? 1}" transform="translate(${x} ${y}) scale(${h / 100}) translate(-50 -94)">${piece(t, c, o)}</g>`;
  const font = `<style>@font-face{font-family:R;src:url(/app/fonts/rubik-latin.woff2);font-weight:300 900}text{font-family:R;font-weight:900;text-anchor:middle;paint-order:stroke;stroke:${C.ink};stroke-linejoin:round}</style>`;
  const svg = (w, h, s) => { document.body.innerHTML = `<svg style="position:fixed;inset:0" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${font}${s}</svg>`; };
  const wall = (w, h, q, x0, y0) => { let g = `<rect width="${w}" height="${h}" fill="${C.teal}"/>`; for (let x = x0, i = 0; x < w; x += q, i++) for (let y = y0, j = 0; y < h; y += q, j++) if ((i + j) % 2) g += `<rect x="${x}" y="${y}" width="${q}" height="${q}" fill="#11707b"/>`; return g; };
  if (kind === 'avatar') { // лицо крупно: в ленте кружок всего 24–48 точек
    svg(1024, 1024, `${wall(1024, 1024, 256, 0, 0)}<g transform="translate(512 548) scale(14.7) translate(-50 -42)">${piece('p', 'w', { mood: 'joy', crown: true })}</g>`);
  } else {
    const W = 2560, H = 1440, q = 193, y0 = 822, y = y0 + 80; // восемь клеток ровно на видимую середину
    let g = wall(W, H, q, 508 - 3 * q, y0 - 5 * q);
    for (let r = 0; r < 4; r++) for (let i = -3; i < 11; i++) g += `<rect x="${508 + i * q}" y="${y0 + r * q}" width="${q + .5}" height="${q + .5}" fill="${(i + r) % 2 ? C.dark : C.light}"/>`;
    g += `<rect y="${y0 - 12}" width="${W}" height="14" fill="${C.deep}"/>`;
    g += put('b', 'b', 104, y, 246, { look: [1, 0] }) + put('r', 'w', 286, y, 232, { look: [1, 0] }) + put('n', 'w', 2270, y, 244, { look: [-.5, 0] }) + put('k', 'b', 2452, y, 256, { look: [-1, 0] });
    g += put('p', 'w', 664, y, 384, { mood: 'joy', crown: true }) + put('q', 'w', 1896, y, 356, { look: [-1, .1] });
    g += `<text x="1252" y="658" font-size="119" stroke-width="20" fill="${C.ivory}">LEARN CHESS</text><text x="1252" y="778" font-size="119" stroke-width="20" fill="${C.sun}">FROM ZERO</text>`;
    svg(W, H, g);
  }
  await document.fonts.load('900 100px R', 'LEARN'); await document.fonts.ready;
};
(async () => {
  const b = await chromium.launch();
  await Promise.all((process.argv[3] || 'avatar,banner').split(',').map(async k => {
    const p = await b.newPage({ viewport: k === 'banner' ? { width: 2560, height: 1440 } : { width: 1024, height: 1024 } });
    p.on('pageerror', e => console.log(k, e.message)); await p.goto('http://localhost:8123/README.md'); await p.evaluate(draw, k); await p.screenshot({ path: `${out}/${k}.png` });
  }));
  await b.close();
})();
