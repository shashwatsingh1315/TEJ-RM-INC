(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const json = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const money = n => '₹' + Math.round(n || 0).toLocaleString('en-IN');


  // Runs inside the downloaded file. It draws the same cards as the Simulator from the engine's figures.
  function employeeRuntime(config) {
    const core=makeCore(),INR=rupeeFields(),{pct}=simFormat(),guide=bonusGuide(pct)
    const byId=id=>document.getElementById(id),root=document.querySelector('.sim-page')
    const sides=[['own','p-',config.personalRules,config.personalTarget],['team','t-',config.teamRules,config.teamTarget]].filter(side=>byId(side[1]+'pricing'))
    function read(prefix) {
      const data={pricing:byId(prefix+'pricing').value}
      for(const k of ['basic','advanced','invoice','floor','extra','standard','msp']){
        const el=byId(prefix+k)
        data[k]=el.value===''&&k!=='msp'?0:k==='msp'?el.valueAsNumber:INR.read(el.value)
      }
      return data
    }
    function update(){
      const own=byId('p-pricing')?read('p-'):null
      const met=own?own.basic+own.advanced>=config.personalTarget:true
      const results={}
      let rates=''
      for(const [key,prefix,rules,target] of sides){
        const team=key==='team',x={...read(prefix),target},targetMet=team?met:true
        const result=core.calc(rules,x,targetMet)
        results[key]=result
        byId(prefix+'quick').hidden=x.pricing==='detail'
        byId(prefix+'detail').hidden=x.pricing==='quick'
        const known=Number.isFinite(x.basic+x.advanced)
        const bonus=result.invalid?simProblem(x).bonus:rules.enabled?simMoney(result.total):'Off'
        simCardUpdate(root,key,{rule:rules,x,result,team,met:targetMet,inUse:true,bonus})
        const panel=byId(prefix+'pricing').closest('details')
        panel.querySelector('[data-price-label]').textContent=result.invalid&&known?guide.priceLabel(result):''
        const effect=panel.querySelector('[data-price-effect]')
        effect.textContent=known?guide.effect(rules,result):''
        effect.classList.toggle('is-loss',!result.invalid&&rules.enabled&&result.retained<100&&result.msp<rules.msp.required-rules.msp.tolerance)
        panel.querySelector('[data-bill-summary]').textContent=guide.billSummary(x,rules,result)
        const working=byId(prefix+'formula').querySelector('[data-math]')
        const opened=Array.from(working.querySelectorAll('details[data-slab][open]'),d=>d.dataset.slab)
        working.innerHTML=result.invalid?'<p class="hint">'+simProblem(x).title+'.</p>':!rules.enabled?'<p class="hint">Your own sales do not earn a bonus.</p>':simBreakdown(rules,x,result,team,targetMet,{pct})
        working.querySelectorAll('details[data-slab]').forEach(d=>{d.open=opened.includes(d.dataset.slab)})
        const whole=known?x:{...x,basic:0,advanced:0}
        rates+=simRateCard(rules,whole,team,{icon:config.icons[key]})
      }
      const broken=sides.find(side=>results[side[0]].invalid)
      const total=broken?simProblem(read(broken[1])).bonus:simMoney(Object.values(results).reduce((sum,result)=>sum+result.total,0))
      const parts=config.personalRules.enabled&&config.teamRules?[['own','Personal bonus'],['team','Team bonus']].map(([key,name])=>({key,name,icon:config.icons[key],value:results[key].invalid?'—':simMoney(results[key].total)})):[]
      byId('hero').innerHTML=simHero({label:'Your estimated bonus',total,totalId:'total',parts})
      root.querySelector('[data-rates-body]').innerHTML=rates
    }
    const fields=()=>[...document.querySelectorAll('.sim-pair input, .sim-pair select')]
    // A value set by the page is valid, so it must not keep an earlier error's red border.
    const put=(el,value)=>{el.value=value;if(el.setCustomValidity)el.setCustomValidity('')}
    document.addEventListener('input',event=>{
      const el=event.target
      if(el.dataset.slide)put(byId(el.dataset.slide),INR.fmt(+el.value))
      else{
        const slider=el.id&&document.querySelector('[data-slide="'+el.id+'"]'),amount=slider?INR.read(el.value||'0'):NaN
        if(slider&&Number.isFinite(amount)){if(amount>+slider.max)slider.max=amount;slider.value=amount}
      }
      update()
    })
    document.addEventListener('change',update)
    document.addEventListener('click',event=>{
      const jump=event.target.closest('[data-jump]')
      if(jump)root.querySelector('[data-zone="'+jump.dataset.jump+'"]').scrollIntoView?.({block:'start'})
    })
    byId('print').onclick=()=>window.print()
    byId('reset').onclick=()=>{
      fields().forEach(el=>{
        if(el.dataset.max)el.max=el.dataset.max
        put(el,el.tagName==='SELECT'?'quick':el.defaultValue)
      })
      document.querySelectorAll('.price-check, .calc-callout').forEach(el=>el.open=false)
      update()
    }
    byId('example').onclick=()=>{
      const entered=fields().some(el=>el.value!==(el.tagName==='SELECT'?'quick':el.defaultValue))
      if(entered&&!window.confirm('Replace the amounts you entered with an example?'))return
      byId('reset').click()
      const demo=config.example
      const fill=(id,value)=>{
        put(byId(id),INR.fmt(value))
        const slider=document.querySelector('[data-slide="'+id+'"]')
        slider.max=Math.max(+slider.max,value);slider.value=value
      }
      if(config.teamRules&&config.teamRules.needsTarget&&!config.personalRules.enabled)fill('p-basic',config.personalTarget)
      fill(demo.prefix+'basic',demo.basic)
      fill(demo.prefix+'advanced',demo.advanced)
      if(config.teamExample){fill('t-basic',config.teamExample.basic);fill('t-advanced',config.teamExample.advanced)}
      update()
      const working=byId(demo.prefix+'formula')
      working.closest('.sim-panel').querySelector('[data-amounts]').open=true
      working.open=true
      // No focus: it would raise the phone keyboard over the answer.
    }
    // Paper has nothing to click, so every fold is open while printing.
    window.addEventListener('beforeprint',()=>{
      for(const fold of document.querySelectorAll('details:not([open])')){fold.dataset.printOnly='';fold.open=true}
    })
    window.addEventListener('afterprint',()=>{
      for(const fold of document.querySelectorAll('[data-print-only]')){fold.open=false;delete fold.dataset.printOnly}
    })
    window.addEventListener('message',event=>{if(event.source===window.parent&&event.data==='print-employee-plan')window.print()})
    update()
  }

  // One card of the plan: amounts first, then conditions, prices and the working.
  function planCard(key,prefix,rules,target,p,enabled,open) {
    const team=key==='team'
    const cash=(k,name)=>`<div class="cash-control ${k==='basic'?'low':'high'}"><label for="${prefix+k}">${name} product (₹)</label>
      <input id="${prefix+k}" type="text" data-inr inputmode="numeric" value="0">
      <input type="range" aria-label="${name} product slider" min="0" max="${target*2}" data-max="${target*2}" step="1000" data-slide="${prefix+k}" value="0"></div>`
    const names=['basic','advanced'].filter(k=>p[k+'Examples']).map(k=>`<span><b>${k==='basic'?'Low margin':'High margin'} products</b> · ${esc(p[k+'Examples'])}</span>`).join('')
    const note=team?'Enter what your team collected. Leave your own sales out.':
      enabled?'Enter payments received from customers this month. Leave unpaid bills out.':'Your own sales do not earn a bonus. Enter them to check your target, which the team bonus needs.'
    const title=team?'Team’s collection':'Personal collection'
    return simCard({key,title,icon:App.icon(team?'people':'user'),folds:
      simFold('Amounts collected',`<p class="hint">${note}</p>${names?`<div class="sim-products product-key">${names}</div>`:''}
        <div class="pair-input">${cash('basic','Low margin')}${cash('advanced','High margin')}</div>`,{attr:`data-amounts="${key}"`,open})+
      simFold('Conditions',`<div data-checks-${key}></div>`,{attr:`data-conditions="${key}"`})+
      priceForm({msp:100,pricing:'quick'},prefix,rules.msp,false)+
      simFold(`How your ${team?'team':'personal'} bonus works`,'',{cls:'calc-callout',attr:`id="${prefix}formula"`}).replace('<div class="fold-body">','<div class="fold-body" data-math>')})
  }

  window.employeeHTML=function(p,e,people,date){
    const pr=E.profile(p,e,date,false),teamTarget=e.team?E.scope(e,people,true).target:0
    const tr=teamTarget?E.profile(p,e,date,true):null
    const r=pr.enabled?pr:tr||pr, t=pr.enabled?e.target:teamTarget
    const {pct}=simFormat(),guide=bonusGuide(pct),m=r.msp
    // An example that meets the high margin minimum, whatever it is set to.
    const sample=(rules,target)=>({basic:target,advanced:Math.max(Math.round(target*.4),Math.ceil(target*rules.min/100))})
    const example={prefix:pr.enabled?'p-':'t-',...sample(r,t),pricing:'quick',msp:100,target:t}
    const worked=E.calc(r,example,true)
    // The file needs the finished rates, not the factors behind them.
    const forFile=rules=>{if(!rules)return rules;const {rateFactor,tenureFactor,isNew,...kept}=rules;return kept}
    const icons={own:App.icon('user'),team:App.icon('people')}
    const config={personalRules:forFile(pr),personalTarget:e.target,teamRules:forFile(tr),teamTarget,example,teamExample:pr.enabled&&tr?sample(tr,teamTarget):null,icons}
    // Rates are written into the page so they can be read even where scripts do not run.
    const table=(pr.enabled?simRateCard(pr,{target:e.target,basic:0,advanced:0},false,{icon:icons.own}):'')+(tr?simRateCard(tr,{target:teamTarget,basic:0,advanced:0},true,{icon:icons.team}):'')
    const shown=pr.enabled||!!tr?.needsTarget
    const price=guide.priceRule(m,E.retention)+(m.min||m.max!==100?' After the price check, you keep between '+pct(m.min)+' and '+pct(m.max)+' of your bonus.':'')
    const shared=[simFormat,simProblem,simMoney,simMix,simMeter,simHighGap,simNextStep,simConditions,simChecks,simBreakdown,simHero,simCardUpdate,simRateCard,rupeeFields,makeCore,bonusGuide]
    const script=shared.map(String).join('\n')+'\n('+employeeRuntime.toString()+')('+json(config)+');'
    return `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Monthly bonus · ${esc(e.name)}</title><style>${designCSS}</style></head>
    <body class="plan"><main><div class="sim-page">
    <header class="plan-head"><div><p class="plan-kind">${e.sample||e.previousScenario?'Sample plan':'Monthly bonus plan'} · ${esc(new Date(date+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}))}</p>
      <h1>${esc(e.name)}</h1><p>${esc(p.roles.find(x=>x.id===e.role)?.name||'')} · ${pr.enabled?'Monthly':'Team'} target ${money(t)}</p></div>
      <button class="btn" id="print" type="button">${App.icon('print')} Print / save PDF</button></header>
    <noscript><p class="warning">Open this file in a web browser such as Chrome or Safari to work out your bonus.</p></noscript>
    <div class="qualify">${pr.enabled?`<p>${guide.rule(pr,e.target)}</p>`:''}${tr?`<p>${guide.rule(tr,teamTarget,true)}${tr.needsTarget?` The team bonus is paid only if your own collections reach ${money(e.target)}.`:''}</p>`:''}</div>
    <section class="payout" id="hero" data-sim-output aria-live="polite"></section>
    <div class="plan-actions"><button class="link" id="example" type="button">Try an example</button><button class="link" id="reset" type="button">Clear amounts</button></div>
    <div class="sim-pair">${shown?planCard('own','p-',pr,e.target,p,pr.enabled,true):''}${tr?planCard('team','t-',tr,teamTarget,p,true,!pr.enabled):''}</div>
    <details class="card sim-rates"><summary><span>Bonus table <small>Rates by product and slab</small></span></summary><div data-rates-body>${table}</div></details>
    <details class="card plan-rules"><summary><span>Example, price rules and terms</span></summary>
      <section class="worked ${pr.enabled?'zone-self':'zone-team'}"><h2>Example ${pr.enabled?'personal':'team'} bonus</h2>
        <p>${simMoney(example.basic)} from low margin products + ${simMoney(example.advanced)} from high margin products = <b>${simMoney(worked.collections)}</b> collected, at MSP.</p>
        ${simBreakdown(r,example,worked,!pr.enabled,true,{pct})}</section>
      <section><h2>How selling prices affect your bonus</h2>
        <p>We compare this month’s bills with the company’s minimum selling price (MSP) for those goods. Higher prices on some sales can cover lower prices on others.</p>
        <p>${guide.points(m)}</p><p>${price}</p>
        ${m.share?`<p>For sales above ${pct(m.required)} of MSP, the bonus includes ${pct(m.share)} of the extra value${tr?' before your cut applies':''}. Use bills to include this.</p>`:''}</section>
      <section class="terms"><h2>Plan terms</h2><p>${esc(p.terms).replace(/\n/g,'<br>')}</p>
        <p class="hint">Effective ${esc(new Date(p.effective+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}))}. Slabs are shown rounded. We use exact amounts before rounding each bonus to the nearest rupee.</p></section>
    </details>
    </div></main><script>${script}<\/script></body></html>`
  }

  window.drawPlan = function (root) {
    const state = App.state, person = state.people.find(x => x.id === state.selected) || state.people[0];
    root.innerHTML = '<div class="plan-toolbar card pad"><div><h2>Review before sharing</h2><p class="hint">The download contains only the selected person’s plan and a blank calculator.</p></div><div class="plan-controls"><label>Person '+App.selectPerson()+'</label><div class="row"><button class="btn" data-plan-print type="button">'+App.icon('print')+' Print / save PDF</button><button class="btn primary" data-plan-download type="button">'+App.icon('download')+' Download plan</button></div></div></div>'+(person ? '<div class="plan-preview-label"><div><strong>Plan preview</strong><span>Effective '+esc(state.policy.effective)+'</span></div><span class="hint hide-phone">Try the calculator below</span></div><iframe class="plan-preview" title="Personalised employee plan preview" sandbox="allow-scripts allow-modals"></iframe>' : '<div class="card pad">Add a person to generate a plan.</div>');
    if (!person) return;
    const errors = E.validate(state.policy);
    if(person.previousScenario)root.querySelector('.plan-preview-label').insertAdjacentHTML('afterend','<p class="warning">A simulator preset is active. Restore the original inputs in the simulator before sharing an official plan.</p>');
    if(person.team && !E.scope(person,state.people,true).target)errors.push('Assign juniors or enter a team target in the simulator.');
    if(!person.team && !person.personal)errors.push('Enable a personal or team bonus in People.');
    if(!state.policy.roles.some(x=>x.id===person.role)||!state.policy.stages.some(x=>x.id===person.stage))errors.push('Assign a current designation and stage in People.');
    if (errors.length) { root.querySelector('.plan-preview-label').insertAdjacentHTML('afterend','<p class="plan-error">Before generating a plan, check the following. '+esc(errors[0])+'</p>'); root.querySelectorAll('[data-plan-print],[data-plan-download]').forEach(b => b.disabled = true); return; }
    const html = window.employeeHTML(state.policy,person,state.people,state.date);
    const frame = root.querySelector('iframe'); frame.srcdoc = html;
    root.querySelector('[data-plan-download]').addEventListener('click', () => App.download('incentive-plan-'+(person.name.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase() || 'employee')+'.html',html,'text/html'));
    root.querySelector('[data-plan-print]').addEventListener('click', () => frame.contentWindow.postMessage('print-employee-plan', '*'));
  };
})();
