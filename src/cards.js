// Screen pieces shared by the Simulator and the one-person plan file.
// plan.js copies them into the plan by source, so they may use only each other and sim-breakdown.js.
function simFormat(){
  const rounded=n=>{const scale=Math.abs(n)<1?10:1;return Math.sign(n)*Math.round(Math.abs(n)*scale)/scale}
  const pct=n=>n&&Math.abs(n)<.05?(n<0?'−':'')+'<0.1%':rounded(n)+'%'
  // Progress never rounds up: 79.6% of target has not reached the 80% slab.
  const reachedPct=n=>n&&n<1?pct(n):Math.floor(n+1e-9)+'%'
  const perLakh=n=>'₹'+(n*1000).toLocaleString('en-IN',{minimumFractionDigits:Math.round(n*100000)%100?2:0,maximumFractionDigits:2})
  return {rounded,pct,reachedPct,perLakh}
}

// What stops a figure being worked out, in the reader's words.
function simProblem(x){
  if(![x.basic,x.advanced].every(Number.isFinite))return {title:'Enter whole rupees, for example 6,00,000',bonus:'Check amounts'}
  if(x.pricing==='detail'&&!(x.floor>0))return {title:'Enter your bill totals under Check selling prices',bonus:'Add bills'}
  return {title:'Look at your entries under Check selling prices',bonus:'Check amounts'}
}

// The total, then its two parts, which jump to their cards.
function simHero({label,total,totalId,parts,note}){
  return `<div class="hero-total"><span>${label}</span><strong${totalId?` id="${totalId}"`:''}>${total}</strong></div>
    <div class="hero-parts">${parts.map((part,i)=>`${i?'<b aria-hidden="true">+</b>':''}<button type="button" class="hero-part part-${part.key==='team'?'team':'self'}" data-jump="${part.key}">${part.icon}<span>${part.name}</span><strong>${part.value}</strong></button>`).join('')}</div>${note?`<p class="hero-note">${note}</p>`:''}`
}

// One row that opens on demand. Its note says what is inside without opening it.
function simFold(title,body,{attr='',cls='',open=false}={}){
  return `<details class="fold ${cls}" ${attr}${open?' open':''}><summary><span>${title}<small data-fold-note></small></span></summary><div class="fold-body">${body}</div></details>`
}

// A card shows the bonus, progress and next step. Everything else is folded.
function simCard({key,icon,title,folds}){
  const team=key==='team'
  return `<section class="card sim-panel ${team?'zone-team':'zone-self'}" data-zone="${key}">
    <header class="zone-head">${icon}<h2>${title}</h2><p><span>Bonus</span><strong data-zone-total="${key}"></strong></p></header>
    <div class="sim-progress" data-targets="${key}">
      <p><strong data-sum-${key}></strong> collected of <b data-target-${key}></b> ${team?'team':'monthly'} target</p>
      <em data-reached-${key}></em>
    </div>
    <div data-meter-${key}></div>
    <div class="next-step" data-next-${key}></div>
    <div class="folds">${folds}</div>
  </section>`
}

// Fills one card from the engine's figures. inUse is false when that bonus is not in play.
function simCardUpdate(root,key,{rule,x,result,team,met,inUse,bonus}){
  const q=selector=>root.querySelector(selector),{pct,reachedPct}=simFormat()
  const total=inUse?x.basic+x.advanced:0,known=Number.isFinite(total)
  const hasTarget=inUse&&x.target>0
  q(`[data-target-${key}]`).textContent=hasTarget?simMoney(x.target):'—'
  q(`[data-sum-${key}]`).textContent=inUse&&known?simMoney(total):'—'
  q(`[data-reached-${key}]`).textContent=hasTarget&&known?reachedPct(total/x.target*100):''
  q(`[data-targets="${key}"]`).hidden=!hasTarget
  q(`[data-zone-total="${key}"]`).textContent=bonus
  q(`[data-meter-${key}]`).innerHTML=hasTarget&&known?simMeter(rule,x,pct):''
  // A figure that cannot be worked out says why here, where it is always in view.
  const step=!hasTarget?null:result.invalid||!known?{tone:'stop',title:simProblem(x).title,detail:''}:simNextStep(rule,x,result,team,met,pct)
  const next=q(`[data-next-${key}]`)
  next.hidden=!step
  next.className='next-step'+(step&&step.tone?' is-'+step.tone:'')
  next.innerHTML=step?`<i aria-hidden="true">${step.tone==='stop'?'!':step.tone==='top'?'✓':'↑'}</i><b>${step.title.replace(/₹[\d,]+/g,'<em>$&</em>')}</b>${step.detail?`<span>${step.detail}</span>`:''}`:''

  const rows=hasTarget&&known?simConditions(rule,x,result,team,met,pct):[]
  const conditions=q(`[data-conditions="${key}"]`)
  conditions.hidden=!rows.length
  conditions.querySelector(`[data-checks-${key}]`).innerHTML=simChecks(rows)
  // A missed condition is named on the closed row, so nothing that costs money is hidden.
  const missed=rows.filter(row=>!row.ok),note=conditions.querySelector('[data-fold-note]')
  note.textContent=!rows.length?'':!total?'Checked once amounts are entered':!missed.length?'✓ All achieved':
    missed.length===1?`Not achieved: ${missed[0].title}. ${missed[0].detail}`:`Not achieved: ${missed.map(row=>row.title).join(', ')}`
  note.className=!total?'':missed.length?'is-miss':'is-ok'

  const amounts=q(`[data-amounts="${key}"] [data-fold-note]`)
  if(amounts)amounts.textContent=!known?'Check amounts':total?`${simMoney(x.basic)} low + ${simMoney(x.advanced)} high margin`:'Not entered yet'
}

// Rates for each slab, for one bonus.
function simRateCard(r,x,team,{asPercent=false,icon=''}={}){
  if(!r.enabled)return ''
  const {rounded,pct,perLakh}=simFormat()
  const title=team?'Team bonus':'Personal bonus'
  const cell=rate=>{
    const text=asPercent?((Math.abs(rounded(rate)-rate)>1e-8?'≈ ':'')+pct(rate)):perLakh(rate)
    return `<td class="num" title="${Number(rate.toFixed(6))}%"><b>${text}</b></td>`
  }
  const total=x.basic+x.advanced,hasTarget=x.target>0
  const rows=r.bands.map((band,i)=>{
    const next=r.bands[i+1],from=x.target*band.from/100,to=next?x.target*next.from/100:Infinity
    const share=next?`${pct(band.from)}–${pct(next.from)}`:`${pct(band.from)}+`
    const range=!hasTarget?'':!next?`Above ${simMoney(Math.floor(from))}`:`${simMoney(Math.floor(from)+1)} – ${simMoney(Math.floor(to))}`
    const current=hasTarget&&total>from&&total<=to
    return `<tr${current?' class="current-slab"':''}><th scope="row"><b>${share}</b><small>${range}</small>${current?'<em>You are here</em>':''}</th>${cell(band.basic)}${cell(band.advanced)}</tr>`
  }).join('')
  const caption=team?`${asPercent?'The whole team’s rate':'What the whole team earns per ₹1 lakh'}. Your cut is ${pct(r.shareFactor*100)}.`:
    `${title} ${asPercent?'rate on cash collected':'per ₹1 lakh collected'}`
  return `<section class="rate-card ${team?'zone-team':'zone-self'}">
    <header class="rate-head">${icon}<h3>${title}</h3>${hasTarget?`<span>Target <b>${simMoney(x.target)}</b></span>`:''}</header>
    <table data-rates="${team?'team':'personal'}" aria-label="${title} rates">
      <caption>${caption}</caption>
      <thead><tr><th scope="col">Slab</th><th scope="col" class="num">Low margin</th><th scope="col" class="num">High margin</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="rate-basis">${r.bands[0].from?`No bonus on the first ${pct(r.bands[0].from)} of target.`:''}</p>
  </section>`
}
