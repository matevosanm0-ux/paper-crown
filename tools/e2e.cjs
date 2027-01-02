const {chromium}=require('playwright'),fs=require('fs');const OUT=require('path').join(__dirname,'shots')+'/';fs.mkdirSync(OUT,{recursive:true});
exports.open=async(o={})=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:o.w||390,height:o.h||760},deviceScaleFactor:o.d||1,locale:o.lang||'ru-RU',hasTouch:!!o.touch,reducedMotion:o.calm?'reduce':'no-preference'});
 if(o.slow)await c.route('**/fonts/*',async r=>{await new Promise(f=>setTimeout(f,o.slow));await r.continue()}); // медленный интернет: шрифт приходит позже
 if(o.date)await c.clock.setFixedTime(new Date(o.date));
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message+(e.stack||'').split('\n')[1]));p.on('console',m=>m.type()=='error'&&p.errs.push(m.text()));if(o.state)await p.addInitScript(s=>{if(!localStorage.getItem('pip.v1'))localStorage.setItem('pip.v1',s)},JSON.stringify(o.state));
 await p.goto('http://localhost:8123/app/index.html'+(o.hash||''));await p.waitForSelector('.top,.run');if(!o.slow)await p.evaluate(()=>document.fonts.ready);return{b,p,shot:n=>p.screenshot({path:OUT+n+'.png'})}};
const sq=(p,s)=>p.click(`.sqs [data-s=${s}]`);
// сколько карточек должно быть в разделе «Видео» сегодня
exports.due=p=>p.evaluate(async()=>{const {CLIPS}=await import(new URL('lessons.js',document.querySelector('script[src^="app.js"]').src)),d=new Date(),k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return CLIPS.filter(c=>!c.from||k>=c.from).length});
// открыть урок с пути; закрытый открывается через листок «начать отсюда»
const start=exports.start=async(p,id)=>{await p.click(`.map [data-v=${id}]`);if(await p.$('.sheet'))await p.click('.sheet [data-a=from]')};
const NEXT=exports.NEXT='.foot.ok [data-a=next]';
// пройти урок правильными ответами
exports.solve=async(p,id,shot)=>{const n=await p.evaluate(async i=>{const {LEVELS,CLIPS}=await import('/app/lessons.js');return[...LEVELS.flatMap(l=>l.lessons),...CLIPS].find(l=>l.id===i).steps.length},id);
 for(let i=0;i<n;i++){const s=await p.evaluate(async([d,i])=>{const {LEVELS,CLIPS}=await import('/app/lessons.js'),L=[...LEVELS.flatMap(l=>l.lessons),...CLIPS].find(l=>l.id===d).steps[i];const {Chess}=await import('/app/chess.js');if(L.k==='move'){const c=new Chess(L.fen);if(L.first)c.move(L.first);const f=c.moves({verbose:true}).find(m=>L.goal==='mate'?m.san.endsWith('#'):L.goal==='check'?/[+#]/.test(m.san):L.goal==='any'||L.goal.includes(m.san));L.sol=[f.from,f.to,f.promotion];if(L.line){c.move(f.san);c.move(L.line[0]);const g=c.moves({verbose:true}).find(m=>L.line[1].includes(m.san));L.sol2=[g.from,g.to]}}return L},[id,i]);
  await p.waitForTimeout(60); if(shot)await shot(`${id}-${i}`);
  if(s.k==='say'){await p.click('[data-a=next]');continue}
  if(s.k==='collect'){for(let k=0;k<s.max;k++){await p.click('[data-a=hint]');await p.click('.sqs .hint');await p.waitForTimeout(300)}}
  if(s.k==='tap')for(const t of s.targets)await sq(p,t);
  if(s.k==='quiz')await p.click(`[data-a=pick][data-v="${s.opts.findIndex(o=>o.ok)}"]`);
  if(s.k==='move'){if(s.first)await p.waitForSelector('.shade');await sq(p,s.sol[0]);await sq(p,s.sol[1]);if(s.sol[2]){await p.click(`[data-p=${s.sol[2]}]`)}if(s.sol2){await p.waitForTimeout(1450);if(shot&&s.then)await shot(`${id}-${i}-2`);await sq(p,s.sol2[0]);await sq(p,s.sol2[1])}}
  await p.waitForSelector(NEXT,{timeout:5000});if(await p.$('.bub.er'))throw Error('ошибка осталась рядом с похвалой');if(shot)await shot(`${id}-${i}-ok`);await p.waitForTimeout(40);await p.click(NEXT)}
 await p.waitForSelector('.stars',{timeout:4000});return (await p.$$('.stars span:not(.off)')).length};
// погоня бешеной ладьи: тихий ход, шах издалека, потом верные шахи до пата; на выходе путь короля и реплики
exports.at=p=>p.evaluate(()=>{const f=(...x)=>[...document.querySelectorAll('.sqs button')].find(e=>x.some(y=>e.getAttribute('aria-label').endsWith(y)))?.dataset.s;return[f('король, чёрные','king, black'),f('ладья, белые','rook, white')]});
exports.chase=async(p,shot=async()=>{},slip=true)=>{const way=[],said=[];await p.waitForSelector('.sqs [data-s=b7]');await p.waitForTimeout(60);await shot('crazy-0');
 if(slip)for(const t of ['b5','a7']){await sq(p,'b7');await sq(p,t);await p.waitForSelector('.foot [data-a=again]');await shot('crazy-0-'+(t==='b5'?'quiet':'far'));await p.click('[data-a=again]');const a=(await exports.at(p)).join();if(a!=='a4,b7')throw Error('после отмотки '+a)}
 for(let k=0;k<12&&!(await p.$(NEXT));k++){const [a,r]=await exports.at(p);way.push(a);await sq(p,r);await sq(p,a==='b1'?'b2':'b'+a[1]);await p.waitForSelector('.say:not(.b)');said.push(await p.textContent('.say'));if(k===1)await shot('crazy-1');await p.waitForSelector('.say.b');said.push(await p.textContent('.say'));if(k===1)await shot('crazy-2');
  for(let t=0;t<100&&!(await p.$('.foot.ok'))&&(await exports.at(p))[0]===a;t++)await p.waitForTimeout(40);await p.waitForTimeout(290)}
 await p.waitForSelector(NEXT,{timeout:5000});await p.waitForTimeout(60);await shot('crazy-3-ok');return{way,said}};
// обед голодной ладьи: тихий ход, ладья без защиты, ранний десерт, потом обед на четыре или на пять
exports.feast=async(p,shot=async()=>{},{slip=true,best=true}={})=>{const said=[],go=async(t,sh)=>{const [k,r]=await exports.at(p);await sq(p,r);await sq(p,t);if(sh)await sh();return[k,r]},idle=()=>p.waitForTimeout(300);
 const no=async(t,name)=>{const a=(await exports.at(p)).join();await go(t);await p.waitForSelector('.foot [data-a=again]',{timeout:4000});await p.waitForTimeout(40);await shot('hungry-'+name);await p.click('.foot [data-a=again]');const z=(await exports.at(p)).join();if(z!==a)throw Error(name+': после отмотки '+z+' вместо '+a)};
 const ok=async(t,name)=>{const was=await p.textContent('.bub b'),[k]=await go(t);if(name){await p.waitForFunction(x=>document.querySelector('.bub b').textContent!==x,was,{timeout:2000});await shot('hungry-'+name)}await p.waitForSelector('.say.b',{timeout:4000});said.push(await p.textContent('.say.b'));for(let i=0;i<100&&(await exports.at(p))[0]===k;i++)await p.waitForTimeout(30);await idle();if(await p.$('.foot [data-a=again]'))throw Error(t+': лишняя ошибка')};
 await p.waitForSelector('.sqs [data-s=g3]');await p.waitForTimeout(60);await shot('hungry-0');if(slip)await no('g4','quiet');await ok('g7','1');if(slip){await no('h7','lost');await ok('g5');await no('h5','early');await ok('g7')}
 await ok('f7','2');await ok('g7','3');await ok('b7');await ok('g7');if(best){await ok('a7','4');await ok('g7')}await ok('g5','5');await go('h5');await p.waitForSelector(NEXT,{timeout:4000});await p.waitForTimeout(60);await shot('hungry-ok');return said};
if(require.main===module)(async()=>{const ids=process.argv.slice(2);await Promise.all(ids.map(async id=>{const {b,p,shot}=await exports.open({state:{lang:id<'k'?'en':'ru'}});try{await start(p,id);console.log('✓',id,'звёзд',await exports.solve(p,id,shot),p.errs.length?p.errs:'')}catch(e){console.log('✗',id,e.message.split('\n').slice(0,3).join(' '),p.errs);await shot('FAIL-'+id)}await b.close()}))})();
