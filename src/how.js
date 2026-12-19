// "How the bonus is worked out" on Add and Edit person.
// Every figure comes from the engine, so this panel matches what will be paid.
let howTab='self',howLevel=120

// Last day on which the new joiner rate still applies.
function lastBoostDay(p,n,date){
  const day=new Date(date+'T00:00:00Z')
  for(let i=0;i<1100;i++){
    day.setUTCDate(day.getUTCDate()+1)
    if(!E.profile(p,n,day.toISOString().slice(0,10),false).isNew){
      day.setUTCDate(day.getUTCDate()-1)
      return day.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
    }
  }
  return ''
}

function howBonusWorks(box,n,{saved,joinedOK}){
  const s=App.state,p=s.policy,esc=App.esc,money=App.money,pct=App.pct
  const lakh=rate=>'₹'+(rate*1000).toLocaleString('en-IN',{minimumFractionDigits:Math.round(rate*100000)%100?2:0,maximumFractionDigits:2})
  const who=esc(n.name.split(/\s+/)[0]||'this person')
  const people=s.people.some(x=>x.id===n.id)?s.people.map(x=>x.id===n.id?n:x):[...s.people,n]
  const personal=E.profile(p,n,s.date,false),team=E.profile(p,n,s.date,true)
  const tabs=[n.personal&&'self',n.team&&'team'].filter(Boolean)
  const tab=tabs.includes(howTab)?howTab:tabs[0]||'self'
  const isTeam=tab==='team',r=isTeam?team:personal
  const scope=isTeam?E.scope(n,people,true):null
  const target=isTeam?(scope.target>0?scope.target:0):(n.target>0?n.target:0)
  const m=p.msp,floor=m.required-m.tolerance,msp=floor===100?'MSP':pct(floor)+' of MSP',kept=E.retention(m,floor)
  const priceRule=!m.penalty?'Selling price does not change the bonus.'+(kept<100?` The plan pays ${pct(kept)} of the bonus at most.`:''):
    `Each 1% sold below ${msp} reduces the bonus by ${pct(m.penalty)}. At ${msp} or above: ${kept===100?'no deduction':pct(kept)+' is paid'}.`
  const highNeeded=r.min&&target?money(Math.ceil(target*r.min/100)):''
  const highRule=!r.min?'':r.proportional?
    `High margin products must be at least ${pct(r.min)} of cash collected${highNeeded?` (${highNeeded} is always enough)`:''}, or the bonus is ₹0.`:
    `High margin products must be at least ${highNeeded||pct(r.min)+' of target'}, or the bonus is ₹0.`

  const steps=[
    '<b>Split</b> the month’s cash collected into slabs of the target.',
    '<b>Multiply</b> the cash in each slab by that slab’s rate.'+(r.bands.some(b=>b.advanced>b.basic)?' High margin products earn more.':r.bands.some(b=>b.advanced<b.basic)?' Low margin products earn more.':''),
    highRule&&`<b>Check.</b> ${highRule}`,
    `<b>Price.</b> ${priceRule}`,
    m.share&&`<b>Higher prices.</b> Selling above ${m.required===100?'MSP':pct(m.required)+' of MSP'} adds ${pct(m.share)} of the extra value, when bills are entered.`,
    n.team&&team.needsTarget&&'<b>Own target first.</b> The team bonus is paid only after their own target is met.',
    n.team&&`<b>Team.</b> Work out the juniors’ sales the same way. ${who==='this person'?'Their':who+'’s'} cut is ${pct(team.shareFactor*100)} of it.`
  ].filter(Boolean)

  const role=p.roles.find(x=>x.id===n.role)?.factor??100
  const stage=p.stages.find(x=>x.id===n.stage)?.factor??100
  const rate=personal.rateFactor*100
  const changed=saved!==undefined&&pct(saved)!==pct(rate)
  const planRate=p.bands[0].basic,theirRate=personal.bands[0].basic
  const chain=!joinedOK?'<p><b>Check the joining date</b></p>':!tabs.length?'<p><b>Both bonuses are off</b></p>':
    `<p class="how-chain"><b>${pct(role)} × ${pct(stage)} × ${pct(personal.tenureFactor)} = ${pct(rate)}</b> of plan rate</p>
    <p class="how-sub">Designation × City stage × Time since joining</p>
    ${changed?`<p class="how-sub">Saved ${pct(saved)} → New ${pct(rate)}</p>`:''}
    ${pct(rate)!=='100%'?`<p class="how-sub">First slab, low margin: ${lakh(planRate)} per ₹1 lakh becomes <b>${lakh(theirRate)}</b></p>`:''}`

  // Slab table for this person, in rupees once a target exists.
  const first=r.bands[0].from
  const rows=first>0?[`<tr class="how-none"><th scope="row">${target?'Up to '+money(Math.floor(target*first/100)):'Up to '+pct(first)}<small>first ${pct(first)}</small></th><td colspan="2">No bonus</td></tr>`]:[]
  r.bands.forEach((b,i)=>{
    const next=r.bands[i+1]
    const range=next?`${pct(b.from)}–${pct(next.from)}`:`Above ${pct(b.from)}`
    const cash=!target?range:next?`${money(Math.floor(target*b.from/100)+1)} – ${money(Math.floor(target*next.from/100))}`:`Above ${money(Math.floor(target*b.from/100))}`
    rows.push(`<tr><th scope="row">${cash}${target?`<small>${range}</small>`:''}</th><td>${lakh(b.basic)}</td><td>${lakh(b.advanced)}</td></tr>`)
  })
  const missing=!tabs.length?'No bonus yet. Turn on the personal or team bonus.':
    isTeam&&!target?(n.mode==='manual'?'Enter the team target in the Simulator to see rupee amounts.':`No juniors yet. On a junior’s record, choose ${who} under “Reports to”.`):
    !isTeam&&!n.personal?'Personal bonus is off. Own sales earn nothing.':
    !target?'Enter a monthly target to see rupee amounts.':''
  const table=!tabs.length?'':`<table class="how-table" aria-label="${isTeam?'Team':'Personal'} bonus rates for each slab">
      <thead><tr><th scope="col">Cash collected in the month</th><th scope="col">Low margin<small>per ₹1 lakh</small></th><th scope="col">High margin<small>per ₹1 lakh</small></th></tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table>
    <p class="how-sub">Each rate applies only to the cash in its row. The month’s low and high margin mix applies to every row.${isTeam?` These are the team’s rates, set by ${who}’s designation, city stage and joining date. ${who==='this person'?'Their':who+'’s'} cut is ${pct(team.shareFactor*100)} of what they pay.`:''}</p>`

  let example=''
  if(!isTeam&&n.personal&&target){
    const total=Math.round(target*howLevel/100)
    const high=Math.min(total,Math.max(Math.round(total*.3),Math.ceil(target*r.min/100)))
    const input={target,basic:total-high,advanced:high,pricing:'quick',msp:100}
    const y=E.calc(r,input,true),cheap=E.calc(r,{...input,msp:floor-2},true)
    const line=(label,amount,cls='')=>`<li class="${cls}"><span>${label}</span><b>${amount}</b></li>`
    const lines=y.lines.filter(l=>l.amount>0).map(l=>line(`Next ${money(Math.round(l.amount))} at ${lakh(l.rate)} per lakh`,money(Math.round(l.pay))))
    example=`<section>
      <div class="how-head"><h3>Example: % of target collected</h3>
      <div class="seg" role="group" aria-label="Collections as a share of target">${[100,120,150].map(v=>`<button type="button" data-how-level="${v}" aria-pressed="${v===howLevel}">${v}%</button>`).join('')}</div></div>
      <p class="how-sub">Collects ${money(total)}: ${money(total-high)} low margin and ${money(high)} high margin.</p>
      <ul class="how-sum">
        ${first>0?line(`First ${money(Math.min(total,Math.floor(target*first/100)))}`,'₹0'):''}
        ${lines.join('')}
        ${y.retained<100?line(`Plan limit: ${pct(y.retained)} is paid`,'−'+money(Math.round(y.gross)-y.total)):''}
        ${line('Personal bonus',money(y.total),'how-total')}
        ${cheap.total!==y.total?line(`Same sales at ${pct(floor-2)} of MSP`,money(cheap.total),'how-cut'):''}
      </ul>
      ${y.lines.reduce((sum,l)=>sum+Math.round(l.pay),0)-(y.retained<100?Math.round(y.gross)-y.total:0)!==y.total?'<p class="how-sub">Rows are rounded to whole rupees.</p>':''}
    </section>`
  }else if(isTeam&&target){
    const now=E.evaluate(p,n,people,s.date).team
    const juniors=n.mode==='linked'?people.filter(x=>x.manager===n.id):[]
    example=`<section><h3>Team today</h3>
      ${juniors.length?`<p class="how-sub">${juniors.map(x=>esc(x.name)).join(', ')}</p>`:''}
      <ul class="how-sum">
        <li><span>Team target</span><b>${money(target)}</b></li>
        <li><span>Cash collected</span><b>${money(scope.basic+scope.advanced)}</b></li>
        <li class="how-total"><span>Team bonus</span><b>${now.invalid?'—':money(now.total)}</b></li>
      </ul>${!now.total&&now.reason?`<p class="how-sub">${esc(now.reason)}</p>`:''}</section>`
  }

  // Which field moves which number.
  const mark=on=>on?'<span aria-hidden="true">●</span><span class="sr">Yes</span>':'<span class="sr">No</span>'
  const effects=[['target','Monthly target',0,1,1,1],['role','Designation',1,0,0,0],['stage','City stage',1,0,0,0],['joined','Joining date',1,0,0,0],['manager','Reports to',0,0,0,1]]
  const matrix=`<table class="how-matrix">
    <thead><tr><th scope="col">Changing</th><th scope="col">Rate</th><th scope="col">Slab amounts</th><th scope="col">High margin needed</th><th scope="col">Manager</th></tr></thead>
    <tbody>${effects.map(([key,name,...on])=>`<tr data-row="${key}"><th scope="row">${name}</th>${on.map(v=>`<td>${mark(v)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table>
  <p class="how-sub">“Manager” means the manager’s team bonus. Name and city do not affect pay. Joining date changes the rate only for the first ${p.months===1?'month':p.months+' months'}.</p>`

  box.innerHTML=`<h2>How ${who}’s bonus is worked out</h2>
    ${joinedOK?'':'<p class="warning">Add a valid joining date. Rates here leave out the new joiner boost.</p>'}
    <ol class="how-steps">${steps.map(x=>`<li><span>${x}</span></li>`).join('')}</ol>
    <section class="how-rate" data-impact="review" aria-live="polite"><h3>${who==='this person'?'Their':who+'’s'} rate</h3>${chain}</section>
    <section>
      <div class="how-head"><h3>Slab table</h3>${tabs.length>1?`<div class="seg" role="group" aria-label="Which bonus">${tabs.map(t=>`<button type="button" data-how-tab="${t}" aria-pressed="${t===tab}">${t==='team'?'Team':'Personal'}</button>`).join('')}</div>`:''}</div>
      ${missing?`<p class="how-note">${missing}</p>`:''}
      ${table}
    </section>
    ${example}
    <section><h3>What changes what</h3>${matrix}</section>`
  box.dataset.tab=tab
  box.onclick=event=>{
    const button=event.target.closest('button')
    if(!button)return
    const {howTab:nextTab,howLevel:nextLevel}=button.dataset
    if(nextTab)howTab=nextTab
    else if(nextLevel)howLevel=+nextLevel
    else return
    howBonusWorks(box,n,{saved,joinedOK})
    box.querySelector(nextTab?`[data-how-tab="${nextTab}"]`:`[data-how-level="${nextLevel}"]`)?.focus()
  }
}
