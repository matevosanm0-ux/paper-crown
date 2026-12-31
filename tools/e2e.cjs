const {chromium}=require('playwright'),fs=require('fs');const OUT=require('path').join(__dirname,'shots')+'/';fs.mkdirSync(OUT,{recursive:true});
const css=fs.readFileSync(__dirname+'/node_modules/@fontsource-variable/rubik/index.css','utf8');
exports.open=async(o={})=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:o.w||390,height:o.h||760},deviceScaleFactor:o.d||1,locale:o.lang||'ru-RU',hasTouch:!!o.touch});
 await c.route('https://cdn.jsdelivr.net/**',r=>{const u=r.request().url();if(u.endsWith('index.css'))return r.fulfill({contentType:'text/css',body:css});const f=__dirname+'/node_modules/@fontsource-variable/rubik/files/'+u.split('/files/')[1];return fs.existsSync(f)?r.fulfill({body:fs.readFileSync(f),contentType:'font/woff2'}):r.abort()});
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message+(e.stack||'').split('\n')[1]));p.on('console',m=>m.type()=='error'&&p.errs.push(m.text()));if(o.state)await p.addInitScript(s=>{if(!localStorage.getItem('pip.v1'))localStorage.setItem('pip.v1',s)},JSON.stringify(o.state));
 await p.goto('http://localhost:8123/app/index.html'+(o.hash||''));await p.waitForSelector('.top,.run');await p.evaluate(()=>document.fonts.ready);return{b,p,shot:n=>p.screenshot({path:OUT+n+'.png'})}};
const sq=(p,s)=>p.click(`.sqs [data-s=${s}]`);
// пройти урок правильными ответами
exports.solve=async(p,id,shot)=>{const n=await p.evaluate(async i=>(await import('/app/lessons.js')).LEVELS.flatMap(l=>l.lessons).find(l=>l.id===i).steps.length,id);
 for(let i=0;i<n;i++){const s=await p.evaluate(async([d,i])=>{const L=(await import('/app/lessons.js')).LEVELS.flatMap(l=>l.lessons).find(l=>l.id===d).steps[i];const {Chess}=await import('/app/chess.js');if(L.k==='move'){const c=new Chess(L.fen);if(L.first)c.move(L.first);const f=c.moves({verbose:true}).find(m=>L.goal==='mate'?m.san.endsWith('#'):L.goal==='check'?/[+#]/.test(m.san):L.goal==='any'||L.goal.includes(m.san));L.sol=[f.from,f.to,f.promotion];if(L.line){c.move(f.san);c.move(L.line[0]);const g=c.moves({verbose:true}).find(m=>L.line[1].includes(m.san));L.sol2=[g.from,g.to]}}return L},[id,i]);
  await p.waitForTimeout(60); if(shot)await shot(`${id}-${i}`);
  if(s.k==='say'){await p.click('[data-a=next]');continue}
  if(s.k==='collect'){for(let k=0;k<s.max;k++){await p.click('[data-a=hint]');await p.click('.sqs .hint');await p.waitForTimeout(300)}}
  if(s.k==='tap')for(const t of s.targets)await sq(p,t);
  if(s.k==='quiz')await p.click(`[data-a=pick][data-v="${s.opts.findIndex(o=>o.ok)}"]`);
  if(s.k==='move'){if(s.first)await p.waitForSelector('.shade');await sq(p,s.sol[0]);await sq(p,s.sol[1]);if(s.sol[2]){await p.click(`[data-p=${s.sol[2]}]`)}if(s.sol2){await p.waitForTimeout(1250);await sq(p,s.sol2[0]);await sq(p,s.sol2[1])}}
  await p.waitForSelector('.fb .big',{timeout:5000});if(shot&&i===1)await shot(`${id}-${i}-ok`);await p.waitForTimeout(40);await p.click('.fb .big')}
 await p.waitForSelector('.stars',{timeout:4000});return (await p.$$('.stars span:not(.off)')).length};
if(require.main===module)(async()=>{const ids=process.argv.slice(2);await Promise.all(ids.map(async id=>{const {b,p,shot}=await exports.open({state:{lang:id<'k'?'en':'ru'}});try{await p.click(`.map [data-v=${id}]`);console.log('✓',id,'звёзд',await exports.solve(p,id,shot),p.errs.length?p.errs:'')}catch(e){console.log('✗',id,e.message.split('\n').slice(0,3).join(' '),p.errs);await shot('FAIL-'+id)}await b.close()}))})();
