
// Included in both the workspace and each offline plan. This describes, but never computes, pay.
function bonusGuide(formatPercent){
  const fmt=(amount,digits=0)=>Number(amount).toLocaleString('en-IN',{maximumFractionDigits:digits})
  const rs=n=>'₹'+fmt(n), pct=formatPercent||(n=>fmt(n,3)+'%')
  const start=(r,t)=>t*r.bands[0].from/100
  function rule(r,t,team=false){
    const first=start(r,t)
    const subject=team?'The team must collect':'Collect'
    const amount=rs(Math.ceil(t*r.min/100))
    const condition=!r.min?'':r.proportional?
      ` At least ${pct(r.min)} of that month’s collections must come from high margin products, up to a requirement of ${amount}.`:
      ` At least ${amount} of the total must come from high margin products.`
    return `${subject} more than ${rs(first)} in total.${condition}`
  }
  function progress(r,x,y,met=true,team=false){
    if(y.invalid)return y.invalid
    if(!r.enabled)return 'This plan does not pay a personal bonus.'
    if(r.needsTarget&&!met)return 'The manager must meet the personal target before the team bonus can be paid.'
    const first=start(r,x.target), collected=x.basic+x.advanced
    if(!collected)return rule(r,x.target,team)
    if(collected<=first||x.advanced<y.minimum){
      const f=r.min/100
      const need=r.proportional&&f<1?Math.min(x.target*f,x.basic*f/(1-f)):x.target*f
      const add=Math.max(0,Math.ceil(need-x.advanced-1e-8))
      const above=Math.max(0,Math.floor(first-collected)+1)
      const who=team?'The team needs':'You need'
      if(add>=above&&add>0)return `${who} ${rs(add)} more from high margin products if low margin product collections stay the same.`
      if(r.proportional&&f>0){
        return `${who} ${rs(above)} more in total, including at least ${rs(Math.max(0,Math.ceil(Math.min(collected+above,x.target)*f-x.advanced-1e-8)))} more from high margin products.`
      }
      return `${who} ${rs(above)} more to cross ${rs(first)}${add>0?', including '+rs(add)+' from high margin products':''}.`
    }
    if(!y.retained&&!y.bonus)return 'Selling below MSP reduces this bonus to ₹0 this month.'
    if(!y.total)return 'The bonus rounds to ₹0 for these amounts.'
    return `${rs(collected-first)} of ${rs(collected)} earns a bonus.`
  }
  function priceLabel(y){
    if(y.invalid)return 'Check the selling price'
    const gap=Number((y.msp-100).toFixed(3))
    return gap===0?'At MSP':pct(Math.abs(gap))+(gap<0?' below':' above')+' MSP'
  }
  function under(m){
    const floor=m.required-m.tolerance
    return floor===100?'below MSP':'below '+pct(floor)+' of MSP'
  }
  function effect(r,y){
    if(y.invalid)return y.invalid
    if(!r.enabled)return ''
    const floor=r.msp.required-r.msp.tolerance
    const price=floor===100?'MSP':pct(floor)+' of MSP'
    // At or above the required price, anything below 100% is the plan's own limit.
    const capped=y.msp>=floor&&y.retained<100
    const limit=`This plan pays ${pct(y.retained)} of the bonus at most`
    const before=Math.round(y.gross*r.shareFactor)
    if(y.eligible&&before>0){
      const difference=y.total-before
      if(difference){
        const change=`from ${rs(before)} to ${rs(y.total)}.`
        return difference>0?`Selling prices raise the bonus ${change}`:
          capped?`${limit}, which takes it ${change}`:`Selling ${under(r.msp)} reduces the bonus ${change}`
      }
    }
    if(capped)return `At ${price} or above: no price deduction. ${limit}.`
    if(y.retained>=100)return y.msp>=floor?`At ${price} or above: no deduction.`:'This price does not reduce the bonus.'
    return `Selling ${under(r.msp)} reduces the bonus by ${pct(100-y.retained)}.`
  }
  function points(m){
    if(m.deductStandard&&m.deductExtra)return 'Subtract the cost of all contractor points from the billed amount.'
    if(m.deductStandard)return 'Subtract only the cost of the contractor points included by the company.'
    if(!m.deductExtra)return 'Contractor points do not affect your bonus.'
    return 'The company covers the usual contractor points. If you offer ₹20 in extra points on a ₹410 sale, we count ₹390.'
  }
  function priceRule(m,retention){
    const cut=m.required-m.tolerance
    const example=Math.max(0,cut-2)
    const sold=example===100?'MSP':pct(Math.abs(100-example))+(example>100?' above':' below')+' MSP'
    const base=cut===100?'MSP':pct(cut)+' of MSP'
    const line=m.penalty?`For every 1% below ${base}, the bonus drops by ${pct(m.penalty)}.`:'Lower prices do not reduce the bonus.'
    return `${line} For example, if prices average ${sold}, a ₹10,000 bonus becomes ${rs(100*retention({...m,max:100},example))}.`
  }
  function billSummary(x,r,y){
    if(y.invalid||x.pricing!=='detail')return ''
    const cost=(r.msp.deductStandard?x.standard:0)+(r.msp.deductExtra?x.extra:0)
    const diff=Math.round(x.invoice-cost-x.floor)
    return (cost?rs(x.invoice)+' billed − '+rs(cost)+' in points = '+(x.invoice<cost?'−':'')+rs(Math.abs(x.invoice-cost))+'. ':'')+(diff?'That’s '+rs(Math.abs(diff))+(diff>0?' above':' below')+' MSP.':'The price matches MSP.')
  }
  return {rule,progress,effect,priceLabel,priceRule,points,billSummary,under}
}
// Render the same price inputs in both views. No employee information is embedded here.
function priceForm(input,prefix,m,sim){
  const g=bonusGuide(), detailed=input.pricing==='detail'
  const attr=k=>sim?`data-sim="${prefix}.${k}"`:`id="${prefix}${k}"`
  const fields={
    invoice:['Billed after discounts (₹)','Use the total before contractor points.'],
    floor:['Total at MSP (₹)','For each product, multiply its MSP by the quantity sold. Add the results.'],
    standard:['Standard contractor points (₹)','Enter the cost of the company’s usual offer.'],
    extra:['Extra contractor points (₹)','Include only points beyond the usual offer.']
  }
  function amount(k,title,help,active=true){
    if(sim)[title,help]=fields[k]
    const v=Number(input[k])||0
    return `<label ${active?'':'hidden'}>${title}<input type="text" data-inr inputmode="numeric" ${attr(k)} value="${INR.fmt(v)}"><small>${help}</small></label>`
  }
  return `<details class="price-check" data-price="${prefix}" ${detailed?'open':''}>
    <summary><span>Check selling prices<small data-price-label></small></span></summary>
    <div class="price-body">
    <p class="msp-note"><b>MSP (minimum selling price)</b> is the lowest price the company sets for a product. This checks how much of MSP the goods were sold at.</p>
    <label>How will you enter the selling price?
      <select ${attr('pricing')}><option value="quick" ${detailed?'':'selected'}>As a % of MSP</option><option value="detail" ${detailed?'selected':''}>From this month’s bills</option></select>
    </label>
    <div id="${prefix}quick" ${detailed?'hidden':''}>
      <label>Price as % of MSP
        <input type="number" min="0" step="any" inputmode="decimal" ${attr('msp')} value="${Number(input.msp)}">
      </label>
      ${sim?`<input type="range" min="0" max="${Math.max(120,input.msp)}" step="0.1" aria-label="Price as a percentage of MSP" data-slide="${prefix}.msp" value="${input.msp}">`:''}
      <p>Example: goods worth ₹20,00,000 at MSP, sold for ₹19,00,000, were sold at 95% of MSP. Enter 100 if sold at MSP.</p>
      ${!sim&&(m.deductStandard||m.deductExtra)?'<p>Use the price after contractor points.</p>':''}
      ${m.share?'<p>Use bills to include the bonus for higher prices.</p>':''}
    </div>
    <div id="${prefix}detail" ${detailed?'':'hidden'} class="bill-inputs">
      <p>${sim?'Include all bills issued this month, paid and unpaid.':'Use all bills issued this month, even if customers haven’t paid yet. Enter amounts in rupees.'}</p>
      ${amount('invoice','What did you bill customers?','Enter the total after discounts, before subtracting the cost of contractor points.')}
      ${amount('floor','What is the MSP total for these goods?','Multiply each product’s MSP by the quantity sold. Add the amounts together.')}
      ${amount('standard','Cost of points included by the company','Enter the rupee cost of the usual contractor offer.',m.deductStandard)}
      ${amount('extra','Extra contractor points in rupees','Enter only the cost of points you offered beyond the company’s usual offer. Use 0 for none.',m.deductExtra)}
      ${sim?'':'<p>'+g.points(m)+'</p>'}
      <div data-bill-summary></div>
    </div>
    <div class="price-effect" data-price-effect></div>
    </div>
  </details>`
}
