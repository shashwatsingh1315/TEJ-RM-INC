// Simulator only. All amounts and rates come from the engine; this file only arranges them.
function simMoney(n){return (Math.round(n)<0?'−':'')+'₹'+Math.round(Math.abs(n)).toLocaleString('en-IN')}
// Blended rate for a slab at the month's product mix, in percent.
function simMix(band,x){return x.basic+x.advanced?(band.basic*x.basic+band.advanced*x.advanced)/(x.basic+x.advanced):band.basic}

// The slab track: where collections stand against each slab and the target.
function simMeter(r,x,pct){
  if(!r.enabled||!(x.target>0)||!r.bands.length)return ''
  const reached=(x.basic+x.advanced)/x.target*100
  const top=r.bands[r.bands.length-1].from
  const max=Math.max(top*1.2,110,Math.min(reached*1.05,top*2))
  const at=p=>+Math.min(100,p/max*100).toFixed(2)
  const zones=r.bands.map((b,i)=>{
    const to=r.bands[i+1]?r.bands[i+1].from:max
    return `<span class="meter-zone" data-step="${Math.min(i+1,3)}" style="left:${at(b.from)}%;width:${+(at(to)-at(b.from)).toFixed(2)}%"></span>`
  }).join('')
  const marks=[...new Set([...r.bands.map(b=>b.from),100])].filter(m=>m>0).sort((a,b)=>a-b)
  // Labels closer than a tenth of the track would collide. The target label always stays.
  const labels=[]
  for(const m of marks){
    if(m!==100&&(Math.abs(at(m)-at(100))<10||(labels.length&&at(m)-at(labels[labels.length-1])<10)))continue
    labels.push(m)
  }
  return `<div class="meter" aria-hidden="true">
    <div class="meter-track">${zones}<span class="meter-fill" style="width:${at(reached)}%"></span>${marks.map(m=>`<span class="meter-mark${m===100?' meter-goal':''}" style="left:${at(m)}%"></span>`).join('')}</div>
    <div class="meter-labels">${labels.map(m=>`<span${m===100?' class="meter-goal"':''} style="left:${at(m)}%">${m===100?'Target':pct(m)}</span>`).join('')}</div>
  </div>`
}

// High margin still to add, on its own, for the minimum to be met.
function simHighGap(r,x){
  const f=r.min/100,total=x.basic+x.advanced
  const need=r.proportional&&f<1&&total?Math.min(x.target*f,x.basic*f/(1-f)):x.target*f
  return Math.max(1,Math.ceil(need-x.advanced-1e-8))
}

// The one thing to do next, with what it pays.
function simNextStep(r,x,y,team,met,pct){
  if(!r.enabled||y.invalid||!(x.target>0)||!r.bands.length)return null
  const target=x.target,total=x.basic+x.advanced,at=b=>target*b.from/100
  const perLakh=b=>(total?'':'at least ')+simMoney((total?simMix(b,x):Math.min(b.basic,b.advanced))*1000*y.retained/100*r.shareFactor)
  const collect=team?'Your team needs':'Collect'
  const lakh=team?'₹1 lakh they collect adds':'₹1 lakh adds'
  const toCut=team?' to your cut':''
  // What the stated rate depends on is said beside it.
  const basis=total?` at ${team?'the team’s':'your'} current product mix${y.retained<100?' and selling price':''}.`:'.'
  // High margin needed once collections reach a total. It moves with the total only under the proportional rule.
  const highAt=sum=>Math.max(0,Math.ceil(r.min/100*(r.proportional?Math.min(sum,target):target)-x.advanced-1e-8))
  const ofIt=high=>high?`, at least ${simMoney(high)} of it high margin`:''
  const addHigh=detail=>({tone:'stop',title:`${team?'Your team needs':'Add'} ${simMoney(simHighGap(r,x))} more high margin products`,detail})
  if(r.needsTarget&&!met)return {tone:'stop',title:'Meet your own target first',detail:'The team bonus is paid only after that.'}
  if(!r.shareFactor)return {tone:'stop',title:'Your cut of the team bonus is 0%',detail:''}
  if(!y.retained&&!y.bonus)return {tone:'stop',title:'Selling below MSP has reduced this bonus to ₹0',detail:''}
  const bands=r.bands,start=at(bands[0])
  if(total<=start){
    const more=Math.floor(start-total)+1
    if(x.advanced<y.minimum&&simHighGap(r,x)>=more)return addHigh('That also takes collections past the starting point.')
    const high=highAt(total+more)
    return {title:`${collect} ${simMoney(more)} more${high?ofIt(high):' to start earning'}`,detail:`Then each ${lakh} ${perLakh(bands[0])}${toCut}${basis}`}
  }
  if(x.advanced<y.minimum)return addHigh('Without it this bonus is ₹0.')
  // Collections sitting exactly on a slab line still belong to the slab below, as in the table.
  const next=bands.find(b=>at(b)>=total)
  if(next){
    const rates=`${perLakh(next)}${toCut} instead of ${perLakh(bands[bands.indexOf(next)-1])}${basis}`
    if(at(next)-total<1)return {title:`${team?'Your team is':'You are'} at ${pct(next.from)} of target`,detail:`Every further ${lakh} ${rates}`}
    const more=Math.floor(at(next)-total)+1
    return {title:`${collect} ${simMoney(more)} more to reach the ${pct(next.from)} slab${ofIt(highAt(total+more))}`,detail:`Then each ${lakh} ${rates}`}
  }
  return {tone:'top',title:team?'Your team is in the top slab':'You are in the top slab',detail:`Every further ${lakh} ${perLakh(bands[bands.length-1])}${toCut}${basis}`}
}

// The conditions that decide whether, and how much, this bonus pays.
function simConditions(r,x,y,team,met,pct){
  if(!r.enabled||y.invalid||!(x.target>0)||!r.bands.length)return []
  const total=x.basic+x.advanced,start=x.target*r.bands[0].from/100
  const row=(key,ok,title,detail)=>({key,ok,title,detail})
  const floor=r.msp.required-r.msp.tolerance
  const label=floor===100?'MSP':pct(floor)+' of MSP'
  // At or above the required price, anything below 100% is the plan's own limit, not a price deduction.
  const capped=y.msp>=floor&&y.retained<100
  const kept=y.retained>=100||capped
  const highShort=x.advanced<y.minimum
  const highDetail=!r.proportional?`${simMoney(x.advanced)} collected. Needs ${simMoney(Math.ceil(y.minimum))} or more.`:
    !total?`At least ${pct(r.min)} of what you collect must be high margin.`:
    highShort?`${simMoney(x.advanced)} collected. Must be ${pct(r.min)} of everything collected: add ${simMoney(simHighGap(r,x))}.`:
    `${simMoney(x.advanced)} collected. Needs ${simMoney(Math.ceil(y.minimum))} or more (${pct(r.min)} of collections).`
  const before=Math.round(y.gross*r.shareFactor)
  const sold=Math.abs(y.msp-Math.round(y.msp))<.001?pct(y.msp)+' of MSP':'Below MSP on average'
  const price=capped?`At ${label} or above: no price deduction. This plan pays ${pct(y.retained)} of the bonus at most`:
    kept?(y.msp>=floor?`At ${label} or above: no deduction`:'This price does not reduce your bonus'):
    y.eligible&&before>0?`${sold}: reduces the bonus from ${simMoney(before)} to ${simMoney(y.total)}`:`${sold}: bonus reduced by ${pct(100-y.retained)}`
  return [
    row('start',total>start,`Cash collected above ${pct(r.bands[0].from)} of target`,`${simMoney(total)} collected. Needs more than ${simMoney(start)}.`),
    r.min&&row('minimum',total>0&&!highShort,'High margin product collections',highDetail),
    row('price',kept,'Selling price',price+(y.bonus?` · +${simMoney(y.bonus)} for higher prices`:'')),
    r.needsTarget&&row('personal',met,'Your own target','The team bonus needs your personal target.')
  ].filter(Boolean)
}

function simChecks(rows){
  if(!rows.length)return ''
  return `<ul class="checks">${rows.map(({key,ok,title,detail})=>`<li data-check="${key}" class="check${ok?'':' sb-miss'}">
    <i aria-hidden="true">${ok?'✓':'!'}</i><span><b>${title}</b><span>${detail}</span></span><em>${ok?'Achieved':'Not achieved'}</em></li>`).join('')}</ul>`
}

// One ladder per bonus: each slab, the cash in it, its rate and what it pays.
// A team ladder shows what the whole team earns. Your cut is applied once, in the equation below it.
function simBreakdown(r,x,y,team,met,{pct}){
  const total=x.basic+x.advanced,target=x.target,share=r.shareFactor
  const title=team?'Team bonus':'Personal bonus'
  const high=total?x.advanced/total:0
  // Blended rates read as whole rupees. A product's own rate is shown exactly, as in the bonus table.
  const rate=percent=>simMoney(percent*1000)
  const exact=percent=>'₹'+(percent*1000).toLocaleString('en-IN',{minimumFractionDigits:Math.round(percent*100000)%100?2:0,maximumFractionDigits:2})
  const first=r.bands[0].from
  const rows=first>0?[`<tr class="sb-none"><td>Up to ${pct(first)}</td><td>${simMoney(Math.min(total,target*first/100))}</td><td>No bonus</td><td>₹0</td></tr>`]:[]
  let shown=0,splitOff=false
  y.lines.forEach((line,i)=>{
    const band=r.bands[i],next=r.bands[i+1]
    const range=line.to===null?`Above ${pct(line.from)}`:`${pct(line.from)}–${pct(line.to)}`
    const here=total>target*band.from/100&&(!next||total<=target*next.from/100)
    const label=range+(here?'<em>You are here</em>':'')
    if(!line.amount){rows.push(`<tr class="sb-ahead"><td>${label}</td><td>Not reached</td><td>${rate(simMix(band,x))}</td><td>₹0</td></tr>`);return}
    const pay=y.eligible?line.pay:0
    shown+=Math.round(pay)
    if(y.eligible&&Math.round(line.amount*(1-high)*band.basic/100)+Math.round(line.amount*high*band.advanced/100)!==Math.round(pay))splitOff=true
    const split=[['Low margin','basic',1-high],['High margin','advanced',high]].map(([name,key,fraction])=>{
      const amount=line.amount*fraction
      return `<tr><th scope="row">${name}</th><td>${simMoney(amount)}</td><td>${exact(band[key])}</td><td>${simMoney(y.eligible?amount*band[key]/100:0)}</td></tr>`
    }).join('')
    rows.push(`<tr><td colspan="4"><details data-slab="${line.from}"${here?' class="sb-here"':''}>
      <summary aria-label="${range} of target, ${simMoney(line.amount)} cash collected, ${simMoney(pay)} bonus. Show low and high margin split">
        <span>${label}</span><span>${simMoney(line.amount)}</span><span>${rate(simMix(band,x))}</span><b>${simMoney(pay)}</b>
      </summary>
      <table class="sb-detail" data-slab-products aria-label="Product split for ${range} of target">
        <thead><tr><th scope="col">Product</th><th scope="col">Cash</th><th scope="col">Per ₹1 lakh</th><th scope="col">Bonus</th></tr></thead>
        <tbody>${split}</tbody>
      </table>
    </details></td></tr>`)
  })
  const line=(key,label,amount)=>`<div class="sb-line" data-${key}><span>${label}</span><b>${amount}</b></div>`
  const lost=-y.adjustment,pool=y.gross+y.adjustment
  const rounding=y.eligible&&(splitOff||shown-Math.round(lost)+(team?0:Math.round(y.bonus))!==(team?Math.round(pool):y.total))
  const capped=y.msp>=r.msp.required-r.msp.tolerance
  const extra=y.bonus?line('price-extra','Extra for higher prices','+'+simMoney(y.bonus)):''
  const term=(label,value,cls='')=>`<span${cls}><small>${label}</small><b>${value}</b></span>`
  const exactCut=Math.round(Math.round(pool)*share)===y.total-Math.round(y.bonus)
  const equation=`<div class="sb-equation" data-manager-share>
      ${term('Team earns',simMoney(pool))}<i>×</i>${term('Your cut',pct(share*100))}<i>${exactCut?'=':'≈'}</i>
      ${term(y.bonus?'Your cut of slabs':title,simMoney(y.bonus?y.total-y.bonus:y.total),y.bonus?' class="sb-result"':' class="sb-result" data-final-bonus')}
    </div>`
  const result=team&&y.eligible?equation+(y.bonus?extra+line('final-bonus',title,simMoney(y.total)):''):
    extra+line('final-bonus',title,simMoney(y.total))
  const before=y.eligible&&y.retained<100?'<small>before deduction</small>':''
  return `<div class="sim-breakdown">
    <p class="sb-mix">${team?'These are the whole team’s earnings. Your cut comes at the end. ':''}${pct(high*100)} of the cash is high margin, and every slab uses this mix.</p>
    <table data-slab-table aria-label="${title} by slab">
      <thead><tr><th scope="col">Slab<small>% of target</small></th><th scope="col">Cash in slab</th><th scope="col">${team?'Team rate<small>per ₹1 lakh</small>':'Per ₹1 lakh'}${before}</th><th scope="col">${team?'Team earns':'Bonus'}</th></tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table>
    ${y.eligible?'':'<p class="sb-note">No slab pays until the conditions marked Not achieved are done.</p>'}
    ${y.eligible&&Math.round(lost)>0?line('price-cut',capped?`Plan limit: ${pct(y.retained)} of the bonus is paid`:`Deducted for selling below MSP (${pct(100-y.retained)})`,'−'+simMoney(lost)):''}
    ${result}
    ${rounding?'<p class="sb-note">Rows are rounded to whole rupees. The result uses exact amounts.</p>':''}
  </div>`
}
