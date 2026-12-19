const test=require('node:test');
const assert=require('node:assert/strict');
global.window=global; require('../src/engine.js');
const p=E.defaults(), person={id:'m',role:'rm',stage:'ramp',joined:'2025-01-01',target:1500000,personal:true,team:true,mode:'manual',own:{basic:1500000,advanced:600000,pricing:'quick',msp:100},manual:{target:3000000,basic:3000000,advanced:1200000,pricing:'quick',msp:100}};
const prof=()=>E.profile(p,person,'2026-12-13',false);
const calc=(basic,advanced,msp=100)=>E.calc(prof(),{target:1500000,basic,advanced,pricing:'quick',msp});
test('defaults validate and release example',()=>{assert.deepEqual(E.validate(p),[]); const out=E.evaluate(p,person,[person],'2026-12-13'); assert.equal(out.personal.total,8571);assert.equal(out.team.total,4286);assert.equal(out.total,12857);assert.equal(calc(1500000,600000,98).total,6857);});
test('minimum inclusive and first earning boundary strict',()=>{assert.equal(calc(825000,375000).total,0);assert.equal(calc(825001,375000).total,0);assert.equal(calc(825002,374999).eligible,false);assert.equal(calc(825001,375000).eligible,true);assert.equal(calc(0,0).total,0);assert.equal(calc(800000,-1).invalid.length>0,true);});
test('progressive band boundaries and mix',()=>{for(const b of p.bands){const c=1500000*b.from/100; const at=calc(c*.7,c*.3), below=calc((c-1)*.7,(c-1)*.3);assert.equal(at.lines.find(x=>x.from===b.from).amount,0);assert.ok(at.total>=below.total);} const x=calc(1500000,600000);assert.equal(x.lines[0].amount,300000);assert.deepEqual(x.lines.map(l=>l.amount),[300000,600000,0]);});
test('detailed MSP, points and surplus',()=>{const r=prof();let i={target:1500000,basic:1500000,advanced:600000,pricing:'detail',invoice:1000000,floor:1000000,standard:10000,extra:20000};assert.equal(E.calc(r,i).total,6857); assert.ok(E.calc(r,{...i,floor:0}).invalid);r.msp.share=10;i={...i,invoice:1100000,extra:0};assert.equal(E.calc(r,i).total,18571);});
test('team is independent and can be switched off',()=>{const e={...person,own:{...person.own,basic:0,advanced:0}};assert.equal(E.evaluate(p,e,[e],'2026-12-13').team.total,4286);assert.equal(E.evaluate(p,{...e,team:false},[e],'2026-12-13').team.total,0);const q=structuredClone(p);q.teamNeedsTarget=true;assert.equal(E.evaluate(q,e,[e],'2026-12-13').team.total,0);});
test('linked team uses direct reports only and prices by collections',()=>{const a={...person,id:'a',manager:'m',target:1500000,own:{basic:1500000,advanced:600000,pricing:'quick',msp:100}};const b={...a,id:'b',manager:'a'};const m={...person,mode:'linked'};const s=E.scope(m,[m,a,b],true);assert.equal(s.target,1500000);assert.equal(s.basic,1500000);assert.equal(E.evaluate(p,m,[m,a,b],'2026-12-13').team.total,2143);});
test('inverse returns first whole rupee reaching the desired rounded result',()=>{const r=prof(), i={target:1500000,basic:0,advanced:0,pricing:'quick',msp:100};const n=E.solve(r,i,15000,600000/2100000*100);const at=k=>E.calc(r,{...i,basic:k*(1-600000/2100000),advanced:k*600000/2100000}).total;assert.ok(at(n)>=15000);assert.ok(at(n-1)<15000);assert.equal(E.solve(r,i,1,0),null);assert.equal(E.solve(r,{...i,msp:80},1,50),null);assert.equal(E.solve(r,i,-1,50),null);});
test('validation catches malformed rules and rate boundaries',()=>{const q=structuredClone(p);q.bands[1].from=80;q.msp.penalty=-1;assert.ok(E.validate(q).length>=2);assert.ok(E.validate({}).length);});
test('onboarding factors and proportional minimum',()=>{const q=structuredClone(p);q.proportional=true;const r=E.profile(q,{...person,joined:'2026-10-30'},'2026-12-01',false);assert.equal(r.bands[0].basic,.55);assert.equal(E.calc(r,{target:1500000,basic:900000,advanced:300000,pricing:'quick',msp:100}).minimum,300000);});
test('the person form uses the exact multiplier applied to the slab rates',()=>{
 const starter={...person,role:'se',stage:'launch',joined:'2026-12-13'}
 for(const team of [false,true]){
  const r=E.profile(p,starter,'2026-12-13',team)
  assert.equal(r.rateFactor,1.056)
  assert.equal(r.bands[0].basic,p.bands[0].basic*r.rateFactor)
  assert.equal(r.shareFactor,team ? .25 : 1)
  assert.equal(E.profile(p,starter,'2027-03-13',team).rateFactor,.96)
 }
})
test('onboarding ends on the three-month anniversary, including short months',()=>{
 const jane={...person,joined:'2026-01-31'};
 assert.equal(E.profile(p,jane,'2026-04-29',false).bands[0].basic,.55);
 assert.equal(E.profile(p,jane,'2026-04-30',false).bands[0].basic,.5);
});
test('team pools detailed MSP by floor after extra points, handles mixed quick mode and blocks absent floors',()=>{
 const m={...person,mode:'linked'},a={...person,id:'a',manager:'m',own:{basic:1500000,advanced:600000,pricing:'detail',invoice:1010000,standard:90000,extra:20000,floor:1000000}};
 const b={...a,id:'b',own:{...a.own,invoice:3030000,floor:3000000,extra:10000}};
 const pool=()=>E.evaluate(p,m,[m,a,b],'2026-12-13').team;
 assert.equal(pool().msp,100.25); assert.equal(pool().total,4286);
 b.own={...b.own,pricing:'quick',msp:97};assert.equal(pool().msp,98);assert.equal(pool().total,3429);
 a.own.floor=0;assert.ok(pool().invalid);assert.equal(pool().total,0)
});
test('independent team rates, proportional eligibility, price tolerance and role factors',()=>{
 const q=structuredClone(p);q.teamLinked=false;q.teamBands=[{from:100,basic:1,advanced:1}];q.advancedLink=false;
 assert.equal(E.evaluate(q,person,[person],'2026-12-13').team.total,3000);
 assert.equal(E.retention({...q.msp,tolerance:1},98.5),95);
 const a=E.profile(p,{...person,stage:'launch',role:'se',joined:'2026-12-01'},'2026-12-13',false);assert.ok(Math.abs(a.bands[0].basic-.528)<1e-10);
 const b=E.profile({...p,proportional:true},person,'2026-12-13',false);
 assert.equal(E.calc(b,{...person.own,target:1500000,basic:975000,advanced:325000}).eligible,true);
 assert.equal(E.calc(b,{...person.own,target:1500000,basic:975001,advanced:324999}).eligible,false);
});

test('only the rupees above 140% enter the last slab',()=>{
 assert.deepEqual(p.bands.map(b=>[b.from,b.basic,b.advanced]),[[80,.5,.75],[100,1,1.5],[140,3.5,5.25]])
 assert.deepEqual(p.teamBands,p.bands)
 assert.equal(calc(1500001,600000).lines[2].amount,1)
 assert.equal(calc(0,2200000).lines[2].pay,5250)
 const r={...prof(),min:0}
 assert.equal(E.calc(r,{...person.own,target:1500000,basic:2200000,advanced:0}).total,11000)
})
