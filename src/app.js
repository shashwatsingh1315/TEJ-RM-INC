
function startStudio(){
'use strict'
const $=s=>document.querySelector(s), key='rm.studio.v1', clone=x=>JSON.parse(JSON.stringify(x))
const esc=x=>String(x??'').replace(/[&<>'"]/g,c=>({'&':'&amp;', '<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))
const fmt=(v,n=0)=>Number(v).toLocaleString('en-IN',{maximumFractionDigits:n}), money=n=>(n<0?'−':'')+'₹'+fmt(Math.abs(n)),lakh=n=>'₹'+fmt(n/100000,3)+'L',pct=n=>fmt(n,3)+'%',sum=(a,f)=>a.reduce((s,v)=>s+f(v),0)
const paths={overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',people:'M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M9 3a4 4 0 1 0 .01 0M16 4a4 4 0 0 1 0 7M18 14q4 1 4 6',user:'M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2M12 3a4 4 0 1 0 .01 0',simulator:'M5 2.5h14q1 0 1 1v17q0 1-1 1H5q-1 0-1-1v-17q0-1 1-1z M8 7h8M8 12h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1m3.9 0h.1',settings:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h6m4 0h8M7 6a2 2 0 1 1 .01 .01M13 12a2 2 0 1 1 .01 .01M9 18a2 2 0 1 1 .01 .01',plan:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h6',download:'M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5',print:'M6 8V3h12v5M6 18H3V9h18v9h-3M6 14h12v7H6z',plus:'M5 12h14M12 5v14',trash:'M3 6h18M8 6V3h8v3M6 6l1 15h10l1-15M10 10v7m4-7v7',arrow:'M4 12h16M14 6l6 6-6 6',save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-8h10v8',copy:'M9 9h12v12H9zM5 15H3V3h12v2',check:'M4 12l5 5 11-11',more:'M4 12h.5m7.5 0h.5m7.5 0h.5',close:'M5 5l14 14M19 5 5 19',chevron:'M9 5l7 7-7 7',edit:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',info:'M12 2a10 10 0 1 0 .01 0M12 10v7M12 6h.01',reset:'M3 4v6h6M4 9a9 9 0 1 1 0 7',data:'M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0M3 6v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',chart:'M3 20h18M6 16v-5m6 5V4m6 12V8',wallet:'M20 8V5H4v15h16v-4M4 8h17v8h-7a4 4 0 0 1 0-8M14 12h.2'}
const icon=n=>`<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]||paths.info}"/></svg>`
const btn=(act,label,i='',cls='btn',val='')=>`<button type="button" class="${cls}" data-act="${act}" data-val="${esc(val)}">${i?icon(i):''}${label}</button>`
const options=(arr,cur)=>arr.map(([id,n])=>`<option value="${esc(id)}"${String(cur)===String(id)?' selected':''}>${esc(n)}</option>`).join('')
const randomId=()=> 'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)
function scenario(target,basic=0,advanced=0,msp=100){return {target,basic,advanced,msp,pricing:'quick',invoice:0,standard:0,extra:0,floor:0}}
function initial(){
  const policy=E.defaults(),people=[
  ['natwar','Natwar Jha','Raipur','rm','ramp',15,15,6,100,''],
  ['vishal','Vishal Kamble','Vidarbha','rm','mature',15,12,8,98,'natwar'],
  ['pankaj','Pankaj Jauhari','Vidarbha','jr','launch',12,9,4,99,'natwar'],
  ['akshay','Akshay Shivhare','Raipur','se','ramp',3,2.5,1.2,100,'natwar'],
  ['nita','Nita Rahate','Vidarbha','jr','launch',6,4.5,1.2,97,''],
  ['akash','Akash Jain','Raipur','se','mature',5,2.8,1.5,98,'']
  ].map(([id,name,city,role,stage,t,b,a,msp,manager])=>({id,name,city,role,stage,target:t*1e5,manager,personal:true,team:id==='natwar',mode:'linked',joined:id==='pankaj'?'2026-11-01':'2025-02-01',own:scenario(t*1e5,b*1e5,a*1e5,msp),manual:scenario(30e5),sample:true}))
  return {schema:1,slabRevision:2,people,policy,versions:[clone(policy)],ref:0,selected:people[0].id,date:'2026-12-13'}
}
const validDate=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v
function cycle(a,id,manager){let seen=new Set([id]);while(manager){if(seen.has(manager))return true;seen.add(manager);manager=a.find(x=>x.id===manager)?.manager}return false}
function prevOK(p){
 const o=p.previousScenario;
 if(o===undefined)return true;
 const check=x=>x&&['quick','detail'].includes(x.pricing)&&['target','basic','advanced','msp','standard','floor','invoice','extra'].every(k=>Number.isFinite(x[k])&&x[k]>=0);
 return !!o && Object.keys(o).every(k=>['own','manual','mode','joined','team'].includes(k))&&check(o.own)&&check(o.manual)&&validDate(o.joined)&&typeof o.team==='boolean'&&['linked','manual'].includes(o.mode)
}
function valid(s){
 if(!s||s.schema!==1||!validDate(s.date)||!Array.isArray(s.people)||!Array.isArray(s.versions)||!Number.isInteger(s.ref)||!s.versions[s.ref]||[s.policy,...s.versions].some(p=>E.validate(p).length||!validDate(p.effective)))return false
 const ids=new Set(s.people.map(p=>p.id)),num=n=>Number.isFinite(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER
 return ids.size===s.people.length&&s.people.every(p=>prevOK(p)&&p.id&&p.name.trim()&&['id','name','city','manager','stage','role'].every(k=>typeof p[k]==='string')&&validDate(p.joined)&&num(p.target)&&p.target>0&&(!p.manager||ids.has(p.manager))&&!cycle(s.people,p.id,p.manager)&&['manual','linked'].includes(p.mode)&&typeof p.personal==='boolean'&&typeof p.team==='boolean'&&[p.own,p.manual].every(x=>['quick','detail'].includes(x.pricing)&&['basic','advanced','target','invoice','floor','standard','extra','msp'].every(k=>num(x[k]))))
}
let s=initial(),storageOK=true,protect=false, page='overview',toastId
try{const saved=localStorage.getItem(key);if(saved){const parsed=JSON.parse(saved);if(valid(parsed))s=parsed;else protect=true}}catch{storageOK=false;protect=true}
// Apply the new schedule once to a browser's previous standard draft only.
// A restored backup, a saved comparison or an explicitly loaded copy stays as it was.
if(!s.slabRevision){
 const previous=[[80,.5,.75],[100,1,1.5],[110,1.7,2.55],[125,2.8,4.2],[150,3.5,5.25]]
 const unchanged=rows=>rows.length===previous.length&&rows.every(({from,basic,advanced},i)=>{
   const [start,base,high]=previous[i]
   return from===start&&basic===base&&Math.abs(advanced-high)<1e-9
 })
 const draft=s.policy
 if(draft.name==='Standard'&&draft.advancedLink&&draft.advancedFactor===150&&unchanged(draft.bands)){
   const defaults=E.defaults()
   draft.bands=defaults.bands
   if(draft.teamLinked&&unchanged(draft.teamBands))draft.teamBands=defaults.teamBands
   draft.name='Three slabs'
   toast('The draft now uses three slabs. Saved versions are unchanged.')
 }
 s.slabRevision=2
}
const selected=()=>s.people.find(x=>x.id===s.selected)||s.people[0]
const pick=id=>{s.selected=id;save()}
function toast(msg){const host=$('#toast');host.textContent=msg;host.classList.add('visible');clearTimeout(toastId);toastId=setTimeout(()=>host.classList.remove('visible'),3600)}
function save(){
 if(!protect)try{localStorage.setItem(key,JSON.stringify(s));storageOK=true}catch{storageOK=false}
 const status=$('#localStatus');if(status)status.innerHTML=!storageOK||protect?'Use a backup to keep changes':page==='person'?'Save the form to update People.':'<i class="dot"></i>Saved on this device'
 const title=$('#draftname');if(title)title.textContent=s.policy.name
}
function download(filename,content,mime='text/plain'){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type:mime}));a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
const selectPerson=()=>`<select class="compact" data-person aria-label="Employee">${options(s.people.map(x=>[x.id,x.name]),s.selected)}</select>`
const reference=()=>`<select data-ref class="compact" aria-label="Saved comparison policy">${options(s.versions.map((p,i)=>[i,p.name]),s.ref)}</select>`
const policyTools=()=>`<section class="card pad between wrap"><div class="row wrap"><span class="hint">Compare with</span>${reference()}</div><div class="row wrap">${btn('load','Edit a copy','copy','btn small')}${btn('defaults','Reset','reset','btn small')}${btn('version','Save version','save','btn primary small')}</div></section>`
let editor
const pages={person:['People','Add person','Review the bonus before saving.'],overview:['Overview','Bonus overview','Compare estimated monthly payouts for the same people and collections.'],people:['People','People','Set targets and reporting lines. Use the simulator to enter collections.'],simulator:['Simulator','Bonus simulator','See how each slab pays and what adding a junior changes.'],settings:['Settings','Policy settings','Valid edits update your draft immediately. Saved versions stay unchanged.'],plan:['Plans','Employee plans','Preview a private, standalone plan for one person.']}
function navigate(n){if(!pages[n]||(n==='person'&&!editor))return;if(n!=='person')editor=null;page=n;render();window.scrollTo(0,0)}
function render(){
 if(!selected()||selected().id!==s.selected)s.selected=selected()?.id||''
 const people=s.people,hasSample=people.some(x=>x.sample)
 const active=page==='person'?'people':page
 const nav=k=>`<button data-act="go" data-val="${k}" class="navlink ${k===active?'active':''}" ${k===active?'aria-current="page"':''}>${icon(k)}<span>${pages[k][0]}</span></button>`
 $('#rail').innerHTML=`<div class="brand"><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="#086c60" rx="12"/><path d="M9 28v-7h5v7zm8 0V15h5v13zm8 0V9h5v19z" fill="#e2fff4"/><circle cx="11.5" cy="13" r="3.2" fill="#f2ce7d"/></svg>Incentive<br>Studio</div><div class="rail-section">Workspace</div>${['overview','people','simulator'].map(nav).join('')}<div class="rail-section">Policy</div>${nav('settings')}${nav('plan')}<div class="rail-bottom"><button data-act="data" class="navlink">${icon('data')}<span>Data<span class="hide-phone"> & backups</span></span></button><div class="local" id="localStatus"></div></div>`
 $('#bar').innerHTML=`<div class="bar-name">${icon('plan')}<span class="label muted">Draft</span><b id="draftname">${esc(s.policy.name)}</b>${hasSample?btn('sample','Sample data','','tag sample'):''}</div><label class="date"><span>As of</span><input aria-label="Assessment date" type="date" value="${esc(s.date)}" id="date"></label>`
 if(page==='person'){
  pages.person[1]=editor.original?'Edit person':'Add person'
  pages.person[2]=''
 }
 const top=page==='person'?btn('cancel-person','Back to '+pages[editor.from][0],'','link'):page==='overview'?btn('go','Test a bonus','simulator','btn primary','simulator'):page==='people'?btn('edit','Add person','plus','btn primary'):page==='simulator'&&people.length?btn('go','Preview plan','plan','btn','plan'):''
 $('#heading').innerHTML=`<div><h1>${pages[page][1]}</h1><p>${pages[page][2]}</p></div>${top}`
 const root=document.createElement('div');root.id='root';$('#root').replaceWith(root)
 if(page==='person')drawPerson(root)
 else if(!people.length&&page!=='settings')root.innerHTML=`<section class="card empty"><h2>Add your first employee</h2><p class="hint">Start with a target and try different collection amounts.</p>${btn('edit','Add person','plus','btn primary')} ${btn('sample','Try sample data')}</section>`
 else ({overview:overview,people:directory,simulator:window.drawSimulator,settings:window.drawSettings,plan:window.drawPlan})[page](root)
 save()
 if(!storageOK||protect)$('#heading').insertAdjacentHTML('beforeend','<p class="warning">Automatic saving is unavailable. Download a backup from Data before closing.</p>')
 if(people.some(e=>!s.policy.roles.some(x=>x.id===e.role)||!s.policy.stages.some(x=>x.id===e.stage)))$('#heading').insertAdjacentHTML('beforeend','<div class="warning">Some assignments are missing in this draft. Their missing factors use 100%. Reassign those people before issuing plans.</div>')
 if(page==='overview'&&people.some(e=>e.previousScenario))$('#heading').insertAdjacentHTML('beforeend','<div class="warning">Includes simulator presets. Restore original inputs in the simulator to remove their impact.</div>')
 if(page==='overview'&&people.some(e=>!s.versions[s.ref].roles.some(x=>x.id===e.role)||!s.versions[s.ref].stages.some(x=>x.id===e.stage)))$('#heading').insertAdjacentHTML('beforeend','<div class="warning">A role or stage is missing in the saved version. Its comparison uses 100% for that factor.</div>')
 document.title=pages[page][1]+' · Incentive Studio'
}
function role(e){return s.policy.roles.find(x=>x.id===e.role)?.name||'Assign role'}
function nameCell(e){return `<button class="person" data-act="test" data-val="${esc(e.id)}"><span class="avatar">${esc(e.name.trim().split(/\s+/).slice(0,2).map(a=>a[0]).join('').toUpperCase())}</span><span><strong>${esc(e.name)}</strong><small>${esc(role(e))} · ${money(e.target)}</small></span></button>`}
const delta=v=>`<span class="${v>0?'up':v<0?'down':'muted'}">${v>0?'+':''}${money(v)}</span>`
const measure=(e,p)=>E.evaluate(p,e,s.people,s.date)
function comparison(){return s.people.map(e=>({e,b:measure(e,s.versions[s.ref]),d:measure(e,s.policy),amount:e.own.basic+e.own.advanced}))}
function overview(root){
 const rows=comparison(), total=f=>sum(rows,f), amount=total(x=>x.amount),old=total(x=>x.b.total),cost=total(x=>x.d.total),own=total(x=>x.d.personal.total),budget=s.policy.budget,excess=total(x=>Math.max(0,x.amount-x.e.target)),zero=rows.filter(x=>!x.d.total).length, manual=rows.some(x=>x.e.team&&x.e.mode==='manual')
 const missing=rows.filter(({e,d})=>(e.personal&&d.personal.invalid)||(e.team&&d.team.invalid))
 const fail=rows.filter(({e,d})=>e.personal&&e.own.advanced<d.personal.minimum).length
 const all=rows.filter(x=>x.e.own.pricing==='detail')
 const metric=(title,num,tip,i)=>`<article class="card metric pad"><div class="between"><p>${title}</p><span class="tag good">${icon(i)}</span></div><div class="money">${num}</div><div class="hint">${tip}</div></article>`
 const fact=(k,v)=>`<div><div class="hint">${k}</div><strong>${v}</strong></div>`
 root.innerHTML=`<div class="stack">
 <section class="hero"><div><span class="eyebrow">Estimated monthly payout</span><div class="value">${money(cost)}</div><p class="hint">${cost===old?'Same as':(cost>old?'+':'')+money(cost-old)+' vs'} ${esc(s.versions[s.ref].name)} · ${rows.length} ${rows.length===1?'person':'people'}</p></div>
 <div><div class="between"><span class="key"><i class="swatch"></i>Personal</span><span class="key"><i class="swatch gold"></i>Team</span></div><div class="mixbar">${cost?`<i style="flex:${own}"></i><i style="flex:${cost-own}"></i>`:''}</div><div class="between"><strong>${money(own)}</strong><strong>${money(cost-own)}</strong></div></div></section>
 <div class="grid3">${metric('Collections',money(amount),amount?pct(cost/amount*100)+' paid as incentives':'No collections yet','chart')}${metric('Earning a bonus',(rows.length-zero)+' <small class="muted">/ '+rows.length+'</small>',zero?zero+' with no payout':'Everyone qualifies','people')}${metric('Monthly budget',money(budget),budget>=cost?money(budget-cost)+' remaining':'<span class="down">'+money(cost-budget)+' over budget</span>','wallet')}</div>
 ${missing.length?`<div class="warning">${missing.length} incomplete calculation(s). Check the flagged people before using these totals.</div>`:''}
 <section class="card list"><div class="pad between wrap"><div><h2>Bonus by person</h2><p class="hint" style="margin-top:4px">Select a name to explore the calculation.</p></div><div class="row wrap"><span class="hint">Compare with</span>${reference()}</div></div>
 <div class="scroll"><table><thead><tr><th>Employee · target</th><th class="hide-phone">Achievement</th><th class="num">Saved</th><th class="num">Draft</th><th class="num">Change</th><th class="hide-phone"></th></tr></thead><tbody>${rows.map(({e,b,d,amount})=>`<tr><td>${nameCell(e)}${missing.some(x=>x.e===e)?'<span class="tag sample">Check inputs</span>':''}</td><td class="hide-phone"><div class="row"><div class="progress"><i class="${amount<e.target?'low':''}" style="width:${Math.min(100,100*amount/e.target)}%"></i></div>${fmt(amount*100/e.target,1)}%</div></td><td class="num">${money(b.total)}</td><td class="num"><b>${money(d.total)}</b></td><td class="num">${delta(d.total-b.total)}</td><td class="hide-phone num">${btn('test','<span class="tiny">Test</span>','chevron','ghost',e.id)}</td></tr>`).join('')}</tbody></table></div>
 <div class="between wrap pad line">${btn('csv','Export CSV','download','btn small')}${btn('go','Adjust rates '+icon('arrow'),'','link','settings')}</div></section>
 <details class="card pad"><summary>Cost and eligibility details</summary><div class="mini-facts">${fact('Average payout',money(cost/rows.length))}${fact('Bonus as a share of payments above target',excess?pct(cost*100/excess):'No excess')}${fact('Too little collected from high margin products',fail)}${fact('Bonus lost to low prices',money(total(({d,e})=>(d.personal.eligible?Math.max(0,-d.personal.adjustment):0)+(e.team&&d.team.eligible?Math.max(0,-d.team.adjustment)*s.policy.teamFactor/100:0))))}${fact('Cost of extra contractor points',all.length?money(sum(all,x=>x.e.own.extra)):'No detailed data')}</div>
 <p class="hint gapTop">For the comparison above, we add only the amount each junior collected beyond their own target. The product check counts personal bonuses. Extra contractor points include only people using bills (${all.length} of ${rows.length}). ${manual?'Manual teams add manager bonuses only. Their juniors are excluded unless listed individually.':''}</p></details>
 ${rows.some(x=>x.e.sample)?`<p class="hint">Sample targets, reporting lines and performance are illustrative. ${btn('sample','Manage examples','','link')}</p>`:''}</div>`
}
function directory(root){
 root.innerHTML=`<section class="card list directory"><div class="pad between wrap"><h2>${s.people.length} ${s.people.length===1?'employee':'employees'}</h2><input class="compact" type="search" id="search" placeholder="Search by name or region" aria-label="Search people"></div><div class="scroll"><table><thead><tr><th>Employee · target</th><th>Region</th><th>Stage</th><th>Reports to</th><th class="num">Actions</th></tr></thead><tbody>${s.people.map(e=>`<tr data-search="${esc((e.name+' '+e.city).toLowerCase())}"><td>${nameCell(e)} ${e.sample?'<small class="tiny">Sample</small>':''}</td><td>${esc(e.city)||'—'}</td><td>${esc(s.policy.stages.find(x=>x.id===e.stage)?.name||'Assign stage')}</td><td>${esc(s.people.find(x=>x.id===e.manager)?.name||'—')}</td><td class="num">${btn('edit','Edit','edit','btn small',e.id)} ${btn('plan','Plan','plan','btn small',e.id)}</td></tr>`).join('')}</tbody></table></div><p hidden class="pad hint" id="nomatch">No matching employees.</p></section>`
 $('#search').oninput=ev=>{let n=0;root.querySelectorAll('[data-search]').forEach(tr=>{tr.hidden=!tr.dataset.search.includes(ev.target.value.trim().toLowerCase());if(!tr.hidden)n++});$('#nomatch').hidden=n>0}
}

const dialog=$('#dialog')
function modal(title,body,action,submit,extra=''){
 if(dialog.open)dialog.close()
 dialog.innerHTML=`<form class="stack"><div class="between"><h2 id="dialog-title">${esc(title)}</h2><button type="button" class="ghost" aria-label="Close" data-act="cancel">${icon('close')}</button></div>${body}<p class="warning" id="error" hidden role="alert"></p>${action?`<div class="between line wrap"><div>${extra}</div><div class="row">${btn('cancel','Cancel')}<button type="submit" class="btn primary">${action}</button></div></div>`:''}</form>`
 dialog.querySelector('form').onsubmit=ev=>{ev.preventDefault();if(!submit)return
 try{const result=submit(new FormData(ev.currentTarget));if(result!==false){dialog.close();render()}}catch(err){$('#error').textContent=err.message;$('#error').hidden=false}}
 dialog.showModal()
}
function confirmChange(title,message,action,cb){modal(title,`<p>${esc(message)}</p>`,action,cb)}
function edit(id){
 const original=s.people.find(x=>x.id===id),p=s.policy,target=p.roles[0].targets[0]
 const initial=original||{id:randomId(),name:'',role:p.roles[0].id,stage:p.stages[0].id,city:'',target,manager:'',joined:s.date,personal:true,team:false,mode:'linked',own:scenario(target),manual:scenario(0)}
 editor={original,initial,from:page==='person'?editor.from:page}
 navigate('person')
}
function drawPerson(root){
 const {original,initial:e,from}=editor,p=s.policy
 const choices=(arr,cur)=>options(arr.map(x=>[x.id,x.name]),cur)
 const help=key=>`<p class="field-effect" data-impact="${key}"></p>`
 const field=(key,label,input,effect=true)=>`<div class="person-field"><label>${label}${input}</label>${effect?help(key):''}</div>`
 const toggle=(key,label)=>`<div class="person-field"><label class="choice"><input type="checkbox" name="${key}" ${e[key]?'checked':''}>${label}</label>${help(key)}</div>`
 root.innerHTML=`<form id="person-form" class="person-editor">
   <div data-person-preview>
    <button type="button" class="link how-jump" data-how-jump>See how the bonus is worked out ↓</button>
    <section class="person-section">
     <h2>About the person</h2>
     ${field('name','Employee name',`<input required name="name" maxlength="100" value="${esc(e.name)}" placeholder="Full name">`,false)}
     ${field('city','City or region (optional)',`<input name="city" value="${esc(e.city)}" maxlength="100">`,false)}
     ${e.sample?'<p class="hint">This person will stay in the sample data.</p>':''}
    </section>
    <section class="person-section">
     <h2>What they can earn</h2>
     ${field('role','Designation',`<select name="role">${choices(p.roles,e.role)}</select>`)}
     ${field('stage','City stage',`<select name="stage">${choices(p.stages,e.stage)}</select>`)}
     ${field('joined','Joining date',`<input required type="date" name="joined" max="${s.date}" value="${esc(e.joined)}">`)}
     <div class="person-field">
      <label>Monthly target<select name="preset"></select></label>
      <label id="custom-target">Custom target in rupees<input type="text" data-inr inputmode="numeric" name="target" value="${INR.fmt(e.target)}" required aria-describedby="target-error"></label>
      <p id="target-error" class="tiny down" role="alert" hidden>Enter a positive target in whole rupees.</p>
      ${help('target')}
     </div>
     ${toggle('personal','Earn a bonus on personal collections')}
    </section>
    <section class="person-section">
     <h2>Reporting and team bonus</h2>
     ${field('manager','Reports to',`<select name="manager"><option value="">No reporting manager</option>${choices(s.people.filter(x=>!cycle(s.people,e.id,x.id)),e.manager)}</select>`)}
     ${toggle('team','Earn a bonus on team collections')}
     <div id="modebox">${field('mode','Where do team figures come from?',`<select name="mode">${options([['linked','Juniors’ records'],['manual','Totals typed in Simulator']],e.mode)}</select>`)}</div>
    </section>
   </div>
   <aside class="how card" data-how aria-label="How the bonus is worked out"></aside>
   <div class="between wrap person-actions">
    <div>${original?btn('remove','Delete','trash','btn danger',e.id):''}</div>
    <div class="row">${btn('cancel-person','Cancel')}<button type="submit" class="btn primary">${original?'Save changes':'Add person'}</button></div>
   </div>
 </form>`
 const form=$('#person-form'),f=form.elements
 const panels=Object.fromEntries(Array.from(form.querySelectorAll('.field-effect'),d=>[d.dataset.impact,d]))
 const how=form.querySelector('[data-how]')
 function explain(key,text,error=false){
  const panel=panels[key]
  panel.textContent=text
  panel.classList.toggle('has-error',error)
 }
 form.querySelector('[data-how-jump]').onclick=()=>how.scrollIntoView?.({block:'start'})
 form.addEventListener('focusin',event=>{if(event.target.name)how.dataset.focus=event.target.name})
 let lastRole=f.role.value
 function preset(reset){
  const t=p.roles.find(x=>x.id===f.role.value).targets
  // A new designation replaces only a suggested target, never an amount typed by hand.
  const suggested=p.roles.find(x=>x.id===lastRole)?.targets||[]
  lastRole=f.role.value
  if(reset&&suggested.includes(INR.read(f.target.value))){f.target.value=INR.fmt(t[0]);f.target.setCustomValidity('')}
  const value=INR.read(f.target.value)
  f.preset.innerHTML=options([...t.map(x=>[x,money(x)]),['custom','Custom amount']],t.includes(value)?value:'custom')
  $('#custom-target').hidden=f.preset.value!=='custom'
 }
 function read(){
  const target=INR.read(f.target.value)
  return {...e,target,own:{...e.own,target},name:f.namedItem('name').value.trim(),city:f.city.value.trim(),
    joined:f.joined.value,manager:f.manager.value,role:f.role.value,stage:f.stage.value,
    personal:f.personal.checked,team:f.team.checked,mode:f.mode.value}
 }
 function update(){
  const n=read()
  $('#modebox').hidden=!n.team
  f.namedItem('name').setCustomValidity(n.name?'':'Enter a name.')
  const validTarget=n.target>0
  $('#target-error').hidden=validTarget
  const joinedOK=validDate(n.joined)&&n.joined<=s.date
  const managerOK=!cycle(s.people,n.id,n.manager)
  personImpact(n,!!original,explain,joinedOK)
  if(!managerOK)explain('manager','Choose a different manager. A person cannot report to someone they manage.',true)
  howBonusWorks(how,n,{saved:original?E.profile(p,e,s.date,false).rateFactor*100:undefined,joinedOK})
  return validTarget&&joinedOK&&managerOK
 }
 preset(false)
 f.role.onchange=()=>preset(!original)
 f.preset.onchange=()=>{
  const custom=f.preset.value==='custom'
  $('#custom-target').hidden=!custom
  if(custom){f.target.focus();f.target.select()}
  else{f.target.value=INR.fmt(+f.preset.value);f.target.setCustomValidity('')}
 }
 f.target.oninput=()=>{if($('#custom-target').hidden)preset(false)}
 form.oninput=update
 form.onchange=update
 form.onsubmit=event=>{
  event.preventDefault()
  if(!update()||!form.reportValidity())return
  const next=read()
  if(next.previousScenario){next.previousScenario.own.target=next.target;for(const k of ['joined','team','mode'])if(next[k]!==e[k])next.previousScenario[k]=next[k]}
  if(original)s.people[s.people.indexOf(original)]=next;else s.people.push(next)
  s.selected=next.id
  navigate(from)
  toast(original?'Changes saved':'Person added')
 }
 update()
 f.namedItem('name').focus({preventScroll:true})
}
function personImpact(n,editing,explain,joinedOK){
 const p=s.policy
 const personal=E.profile(p,n,s.date,false),team=E.profile(p,n,s.date,true)
 const factor=(list,id)=>pct(list.find(x=>x.id===id)?.factor??100)
 const known=n.target>0
 const share=percent=>money(Math.ceil(n.target*percent/100))
 explain('role','Rate × '+factor(p.roles,n.role)+(editing?'':' · also suggests the target'))
 explain('stage','Rate × '+factor(p.stages,n.stage))
 if(joinedOK){
  const boosted=personal.isNew&&p.newFactor!==p.regularFactor
  explain('joined','Rate × '+pct(personal.tenureFactor)+(boosted?' as a new joiner, until '+lastBoostDay(p,n,s.date):''))
 }else explain('joined','Choose a date on or before the assessment date.',true)

 const start=personal.bands[0].from
 explain('target',!n.personal?'Personal bonus is off. The target still counts for a team.':
  known?`Bonus starts above ${money(Math.floor(n.target*start/100))} (${pct(start)} of target)`:`Bonus starts above ${pct(start)} of target`)
 explain('personal',!n.personal?'Own sales earn nothing.':!personal.min?'No high margin minimum.':
  personal.proportional?`High margin must be ${pct(personal.min)} of collections${known?`. ${share(personal.min)} is always enough`:''}.`:
  `Needs ${known?share(personal.min)+' ('+pct(personal.min)+' of target)':pct(personal.min)+' of target'} from high margin products.`)

 const manager=s.people.find(x=>x.id===n.manager)
 explain('manager',!manager?'Not in a team.':!manager.team?`${manager.name} has no team bonus.`:
  manager.mode==='manual'?`${manager.name} types team totals in the Simulator.`:`Their target and collections count in ${manager.name}’s team.`)
 explain('team',n.team?`Their cut: ${pct(team.shareFactor*100)} of the team’s bonus.`+(team.needsTarget?' Their own target must be met first.':''):'')
 explain('mode',`Team bonus starts above ${pct(team.bands[0].from)} of the team target.`)
}
function removePeople(ids){s.people=s.people.filter(e=>!ids.includes(e.id));for(const e of s.people)if(ids.includes(e.manager))e.manager='';s.selected=selected()?.id||''}
function csv(){
 const clean=v=>'"'+String(typeof v==='string'&&/^[\s]*[=+@-]/.test(v)?"'"+v:v).replace(/"/g,'""')+'"'
 const a=[['Assessment date','Employee','Designation','Region','Sample','Target INR','Collected from low margin products (INR)','Collected from high margin products (INR)','Selling price as % of MSP','Saved policy','Saved INR','Draft policy','Personal INR','Team INR','Draft INR','Change INR','Notes'],...comparison().map(({e,b,d})=>[s.date,e.name,role(e),e.city,e.sample?'Yes':'No',e.target,e.own.basic,e.own.advanced,d.personal.msp,s.versions[s.ref].name,b.total,s.policy.name,d.personal.total,d.team.total,d.total,d.total-b.total,[d.personal.reason,e.team?d.team.reason:''].filter(Boolean).join(' / ')])]
 download('bonus-comparison-'+s.date+'.csv','\ufeff'+a.map(x=>x.map(clean).join(',')).join('\r\n'),'text/csv;charset=utf-8')
}
const backup=()=>download('studio-backup-'+s.date+'.json',JSON.stringify(s,null,2),'application/json')
function data(){
 modal('Data & backups',`<p class="hint">Changes stay in this browser on this device. Moving the HTML file or clearing browser data may hide or remove them. A backup includes everyone and all policy versions. Keep it private.</p>
 ${btn('backup','Download a backup','download','btn primary')}${btn('restore','Restore from a backup','reset')}${btn('csv','Export comparison CSV','chart')}
 <div class="line stack"><div><h3>Example workspace</h3><p class="hint gapTop">The names come from the supplied report. All performance, dates, targets and reporting lines here are examples.</p></div>${btn('sample',s.people.some(x=>x.sample)?'Remove sample people':'Add sample people')}</div>`)
}


const acts={
 go:n=>navigate(n),test:id=>{pick(id);navigate('simulator')},plan:id=>{pick(id);navigate('plan')},edit,'cancel-person':()=>navigate(editor.from),cancel:()=>dialog.close(),csv,data,backup,restore:()=>$('#upload').click(),
 remove:id=>{const e=s.people.find(x=>x.id===id);confirmChange('Delete '+e.name+'?','This removes their simulation. Juniors will stay in the workspace without a reporting manager.','Delete person',()=>{removePeople([id]);page='people';editor=null;window.scrollTo(0,0)})},
 sample:()=>{
 const ids=s.people.filter(x=>x.sample).map(x=>x.id)
 if(ids.length)confirmChange('Remove sample people?','Sample inputs and illustrative reporting lines will be removed. Your own people and policy versions will stay.'+(page==='person'?' Unsaved edits on this page will be discarded.':''),'Remove examples',()=>{
  removePeople(ids)
  if(page==='person'){editor=null;page='people';window.scrollTo(0,0)}
 })
 else {const a=initial().people,dict=Object.fromEntries(a.map(x=>[x.id,randomId()]));for(const e of a){e.manager=dict[e.manager]||'';e.id=dict[e.id];s.people.push(e)}dialog.close();render();toast('Examples added')}
 },
 version:()=>{
  if($('#root .ps-errors')){toast('Fix the highlighted settings before saving a version.');return}
  modal('Save a policy version',`<p class="hint">This saves a copy of the rates and rules. The new copy becomes your comparison policy. People and collections stay the same.</p><label>Version name<input name="version" required maxlength="80" value="${esc(s.policy.name+(s.versions.some(p=>p.name===s.policy.name)?' '+(s.versions.length+1):''))}"></label>`,'Save version',fd=>{
   const name=fd.get('version').trim();if(!name||s.versions.some(p=>p.name.toLowerCase()===name.toLowerCase()))throw Error('Enter a unique version name.')
   s.policy={...s.policy,name};s.versions.push(clone(s.policy));s.ref=s.versions.length-1;toast('Policy version saved')
  })
 },
 load:()=>confirmChange('Edit a copy of '+s.versions[s.ref].name+'?','The current working draft will be replaced. Saved versions and assigned targets are unaffected.','Load copy',()=>{s.policy=clone(s.versions[s.ref])}),
 defaults:()=>confirmChange('Restore starting settings?','Replace all draft settings with the defaults, including the three slabs at 80%, 100% and 140%. People and saved versions stay in place.','Restore defaults',()=>{s.policy=E.defaults()})
}
document.addEventListener('keydown',ev=>{
 if(page==='person'&&!dialog.open&&ev.key==='Escape')navigate(editor.from)
})
document.addEventListener('click',ev=>{const t=ev.target.closest('[data-act]');if(t&&acts[t.dataset.act])acts[t.dataset.act](t.dataset.val)})
document.addEventListener('change',ev=>{
 const t=ev.target
 if(t.matches('[data-person]')){pick(t.value);render()}
 else if(t.matches('[data-ref]')){s.ref=+t.value;render()}
 else if(t.id==='date'){if(!validDate(t.value)||s.people.some(e=>e.joined>t.value)){t.value=s.date;toast('Choose a date on or after everyone’s joining date.');return}s.date=t.value
   if(page==='person'){
    const form=$('#person-form')
    form.elements.joined.max=s.date
    form.dispatchEvent(new Event('input'))
    save()
   }else render()}
})
$('#upload').onchange=async ev=>{
 const file=ev.target.files[0];if(!file)return;ev.target.value=''
 try{
  const obj=JSON.parse(await file.text());if(!valid(obj))throw Error()
  confirmChange('Restore this workspace?',`This backup contains ${obj.people.length} people and ${obj.versions.length} saved versions. It will replace your current workspace.`,'Restore backup',()=>{s=obj;s.slabRevision=2;protect=false;page='overview';toast('Backup restored')})
 }catch{modal('Could not restore backup','<p>Choose a valid Incentive Studio JSON backup. Your current workspace is unchanged.</p>')}
}
window.App={get state(){return s},esc,money,lakh,pct,icon,toast,save,render,navigate,pick,edit,download,policyTools,selectPerson}
render()

}
