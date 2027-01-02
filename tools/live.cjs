// Проверка живого сайта после выпуска: разделы, уроки, задачи из роликов, задачи дня и партия
const { chromium } = require('playwright'), { chase, feast, due } = require('./e2e.cjs');
const BASE = process.env.BASE || 'https://matevosanm0-ux.github.io/paper-crown/', NEXT = '.foot.ok [data-a=next]';
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const one = async (h, name, f) => {
    const c = await b.newContext({ viewport: { width: 390, height: 740 }, locale: 'ru-RU' }), p = await c.newPage(), e = [];
    p.on('pageerror', x => e.push(x.message)); p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) e.push(r.status() + ' ' + r.url()); });
    const sq = async (...a) => { for (const s of a) await p.click(`.sqs [data-s=${s}]`); };
    try { await p.goto(BASE + h, { waitUntil: 'load', timeout: 40000 }); await p.waitForSelector('.top,.run', { timeout: 20000 }); const r = await f(p, sq); if (!r || e.length) bad++; console.log(r && !e.length ? '✓' : '✗', name, e.join(' | ')); }
    catch (x) { bad++; console.log('✗', name, x.message.split('\n')[0], e.join(' | ')); }
    await c.close();
  };
  await Promise.all([
    one('', 'первый урок', async (p, sq) => { await p.click('.cta .big'); await p.click('[data-a=next]'); await sq('e4'); await p.waitForSelector(NEXT); return !(await p.$('.bub.er')); }),
    one('#daily', 'разминка дня', async p => { await p.click('.cta .big'); for (let k = 0; k < 5 && !(await p.$(NEXT)); k++) { await p.click('[data-a=hint]'); await p.click('.sqs .hint'); await p.waitForTimeout(400); } await p.waitForSelector(NEXT); return /2 из 3/.test(await p.textContent(NEXT)); }),
    one('#pip', 'раздел «Видео»', async p => (await p.$$('.foe')).length === await due(p)),
    one('#feast', 'игра «Голодная ладья»', async p => { await feast(p); return /Пять/.test(await p.textContent('.bub')); }),
    one('#queen', 'задача «Отдай ферзя»', async (p, sq) => { await sq('d5', 'g8'); await p.waitForFunction(() => /Теперь конь/.test(document.querySelector('.bub b')?.textContent), null, { timeout: 9000 }); await sq('h6', 'f7'); await p.waitForSelector(NEXT); return /мат/i.test(await p.textContent('.bub')); }),
    one('#rook', 'задача «Бешеная ладья»', async p => { const r = await chase(p); return r.way.length === 6 && /пат/.test(await p.textContent('.bub')); }),
    one('#shadow', 'задача «Тень пешки»', async (p, sq) => { await p.waitForSelector('.shade'); await sq('h5', 'g6'); await p.waitForSelector(NEXT); return /мат/i.test(await p.textContent('.bub')); }),
    one('#choice', 'задача «Выбор Пипа»', async (p, sq) => { await sq('f7', 'f8'); await p.click('[data-p=n]'); await p.waitForSelector(NEXT); return !!(await p.$('.sqs .cut')); }),
    one('#play', 'партия и подсказка', async (p, sq) => { await p.click('[data-a=foe][data-v="0"]'); await p.waitForSelector('.p'); await sq('e2', 'e4'); await p.waitForFunction(() => { const l = [...document.querySelectorAll('.sqs .last')].map(x => x.dataset.s); return l.length === 2 && !l.includes('e4'); }, null, { timeout: 9000 }); await p.waitForTimeout(400); await p.click('[data-a=hint]'); await p.waitForSelector('.sqs .hint', { timeout: 9000 }); return true; }),
  ]);
  console.log(bad ? `ошибок: ${bad}` : 'живой сайт: всё прошло'); await b.close(); process.exit(bad ? 1 : 0);
})();
