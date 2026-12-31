const {open}=require('./e2e.cjs');(async()=>{
 const st={lang:'ru',done:{pawn:3,rook:2,bishop:3},streak:{n:3,last:new Date().toISOString().slice(0,10)}};
 const j=[
 async()=>{const o=await open({state:{lang:'ru'}});await o.shot('v-path0');console.log(o.p.errs);return o},
 async()=>{const o=await open({state:st});await o.shot('v-path1');await o.p.evaluate(()=>document.querySelector('.map').scrollTop=0);await o.shot('v-path-top');return o},
 async()=>{const o=await open({state:st,hash:'#daily'});await o.shot('v-daily');await o.p.click('.big');await o.p.waitForTimeout(1300);await o.shot('v-daily1');console.log(o.p.errs);return o},
 async()=>{const o=await open({state:st,hash:'#play'});await o.shot('v-play');await o.p.click('[data-a=foe][data-v="1"]');await o.p.waitForTimeout(300);await o.p.click('[data-s=e2]');await o.shot('v-game0');await o.p.click('[data-s=e4]');await o.p.waitForTimeout(1900);await o.shot('v-game1');console.log(o.p.errs);return o},
 async()=>{const o=await open({state:st,hash:'#choice'});await o.shot('v-pip0');await o.p.click('[data-s=f7]');await o.p.click('[data-s=f8]');await o.shot('v-pip1');await o.p.click('[data-p=q]');await o.p.waitForTimeout(1500);await o.shot('v-pip2');await o.p.click('.fb .big');await o.p.click('[data-s=f7]');await o.p.click('[data-s=f8]');await o.p.click('[data-p=n]');await o.p.waitForTimeout(700);await o.shot('v-pip3');await o.p.click('.fb .big');await o.p.waitForTimeout(300);await o.shot('v-pip4');console.log(o.p.errs);return o},
 async()=>{const o=await open({state:{lang:'en'},w:360,h:560,hash:'#choice'});await o.shot('v-small');return o},
 async()=>{const o=await open({state:{lang:'ru'},hash:'#pip'});await o.shot('v-videos0');return o},
 async()=>{const o=await open({state:{...st,lang:'en',done:{...st.done,shadow:3,pip:2}},w:360,h:560,hash:'#pip'});await o.shot('v-videos1');return o},
 async()=>{const o=await open({state:{lang:'ru'},hash:'#shadow'});await o.p.waitForSelector('.shade');await o.p.waitForTimeout(450);await o.shot('v-shadow0');await o.p.click('[data-s=h5]');await o.shot('v-shadow1');await o.p.click('[data-s=g6]');await o.p.waitForSelector('.fb');await o.p.waitForTimeout(400);await o.shot('v-shadow2');await o.p.click('.fb .big');await o.p.waitForTimeout(300);await o.shot('v-shadow3');console.log(o.p.errs);return o},
 async()=>{const o=await open({state:{lang:'en'},w:360,h:560,hash:'#shadow'});await o.p.waitForSelector('.shade');await o.p.waitForTimeout(450);await o.shot('v-shadow-small');return o},
 async()=>{const o=await open({state:{lang:'ru',done:Object.fromEntries('pawn rook bishop queen knight king value check escape mateq mater stale castle passant'.split(' ').map((k,i)=>[k,3-i%2]))}});await o.shot('v-path2');return o},
 async()=>{const o=await open({state:st,w:1200,h:760});await o.shot('v-wide');return o}];
 for(const r of await Promise.all(j.map(f=>f().catch(e=>{console.log('✗',e.message.slice(0,200))}))))await r?.b.close();
})()
