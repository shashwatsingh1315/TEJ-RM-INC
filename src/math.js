
// Payout explanation for the standalone employee calculator.
function bonusMath(r,x,y,team,personalMet){
  const guide=bonusGuide()
  const money=n=>'₹'+Math.round(n).toLocaleString('en-IN')
  const pct=(n=>n.toLocaleString('en-IN',{maximumFractionDigits:4})+'%')
  const title=team?'Team bonus':'Personal bonus'
  if(!r.enabled)return `<div class="math-stop">${title} is switched off.</div>`
  if(y.invalid)return `<div class="math-stop">${y.invalid}</div>`
  const start=x.target*r.bands[0].from/100
  const amount=Math.max(0,y.collections-start)
  const base=y.collections?x.basic/y.collections:0, high=y.collections?x.advanced/y.collections:0
  const qualified=y.eligible&&amount>0
  const minimum=Math.ceil(y.minimum)
  const lines=y.lines.filter(l=>l.amount>0)
  const head=`<div class="math-rule">${'Starting point = '+money(x.target)+' × '+pct(r.bands[0].from)+' = <b>'+money(start)+'</b>'}</div>
    <div class="math-first">${y.collections>=start?money(y.collections)+' collected − '+money(start)+' = <b>'+money(amount)+'</b> above the starting point':money(y.collections)+' collected · '+money(start-y.collections)+' below the starting point'}</div>`
  const gate=r.min?`<div class="math-gate ${x.advanced<minimum?'miss':''}">${x.advanced>=minimum?'✓':'○'} High margin products <b>${money(x.advanced)}</b> · Required <b>${money(minimum)}</b> (${pct(r.min)} of ${r.proportional&&y.collections<x.target?'collections':'target'}).</div>`:''
  if(!qualified)return `${head}${gate}<div class="math-stop">${guide.progress(r,x,y,personalMet,team)} <b>${title} = ₹0</b></div>`
  const slab=lines.map(l=>{
    const b=r.bands.find(b=>b.from===l.from)
    return `<tr><td>${money(l.amount)}<small>${pct(l.from)}${l.to===null?'+':'–'+pct(l.to)}</small></td>
      <td>${money(l.amount*base)}<small>× ${pct(b.basic)}</small></td>
      <td>${money(l.amount*high)}<small>× ${pct(b.advanced)}</small></td>
      <td><b>${money(l.pay)}</b></td></tr>`
  }).join('')
  const first=lines[0], rate=r.bands.find(b=>b.from===first.from)
  const example=`<div class="math-mix"><div>High margin in each slab = ${money(x.advanced)} ÷ ${money(y.collections)} ≈ ${pct(+(high*100).toFixed(2))}</div><b>First slab</b> · (${money(first.amount*base)} × ${pct(rate.basic)}) + (${money(first.amount*high)} × ${pct(rate.advanced)}) ≈ <b>${money(first.pay)}</b></div>`
  const before=y.gross*y.retained/100
  const priceChange=Math.round(y.gross)-Math.round(before)
  const gap=Math.max(0,r.msp.required-r.msp.tolerance-y.msp)
  const lost=100-y.retained
  const capped=Math.abs(lost-gap*r.msp.penalty)>1e-7
  const priceNote=capped?`Prices at ${pct(y.msp)} of MSP · Plan limit applies`:
    `${pct(r.msp.required-r.msp.tolerance)} − ${pct(+y.msp.toFixed(3))} of MSP ≈ ${+gap.toFixed(3)} ${gap===1?'point':'points'} below the limit`
  const price=lost?`<div>${priceNote}</div>
    <div>${capped?'':+gap.toFixed(3)+' × '+pct(r.msp.penalty)+' ≈ '}${pct(+lost.toFixed(2))} off · ${money(y.gross)} − ${money(priceChange)} = <b>${money(before)}</b></div>`:''
  const share=team?`${money(before)} × ${pct(r.shareFactor*100)} your cut`:money(before)
  const bonus=y.bonus?` + ${money(y.bonus)} for higher prices`:''
  const equation=team||bonus?`${share}${bonus} ≈ `:''
  return `${head}${gate}
    ${example}
    <table class="bonus-math"><thead><tr><th>In this slab</th><th>Low margin<small>${pct(+((base*100).toFixed(2)))}</small></th><th>High margin<small>${pct(+((high*100).toFixed(2)))}</small></th><th>Bonus</th></tr></thead><tbody>${slab}</tbody></table>
    <div class="math-sum"><div>Slabs · ${lines.length<=6?lines.map(l=>money(l.pay)).join(' + '):'All '+lines.length+' slabs'}${lines.length>1?' ≈ <b>'+money(y.gross)+'</b>':''}${lost?' before deductions':''}</div>
    ${price}<div><b>${title}</b> = ${equation}<strong>${money(y.total)}</strong></div></div>`
}
