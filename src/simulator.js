(function () {
  'use strict';
  var desired = 15000, mix = 30, inspect = 65, lastId = '';
  var h = function(x){return App.esc(String(x == null ? '' : x));};
  var money = function(x){return App.money(Number.isFinite(x)?x:0);};
  var clone = function(x){return JSON.parse(JSON.stringify(x));};
  const {rounded,pct,perLakh}=simFormat()
  const guide=bonusGuide(pct)
  const productHint=p=>['basic','advanced'].filter(k=>p[k+'Examples']).map(k=>`<span><b>${k==='basic'?'Low margin':'High margin'} products</b> · ${h(p[k+'Examples'])}</span>`).join('')
  function priceUpdate(root,key,x,y,r){
    const box=root.querySelector(`[data-price="${key}"]`)
    if(!box)return
    box.querySelector('[data-price-label]').textContent=y.invalid?guide.priceLabel(y):''
    const effect=box.querySelector('[data-price-effect]')
    // Amounts are set larger when selling below the required price loses money.
    effect.innerHTML=App.esc(guide.effect(r,y)).replace(/₹[\d,]+/g,'<b>$&</b>')
    effect.classList.toggle('is-loss',!y.invalid&&r.enabled&&y.retained<100&&y.msp<r.msp.required-r.msp.tolerance)
    box.querySelector('[data-bill-summary]').textContent=guide.billSummary(x,r,y)
  }
  function chart(p,e,input) {
    const r=E.profile(p,e,App.state.date,false),total=input.basic+input.advanced,share=total?input.advanced/total:0.3
    const max=Math.max(e.target*2.1,total*1.15,1)
    const calc=c=>E.calc(r,{...input,basic:c*(1-share),advanced:c*share}).total
    const vals=Array.from({length:41},(_,i)=>calc(max*i/40)),top=Math.max(...vals,1)
    const points=vals.map((v,i)=>(i/40*100).toFixed(2)+','+(92-v/top*82).toFixed(2)).join(' ')
    const targetX=Math.min(100,e.target/max*100),actualX=Math.min(100,total/max*100),chosen=max*inspect/100
    return '<div class="curve"><svg viewBox="0 0 100 100" role="img" aria-label="Personal bonus at different collection amounts, for the current product mix and MSP." preserveAspectRatio="none"><path class="curve-grid" d="M0 10H100 M0 51H100 M0 92H100"/><path class="curve-target" d="M'+targetX+' 8V92"/><path class="curve-now" d="M'+actualX+' 8V92"/><polyline class="curve-line" points="'+points+'"/><g data-inspect-mark transform="translate('+inspect+' 0)"><path class="curve-cursor" d="M0 5V95"/></g></svg></div><div class="between hint"><span>₹0 collections</span><span>'+h(money(max))+'</span></div><p class="curve-key hint"><span>Your bonus</span><span>Target</span><span>Cash collected</span></p><label>Try collecting '+h(money(chosen))+' <input type="range" min="0" max="100" value="'+inspect+'" data-inspect></label><p><strong>'+h(money(calc(chosen)))+'</strong> personal bonus</p>'
  }

  let trial,source,asPercent=false
  function resetTrial(){trial={added:[],excluded:new Set(),changes:new Map(),serial:0}}
  function members(e,people){
    if(!e.team)return []
    if(e.mode==='manual')return e.manual.target>0?[{id:'__pool',name:'Entered totals',target:e.manual.target,own:e.manual}]:[]
    return people.filter(o=>o.manager===e.id)
  }
  function rowsFor(e,people){
    return members(e,people).map(p=>trial.changes.get(p.id)||p).concat(trial.added)
  }
  function scenario(e,people,p,date){
    const active=rowsFor(e,people).filter(x=>!trial.excluded.has(x.id))
    const testing=!!(trial.added.length||trial.excluded.size||trial.changes.size)
    const manager=testing?{...e,mode:'linked',team:e.team||!!trial.added.length}:e
    const roster=testing?[manager,...active.map(x=>({...x,manager:e.id}))]:people
    function evaluate(policy){
      const v=E.evaluate(policy,manager,roster,date)
      if(testing&&!active.length){v.team={...v.team,invalid:'',total:0};v.total=v.personal.total}
      return v
    }
    const cur=evaluate(p),initial=E.evaluate(p,e,people,date)
    if(testing&&e.team&&e.mode==='manual'&&!(e.manual.target>0)){cur.team.invalid='Enter the existing team target first.'}
    const team=E.scope(manager,roster,true)
    return {active,testing,manager,cur,initial,team,evaluate}
  }
  function rowInput(row,k,i){
    const n=k==='target'?row.target:row.own[k]
    const name={target:'Monthly target',basic:'Low margin product',advanced:'High margin product',msp:'Selling price as a percentage of MSP'}[k]
    if(k==='msp'&&row.own.pricing==='detail')return '<span class="hint">Bills</span>'
    return `<input aria-label="${h(row.name+' · '+name)}" data-member="${i}" data-value="${k}" ${k==='msp'?'type="number" min="0" step="any"':'type="text" inputmode="numeric" data-inr'} value="${k==='msp'?n:INR.fmt(n)}">`
  }
  function roster(e,people){
    const rows=rowsFor(e,people)
    if((!e.team||e.mode==='manual')&&!trial.added.length)return ''
    if(!rows.length)return `<p class="hint">Add a junior to see how a team bonus works.</p>`
    return `<div class="seller-list">
      <div class="seller-labels"><span>Include</span><span>Target</span><span>Low margin</span><span>High margin</span><span>% of MSP</span></div>
      ${rows.map((row,i)=>{
        if(row.id==='__pool')return ''
        const off=trial.excluded.has(row.id)
        const example=trial.added.includes(row)
        return `<div class="seller-entry${off?' excluded':''}">
        <label class="seller-name"><input type="checkbox" data-include="${i}" ${off?'':'checked'}><span title="${h(row.name)}">${h(row.name)}</span></label>
        ${['target','basic','advanced','msp'].map((k,j)=>`<label class="seller-money"><span>${['Target','Low margin','High margin','% of MSP'][j]}</span>${rowInput(row,k,i)}</label>`).join('')}
        ${example?`<button class="remove-test" data-delete="${i}" title="Remove ${h(row.name)}" aria-label="Remove ${h(row.name)}">${App.icon('close')}</button>`:''}</div>`
      }).join('')}
    </div>`
  }
  const working=(key,title)=>simFold(title,'',{cls:'calc-callout',attr:`data-${key}-formula`}).replace('<div class="fold-body">','<div class="fold-body" data-math>')
  function explanation(box,r,x,y,team,met,restore,noTeam){
    const unavailable=!r.enabled?team?'Team bonus is off.':'Personal bonus is off.':
      !x.target&&team?noTeam:y.invalid?'Check the amounts under Selling prices.':''
    const body=box.querySelector('[data-math]')
    const opened=restore||Array.from(body.querySelectorAll('details[data-slab][open]'),d=>d.dataset.slab)
    body.innerHTML=unavailable?`<p class="hint">${unavailable}</p>`:simBreakdown(r,x,y,team,met,{pct})
    body.querySelectorAll('details[data-slab]').forEach(d=>{d.open=opened.includes(d.dataset.slab)})
  }
  const rates=(r,x,team)=>simRateCard(r,x,team,{asPercent,icon:App.icon(team?'people':'user')})
  function output(root,reopen={}){
    const {policy:p,date,people,selected}=App.state,e=people.find(x=>x.id===selected)
    const sc=scenario(e,people,p,date)
    const {cur,manager,team,testing,active}=sc
    const own=E.scope(e,people,false),pr=E.profile(p,e,date,false),tr=E.profile(p,manager,date,true)
    const box=key=>root.querySelector(`[data-${key}]`)
    const sum=key=>key.invalid?'—':money(key.total)
    const emptyTeam=manager.team&&!active.length&&manager.mode==='linked'
    const invalid=(e.personal&&cur.personal.invalid)||(manager.team&&!emptyTeam&&cur.team.invalid)
    const badInput=!!root.querySelector('input[aria-invalid=true]')
    const teamSum=emptyTeam?money(0):sum(cur.team)
    const note=badInput?'Check the red field. Showing the last correct breakdown.':invalid?h(invalid):testing?'Includes your test changes to the team.':''
    box('sim-output').innerHTML=simHero({label:testing?'Bonus in this test':'Your bonus this month',total:invalid||badInput?'Check inputs':money(cur.total),note,parts:[
      {key:'own',icon:App.icon('user'),name:'Personal bonus',value:sum(cur.personal)},
      {key:'team',icon:App.icon('people'),name:'Team bonus',value:teamSum}
    ]})
    const met=own.basic+own.advanced>=own.target
    explanation(box('own-formula'),pr,own,cur.personal,false,true,reopen.own)
    const noTeam=trial.excluded.size&&!active.length?'Tick at least one junior to see the team bonus.':
      e.team&&e.mode==='manual'?'Enter the team target under Team totals.':'Add a junior to see the team bonus.'
    explanation(box('team-formula'),tr,team,cur.team,true,met,reopen.team,noTeam)
    root.querySelectorAll('[data-rate-unit]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.rateUnit==='percent')===asPercent)))
    box('rounding-note').hidden=!asPercent
    box('rates-body').innerHTML=rates(pr,own,false)+rates(tr,team,true)||'<p class="hint">Both bonuses are off. Choose Edit person to turn one on.</p>'
    root.classList.toggle('trial-in-progress',testing)
    box('team-count').textContent=e.team&&manager.mode==='manual'?'Typed totals':e.team&&e.mode==='manual'&&testing?'Typed totals + test':`${active.length} ${active.length===1?'junior':'juniors'}`
    box('team-test').hidden=!testing
    simCardUpdate(root,'own',{rule:pr,x:own,result:cur.personal,team:false,met:true,inUse:true,bonus:sum(cur.personal)})
    simCardUpdate(root,'team',{rule:tr,x:team,result:cur.team,team:true,met,inUse:manager.team,bonus:teamSum})
    priceUpdate(root,'own',own,cur.personal,pr)
    if(e.team&&e.mode==='manual')priceUpdate(root,'manual',e.manual,sc.initial.team,tr)
    if(e.personal){
      box('graph').innerHTML=chart(p,e,own)
      goalUpdate(root,e)
    }
  }
  function goalUpdate(root,e){
    const r=E.profile(App.state.policy,e,App.state.date,false)
    const g=E.solve(r,E.scope(e,App.state.people,false),desired,mix)
    root.querySelector('[data-goal]').textContent=g===null?'Try a lower goal or a different product mix.':`Collect ${money(g)} at the current selling price.`
  }


  function field(label,path,value){
    const cash=path!=='mix'
    return `<label>${h(label)}<input ${cash?'type="text" data-inr inputmode="numeric"':'type="number" min="0" max="100" step="any"'} data-sim="${path}" value="${cash?INR.fmt(value):value}"></label>`
  }
  function slider(label,path,value,max){
    return `<div class="cash-control ${path.endsWith('basic')?'low':'high'}"><label for="sim-${path}">${label} (₹)</label>
    <input id="sim-${path}" type="text" data-inr inputmode="numeric" data-sim="${path}" value="${INR.fmt(value)}">
    <input type="range" aria-label="${label} slider" min="0" max="${Math.max(max,value)}" step="1000" data-slide="${path}" value="${value}"></div>`
  }
  function draw(root){
    const {policy:p,people,selected}=App.state,e=people.find(o=>o.id===selected)
    if(lastId!==e.id||source!==e||trial?.mode!==e.mode){
      resetTrial()
      source=e;lastId=e.id
      mix=e.own.basic+e.own.advanced?rounded(100*e.own.advanced/(e.own.basic+e.own.advanced)):30
    }
    trial.mode=e.mode
    const undo=e.previousScenario
    const presetChoices=[['threshold','Below the first slab'],['target','At target'],['140','140%'],['150','150%'],['200','200%'],['weak','5% below MSP'],['advanced','70% high margin'],['starter','Just joined'],['team','Team above target']]
    const own=e.own,manual=e.manual
    root.classList.remove('trial-in-progress')
    const reopen={}
    for(const k of ['own','team'])reopen[k]=Array.from(root.querySelectorAll('[data-'+k+'-formula] [data-slab][open]'),d=>d.dataset.slab)
    const extraOpen=Array.from(root.querySelectorAll('.sim-extras details,.fold,[data-bonus-table]')).map(n=>n.open)
    const priceOpen=Array.from(root.querySelectorAll('details[data-price][open]')).map(n=>n.dataset.price)
    root.innerHTML=`<div class="sim-page">
      <div class="who"><strong class="print-who">${h(e.name)}</strong>${App.selectPerson()}<span>${h(p.roles.find(x=>x.id===e.role)?.name||'Choose a role')} · ${h(p.stages.find(x=>x.id===e.stage)?.name||'Choose a stage')}</span>
      <button data-action="edit" class="link">Edit person</button><button class="link sim-plan-link" data-act="go" data-val="plan">Preview plan</button><button type="button" data-print-sim class="link">Print summary</button>
      ${undo?'<button class="link" data-action="undo">Example active · Restore original amounts</button>':''}</div>
      <section class="payout" data-sim-output aria-live="polite"></section>
      <p hidden class="warning" data-sim-error>Check the highlighted field. Use whole rupees, a positive target and a non-negative price percentage.</p>
      <div class="sim-pair">
      ${simCard({key:'own',icon:App.icon('user'),title:'Personal collection',folds:
        simFold('Amounts collected',`<div class="sim-products">${productHint(p)}</div>
          <div class="pair-input">${slider('Low margin product','own.basic',own.basic,e.target*2)}${slider('High margin product','own.advanced',own.advanced,e.target*2)}</div>`,{attr:'data-amounts="own"',open:true})+
        simFold('Conditions','<div data-checks-own></div>',{attr:'data-conditions="own"'})+
        priceForm(own,'own',p.msp,true)+
        working('own','How your personal bonus works')})}
      ${simCard({key:'team',icon:App.icon('people'),title:'Team’s collection',folds:
        `<details class="fold juniors" data-juniors>
          <summary><span>${e.team&&e.mode==='manual'?'Team totals':'Juniors and their figures'}<small data-team-count></small></span></summary>
          <div class="fold-body juniors-body">
            <div class="team-options">${e.team?`<div class="seg"><button data-mode="linked" aria-pressed="${e.mode==='linked'}">Juniors</button><button data-mode="manual" aria-pressed="${e.mode==='manual'}">Team totals</button></div>`:''}
            <button type="button" class="btn small" data-add-seller>${App.icon('plus')} Add junior</button></div>
            <p class="hint">${!e.team?'Add a junior to see what a team would add.':e.mode==='manual'?'Totals for your juniors only. Leave your own sales out.':'Changes to juniors are for testing and are not saved.'}</p>
            ${e.team&&e.mode==='manual'?`<div class="manual-grid">${field('Team target (₹)','manual.target',manual.target)}${field('Low margin (₹)','manual.basic',manual.basic)}${field('High margin (₹)','manual.advanced',manual.advanced)}</div>${priceForm(manual,'manual',p.msp,true)}`:''}
            <div data-members>${roster(e,people)}</div>
            <div hidden data-team-test class="team-test"><button class="link" data-reset-team>Reset test</button></div>
          </div>
        </details>`+
        simFold('Conditions','<div data-checks-team></div>',{attr:'data-conditions="team"'})+
        working('team','How your team bonus works')})}
      </div>
      <details class="card sim-rates" data-bonus-table>
        <summary><span>Bonus table <small>Rates by product and slab</small></span></summary>
        <div class="rate-controls">
          <p>Each rate applies only to the cash in its slab, before any price deduction.</p>
          <div class="seg" role="group" aria-label="Show bonus rates as">
            <button data-rate-unit="rupees">₹ per lakh</button><button data-rate-unit="percent">Rate (%)</button>
          </div>
        </div>
        <div data-rates-body></div>
        <p class="rate-basis" data-rounding-note hidden>Percentages are rounded. Calculations use the full rates.</p>
      </details>
      <div class="sim-extras">
        ${e.personal?`<details class="card"><summary>Set a bonus goal</summary><div class="stack">
        ${field('Personal bonus goal (₹)','goal',desired)}${field('High margin share of collections (%)','mix',mix)}
        <p class="note" data-goal></p></div></details>
        <details class="card"><summary>See the bonus curve</summary><div class="stack" data-graph></div></details>`:''}
        <details class="card"><summary>Try an example</summary>
          <p class="hint">Try a preset. Select Restore original amounts to undo it.</p>
          <div class="scenario">${presetChoices.map(([k,v])=>`<button class="btn small" data-preset="${k}">${v}</button>`).join('')}</div>
          ${undo?'<button class="link" data-action="undo">Restore original amounts</button>':''}
        </details>
      </div>
    </div>`
    if(extraOpen.length)root.querySelectorAll('.sim-extras details,.fold,[data-bonus-table]').forEach((d,i)=>d.open=!!extraOpen[i])
    // Typed totals are the team's inputs, so they start in view.
    if(e.team&&e.mode==='manual'&&(!extraOpen.length||!(e.manual.target>0)))root.querySelector('[data-juniors]').open=true
    root.querySelectorAll('details[data-price]').forEach(d=>{if(priceOpen.includes(d.dataset.price))d.open=true})
    output(root,reopen)
    function refresh(){
      root.querySelector('[data-members]').innerHTML=roster(e,people)
      root.querySelector('[data-sim-error]').hidden=!root.querySelector('input[aria-invalid=true]')
      output(root)
    }
    root.oninput=ev=>{
      const el=ev.target
      if(el.hasAttribute('data-inspect')){
        inspect=Number(el.value)
        const temp=document.createElement('div')
        temp.innerHTML=chart(p,e,E.scope(e,people,false))
        el.parentNode.firstChild.nodeValue=temp.querySelector('label').firstChild.nodeValue
        el.parentNode.nextElementSibling.innerHTML=temp.lastElementChild.innerHTML
        root.querySelector('[data-inspect-mark]').setAttribute('transform','translate('+inspect+' 0)')
        return
      }
      if(el.hasAttribute('data-include')){
        const person=rowsFor(e,people)[+el.dataset.include]
        if(el.checked)trial.excluded.delete(person.id);else trial.excluded.add(person.id)
        el.closest('.seller-entry').classList.toggle('excluded',!el.checked)
        output(root);return
      }
      const path=el.dataset.slide||el.dataset.sim
      if(!path&&!el.hasAttribute('data-member'))return
      const num=el.hasAttribute('data-inr')?(el.value===''?0:INR.read(el.value)):el.valueAsNumber
      if(path==='goal'||path==='mix'){
        if(path==='goal')desired=num;else mix=num
        goalUpdate(root,e);return
      }
      if(path?.endsWith('.pricing')){
        const key=path.split('.')[0]
        e[key].pricing=el.value
        root.querySelector('#'+key+'quick').hidden=el.value==='detail'
        root.querySelector('#'+key+'detail').hidden=el.value!=='detail'
        for(const control of root.querySelectorAll('[data-price="'+key+'"] input[aria-invalid=true]')){
          if(control.closest('[hidden]')){
            const k=control.dataset.sim.split('.')[1]
            control.value=control.hasAttribute('data-inr')?INR.fmt(e[key][k]):e[key][k]
            control.removeAttribute('aria-invalid')
            control.setCustomValidity('')
          }
        }
        root.querySelector('[data-sim-error]').hidden=!root.querySelector('input[aria-invalid=true]')
        App.save();output(root);return
      }
      const invalid=!Number.isFinite(num)||num<0||((el.dataset.value==='target'||path==='manual.target')&&num<=0)
      el.setAttribute('aria-invalid',String(invalid))
      const error=root.querySelector('[data-sim-error]')
      error.hidden=!root.querySelector('input[aria-invalid=true]')
      if(invalid){output(root);return}
      if(el.hasAttribute('data-member')){
        const row=rowsFor(e,people)[+el.dataset.member],k=el.dataset.value
        const item=trial.added.includes(row)?row:clone(row)
        if(k==='target')item.target=num
        else item.own[k]=num
        if(!trial.added.includes(row)){
          const original=people.find(p=>p.id===row.id)
          if(original&&item.target===original.target&&['basic','advanced','msp'].every(k=>item.own[k]===original.own[k]))trial.changes.delete(row.id)
          else trial.changes.set(item.id,item)
        }
        output(root);return
      }
      const [key,k]=path.split('.')
      e[key][k]=num
      const range=root.querySelector(`[data-slide="${path}"]`)
      if(range){
        const input=root.querySelector(`[data-sim="${path}"]`)
        input.removeAttribute('aria-invalid');input.setCustomValidity('')
        if(num>Number(range.max))range.max=num
        if(range!==el)range.value=num
        else input.value=input.hasAttribute('data-inr')?INR.fmt(num):num
      }
      error.hidden=!root.querySelector('input[aria-invalid=true]')
      App.save();output(root)
    }
    root.onclick=ev=>{
      const b=ev.target.closest('button')
      if(!b)return
      if(b.dataset.jump){root.querySelector(`[data-zone="${b.dataset.jump}"]`).scrollIntoView?.({block:'start'});return}
      if(b.dataset.rateUnit){asPercent=b.dataset.rateUnit==='percent';output(root);return}
      if(b.hasAttribute('data-print-sim')){
        const bad=root.querySelector('[aria-invalid=true]')
        if(bad){bad.focus();return}
        window.print();return
      }
      if(b.hasAttribute('data-add-seller')){
        const t=p.roles.find(x=>x.id==='se')?.targets[0]||p.roles[0].targets[0]
        const serial=++trial.serial
        trial.added.push({id:'example-'+serial,name:'Junior '+serial,target:t,
          own:{target:t,basic:t,advanced:Math.round(t*.4),pricing:'quick',msp:100,invoice:0,floor:0,standard:0,extra:0}})
        refresh();return
      }
      if(b.hasAttribute('data-delete')){
        const row=rowsFor(e,people)[+b.dataset.delete]
        trial.excluded.delete(row.id);trial.added=trial.added.filter(o=>o!==row);refresh();return
      }
      if(b.hasAttribute('data-reset-team')){resetTrial();trial.mode=e.mode;refresh();return}
      if(b.dataset.mode){e.mode=b.dataset.mode;resetTrial();App.save();draw(root);return}
      if(b.dataset.action==='edit'){App.edit(e.id);return}
      if(b.dataset.action==='undo'&&undo){Object.assign(e,undo);delete e.previousScenario;resetTrial();App.save();draw(root);return}
      if(b.dataset.preset){
        e.previousScenario=undo||{own:clone(e.own),manual:clone(e.manual),mode:e.mode,joined:e.joined,team:e.team}
        const t=e.target,k=b.dataset.preset,ratio=k==='target'?1:k==='140'?1.4:k==='150'?1.5:k==='200'?2:k==='starter'?.9:k==='team'?.7:1.4
        const c=k==='threshold'?Math.max(0,Math.ceil(t*p.bands[0].from/100)-1):Math.round(t*ratio)
        const a=Math.round(c*(k==='advanced'?.7:.3))
        e.own={...e.own,basic:c-a,advanced:a,pricing:'quick',msp:k==='weak'?95:100}
        if(k==='starter')e.joined=App.state.date
        if(k==='team'){e.team=true;e.mode='manual';e.manual={...e.manual,target:t*2,basic:Math.round(t*2.1),advanced:Math.round(t*.9),pricing:'quick',msp:100}}
        resetTrial();App.save();draw(root)
      }
    }
  }


  // Print the worked examples even when the reader left them closed.
  window.addEventListener('beforeprint',()=>{
    for(const panel of document.querySelectorAll('.sim-page .fold:not([open]):not(.price-check)')){
      panel.dataset.printOnly='';panel.open=true
    }
  })
  window.addEventListener('afterprint',()=>{
    for(const panel of document.querySelectorAll('.sim-page [data-print-only]')){
      panel.open=false;delete panel.dataset.printOnly
    }
  })
  window.drawSimulator=draw;
})();
