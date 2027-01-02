// Снимки всех экранов для просмотра глазами: node views.cjs [ru|en] [390x740]. Картинки попадают в tools/shots
const {open,start,solve,chase,NEXT}=require('./e2e.cjs');const lang=process.argv[2]||'ru',[w,h]=(process.argv[3]||'390x740').split('x').map(Number),pre=`${lang}-${w}-`;
const ids='pawn rook bishop queen knight king value check escape mateq mater stale castle passant'.split(' '),all=(n,f=()=>3)=>Object.fromEntries(ids.slice(0,n).map((k,i)=>[k,f(i)])),today=new Date(),d=k=>{const x=new Date(today);x.setDate(x.getDate()-k);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`};
const some={done:{pawn:3,rook:2,bishop:3},streak:{n:3,last:d(0)},warm:{[d(1)]:{k:'pr',r:[true,true,true]},[d(2)]:{k:'p',r:[true,true,null]}}};
const J={
 path0:[{},'',async()=>{}],
 path1:[some,'',async()=>{}],
 top:[some,'',async p=>{await p.evaluate(()=>document.querySelector('.map').scrollTop=0);await p.waitForTimeout(80)}],
 path2:[{done:all(14,i=>3-i%2)},'',async()=>{}],
 lock:[some,'',async p=>{await p.click('.map .lock');await p.waitForTimeout(300)}],
 say:[{},'',async p=>{await p.click('.cta .big');await p.waitForTimeout(200)}],
 task:[{},'',async p=>{await p.click('.cta .big');await p.click(NEXT.replace('.foot.ok ',''));await p.waitForTimeout(150)}],
 warm0:[{},'#daily',async()=>{}],
 warm1:[some,'#daily',async()=>{}],
 real:[{...some,mode:'real'},'#daily',async()=>{}],
 play:[{...some,wins:{0:2}},'#play',async()=>{}],
 game:[some,'#play',async p=>{await p.click('[data-a=foe][data-v="1"]');await p.waitForTimeout(200);await p.click('[data-s=e2]');await p.waitForTimeout(100)}],
 hint:[{...some,game:{lv:0,me:'w',pgn:'1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6'}},'#play',async p=>{await p.click('[data-a=resume]');await p.click('[data-a=hint]');await p.waitForSelector('.sqs .hint')}],
 promo:[{},'#choice',async p=>{await p.click('[data-s=f7]');await p.click('[data-s=f8]');await p.waitForTimeout(100)}],
 videos:[{done:{locked:1}},'#pip',async()=>{}],
 videos1:[{done:{locked:3,crazy:3,shadow:3,pip:2}},'#pip',async()=>{}],
 queen0:[{},'#queen',async p=>{await p.waitForTimeout(200)}],
 queenNo:[{},'#queen',async p=>{await p.click('[data-s=h6]');await p.click('[data-s=f7]');await p.waitForSelector('[data-a=again]');await p.waitForTimeout(150)}],
 queenMid:[{},'#queen',async p=>{await p.click('[data-s=d5]');await p.click('[data-s=g8]');await p.waitForTimeout(1500);await p.click('[data-s=h6]');await p.waitForTimeout(120)}],
 queenNo2:[{},'#queen',async p=>{await p.click('[data-s=d5]');await p.click('[data-s=g8]');await p.waitForTimeout(1500);await p.click('[data-s=h6]');await p.click('[data-s=g8]');await p.waitForSelector('[data-a=again]');await p.waitForTimeout(150)}],
 queenEnd:[{},'#queen',async p=>{await p.click('[data-s=d5]');await p.click('[data-s=g8]');await p.waitForTimeout(1500);await p.click('[data-s=h6]');await p.click('[data-s=f7]');await p.waitForSelector(NEXT);await p.waitForTimeout(500)}],
 queenWin:[{},'#queen',async p=>{await solve(p,'locked');await p.waitForTimeout(900)}],
 rook0:[{},'#rook',async p=>{await p.waitForTimeout(200)}],
 rookFar:[{},'#rook',async p=>{await p.click('[data-s=b7]');await p.click('[data-s=a7]');await p.waitForSelector('[data-a=again]');await p.waitForTimeout(150)}],
 rookEnd:[{},'#rook',async p=>{await chase(p,undefined,false);await p.waitForTimeout(600)}],
 rookWin:[{},'#rook',async p=>{await chase(p,undefined,false);await p.click(NEXT);await p.waitForTimeout(900)}],
 shadow:[{},'#shadow',async p=>{await p.waitForSelector('.shade');await p.click('[data-s=h5]');await p.waitForTimeout(450)}],
 end:[{done:all(5)},'',async p=>{await start(p,'king');await solve(p,'king');await p.waitForTimeout(700)}],
};
(async()=>{const L=Object.entries(J);let bad=0;const one=async()=>{for(let x;x=L.shift();){const [n,[st,hash,f]]=x,o=await open({w,h,hash,state:{lang,...st}});try{await f(o.p);await o.shot(pre+n)}catch(e){bad++;console.log('✗',n,e.message.split('\n').slice(0,2).join(' '))}if(o.p.errs.length){bad++;console.log(n,o.p.errs)}await o.b.close()}};await Promise.all([1,2,3,4].map(one));console.log(bad?`ошибок: ${bad}`:`снимки готовы: ${pre}*`);process.exit(bad?1:0)})();
