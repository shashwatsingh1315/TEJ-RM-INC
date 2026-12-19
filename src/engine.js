/* Shared calculation core. This function is serialized into individual plans. */
function makeCore() {
  const finite = n => typeof n === 'number' && Number.isFinite(n);
  function retention(c, a) {
    if (!finite(a)) return 0;
    return Math.max(c.min, Math.min(c.max, 100 - Math.max(0, c.required - c.tolerance - a) * c.penalty));
  }
  function calc(r, input, personalTargetMet = true) {
    const empty = {total:0,gross:0,bonus:0,adjustment:0,retained:0,achievement:0,msp:0,collections:0,minimum:0,eligible:false,reason:'',lines:[],invalid:''};
    const fail = msg => ({...empty,invalid:msg,reason:msg});
    if (!r || !input) return fail('Missing calculation inputs.');
    const {target,basic,advanced} = input;
    if (![target,basic,advanced].every(finite) || target <= 0 || basic < 0 || advanced < 0) return fail('Enter a positive target and non-negative collections.');
    const collections = basic + advanced;
    if (!finite(collections)) return fail('Collections are too large.');
    const minimum = r.min * (r.proportional ? Math.min(collections,target) : target) / 100;
    let achievement, surplus = 0;
    if (input.pricing === 'detail') {
      const vals = [input.invoice,input.floor,input.standard,input.extra];
      if (!vals.every(finite) || vals.some(x => x < 0) || input.floor <= 0) return fail('Enter a total above ₹0 for the goods at MSP. Check that the bill and points amounts are zero or more.');
      const numerator = input.invoice - (r.msp.deductStandard ? input.standard : 0) - (r.msp.deductExtra ? input.extra : 0);
      achievement = numerator / input.floor * 100;
      surplus = Math.max(0,numerator - input.floor * r.msp.required / 100);
    } else if (input.pricing === 'quick' && finite(input.msp) && input.msp >= 0) {
      achievement = input.msp;
    } else return fail('Enter a price percentage or use the amounts from this month’s bills.');
    const retained = retention(r.msp,achievement);
    let gross = 0;
    const lines = r.bands.map((b,i) => {
      const next = r.bands[i+1];
      const amount = Math.max(0,Math.min(collections,next ? next.from * target / 100 : Infinity) - b.from * target / 100);
      const rate = collections ? (b.basic * basic + b.advanced * advanced) / collections : 0;
      const pay = amount * rate / 100;
      gross += pay;
      return {from:b.from,to:next ? next.from : null,amount,rate,pay};
    });
    const eligible = !!r.enabled && advanced >= minimum && (!r.needsTarget || personalTargetMet);
    let reason = '';
    if (!r.enabled) reason = 'This bonus is turned off.';
    else if (r.needsTarget && !personalTargetMet) reason = 'Meet the personal target to qualify for team pay.';
    else if (advanced < minimum) reason = 'Too little was collected from high margin products to qualify.';
    else if (!collections) reason = 'Enter collections to see earnings.';
    else if (!gross && !(surplus && r.msp.share)) reason = 'Collect more than the amount where the first slab starts.';
    else if (!retained && !(surplus && r.msp.share)) reason = 'Selling prices reduce this bonus to ₹0.';
    const adjustment = gross * (retained / 100 - 1);
    const bonus = eligible && gross>0 ? surplus * r.msp.share / 100 * r.shareFactor : 0;
    const payable=(gross + adjustment) * r.shareFactor + bonus;
    const total = eligible ? Math.round(payable + Number.EPSILON * Math.max(1,payable) * 4) : 0;
    return {total,gross,bonus,adjustment,retained,achievement:100*collections/target,msp:achievement,collections,minimum,eligible,reason,lines,invalid:''};
  }
  function solve(r,input,desired,advancedShare) {
    if (!finite(desired) || desired < 0 || !finite(advancedShare) || advancedShare < 0 || advancedShare > 100) return null;
    const at = n => calc(r,{...input,basic:n*(1-advancedShare/100),advanced:n*advancedShare/100});
    if (at(0).invalid) return null;
    if (desired === 0) return 0;
    let high = 1;
    while (high < Number.MAX_SAFE_INTEGER && at(high).total < desired) high = Math.min(Number.MAX_SAFE_INTEGER, high * 2);
    if (at(high).total < desired) return null;
    let low = 0;
    while (low < high) { const mid = low + Math.floor((high-low)/2); if (at(mid).total >= desired) high = mid; else low = mid + 1; }
    return low;
  }
  return {calc,retention,solve};
}
function makeEngine() {
  const core = makeCore();
  const clone = x => JSON.parse(JSON.stringify(x));
  function defaults() {
    const bands = [{from:80,basic:.5,advanced:.75},{from:100,basic:1,advanced:1.5},{from:140,basic:3.5,advanced:5.25}];
    return {name:'Standard',basicExamples:'',advancedExamples:'',effective:'2026-12-01',budget:100000,roles:[{id:'se',name:'Sales Executive',targets:[300000,500000],factor:80},{id:'jr',name:'Junior RM',targets:[600000,1200000],factor:90},{id:'rm',name:'RM',targets:[1500000,2500000],factor:100}],stages:[{id:'launch',name:'Launch',factor:120},{id:'ramp',name:'Ramp-up',factor:100},{id:'mature',name:'Mature',factor:90}],months:3,newFactor:110,regularFactor:100,advancedLink:true,advancedFactor:150,bands,min:25,proportional:false,checkPersonal:true,checkTeam:true,teamFactor:25,teamLinked:true,teamBands:clone(bands),teamNeedsTarget:false,msp:{required:100,tolerance:0,penalty:10,min:0,max:100,share:0,deductStandard:false,deductExtra:true},terms:'Your manager will check the payments and bills before confirming your bonus.'};
  }
  function validate(p) {
    const errors = [], num = (v,label,max=Infinity) => {if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > max) errors.push(label+' must be a valid non-negative number'+(max<Infinity?' no greater than '+max:'')+'.');};
    if (!p || typeof p !== 'object') return ['Policy is missing.'];
    ['name','effective','terms'].forEach(k => {if (typeof p[k] !== 'string' || (k !== 'terms' && !p[k].trim())) errors.push(k+' is required.');});
    if (typeof p.effective === 'string' && !/^\d{4}-\d{2}-\d{2}$/.test(p.effective)) errors.push('Effective date must be YYYY-MM-DD.');
    ['budget','months','newFactor','regularFactor','advancedFactor','teamFactor'].forEach(k=>num(p[k],k)); num(p.min,'Minimum',100);
    if (!Number.isInteger(p.months)) errors.push('Use a whole number of months.');
    if (p.teamFactor>100) errors.push('The manager’s cut cannot exceed 100%.');
    if (p.msp && p.msp.share>100) errors.push('The share of sales above the required price cannot exceed 100%.');
    if (p.msp && p.msp.tolerance>p.msp.required) errors.push('The allowed shortfall cannot exceed the required price.');
    if (p.msp && p.msp.max>100) errors.push('The most someone can keep is 100% of the bonus.');
    ['advancedLink','proportional','checkPersonal','checkTeam','teamLinked','teamNeedsTarget'].forEach(k=>{if(typeof p[k] !== 'boolean') errors.push(k+' must be true or false.');});
    ['roles','stages'].forEach(k=>{if(!Array.isArray(p[k]) || !p[k].length) {errors.push(k+' must include at least one item.');return;} const ids=new Set(); p[k].forEach(x=>{if(!x || typeof x.id!=='string' || !x.id || typeof x.name!=='string' || !x.name.trim() || ids.has(x.id)) errors.push(k+' needs unique IDs and names.'); else ids.add(x.id); num(x && x.factor,k+' factor'); if(k==='roles') {if(!x || !Array.isArray(x.targets) || !x.targets.length) errors.push('Role targets are required.'); else x.targets.forEach(v=>{num(v,'Role target');if(!Number.isSafeInteger(v)||v<=0) errors.push('Use a positive whole rupee target.');});}});});
    ['bands','teamBands'].forEach(k=>{if(!Array.isArray(p[k])||!p[k].length){errors.push(k+' must include at least one band.');return;} let prev=-1;p[k].forEach(b=>{if(!b){errors.push(k+' has an invalid band.');return;} num(b.from,k+' boundary');num(b.basic,'Low margin product rate');num(b.advanced,'High margin product rate');if(b.from<=prev)errors.push(k+' boundaries must increase.');prev=b.from;});});
    if(!p.msp || typeof p.msp!=='object') errors.push('MSP settings are required.'); else {['required','tolerance','penalty','min','max','share'].forEach(k=>num(p.msp[k],'MSP '+k)); if(p.msp.min>p.msp.max) errors.push('The smallest share of the bonus paid cannot exceed the largest share.'); ['deductStandard','deductExtra'].forEach(k=>{if(typeof p.msp[k]!=='boolean')errors.push('MSP '+k+' must be true or false.');});}
    return errors;
  }
  function profile(p,e,date,team) {
    const role=p.roles.find(x=>x.id===e.role), stage=p.stages.find(x=>x.id===e.stage);
    const d=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date||''), j=/^(\d{4})-(\d{2})-(\d{2})$/.exec(e.joined||'');
    const months=d&&j ? (Number(d[1])-Number(j[1]))*12+Number(d[2])-Number(j[2]) : Infinity;
    const anniversary=j&&d ? Math.min(+j[3],new Date(Date.UTC(+d[1],+d[2],0)).getUTCDate()) : 1;
    const isNew=months>=0 && (months<p.months || (months===p.months && p.months>0 && +d[3]<anniversary));
    const tenure=isNew ? p.newFactor : p.regularFactor;
    const factor=(role?.factor ?? 100)*(stage?.factor ?? 100)*tenure/1000000;
    const bands=(team && !p.teamLinked?p.teamBands:p.bands).map(b=>({from:b.from,basic:b.basic*factor,advanced:(p.advancedLink?b.basic*p.advancedFactor/100:b.advanced)*factor}));
    return {bands,rateFactor:factor,tenureFactor:tenure,isNew,min:(team?p.checkTeam:p.checkPersonal)?p.min:0,proportional:p.proportional,msp:clone(p.msp),shareFactor:team?p.teamFactor/100:1,enabled:team?!!e.team:!!e.personal,needsTarget:!!(team&&p.teamNeedsTarget)};
  }
  function scope(e,people,team) {
    if(!team) return {...e.own,target:e.target};
    if(e.mode==='manual') return {...e.manual};
    const reports=people.filter(x=>x.manager===e.id);
    if(!reports.length) return {target:0,basic:0,advanced:0,pricing:'quick',msp:0,invalid:'No juniors are assigned.'};
    const inputs=reports.map(x=>({...x.own,target:x.target}));
    if(inputs.some(x=>![x.target,x.basic,x.advanced].every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0) || x.target<=0)) return {target:0,basic:0,advanced:0,pricing:'quick',msp:0,invalid:'Check the target and collections for each junior.'};
    const sum=k=>inputs.reduce((a,x)=>a+x[k],0);
    const out={target:sum('target'),basic:sum('basic'),advanced:sum('advanced')};
    if(inputs.every(x=>x.pricing==='detail')) {
      if(inputs.some(x=>![x.invoice,x.floor,x.standard,x.extra].every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0)||x.floor<=0)) return {...out,pricing:'detail',invalid:'Check the bill amounts for each team member.'};
      return {...out,pricing:'detail',invoice:sum('invoice'),floor:sum('floor'),standard:sum('standard'),extra:sum('extra'),estimated:false};
    }
    // Preserve individual detailed figures so policy-specific deductions are applied in evaluate.
    const weighted = inputs.reduce((a,x) => a + (x.basic+x.advanced) * (x.pricing==='quick' && Number.isFinite(x.msp) ? x.msp : x.floor > 0 ? (x.invoice-x.extra)/x.floor*100 : 0),0);
    const weight=out.basic+out.advanced;
    return {...out,pricing:'quick',msp:weight?weighted/weight:100,estimated:true,_inputs:inputs};
  }
  function evaluate(p,e,people,date) {
    const own=scope(e,people,false), personal=core.calc(profile(p,e,date,false),own);
    let teamInput=scope(e,people,true);
    if(teamInput._inputs) {
      let weight=0, value=0, invalid='';
      teamInput._inputs.forEach(x=>{const c=core.calc({...profile(p,e,date,true),enabled:true},x); if(c.invalid) invalid=c.invalid; const w=x.basic+x.advanced; weight+=w; value+=w*c.msp;});
      teamInput={...teamInput,msp:weight?value/weight:100,invalid};
    }
    let team;
    if(!e.team) team=core.calc(profile(p,e,date,true),{target:1,basic:0,advanced:0,pricing:'quick',msp:100},false);
    else if(teamInput.invalid || !(teamInput.target>0)) team={...core.calc(profile(p,e,date,true),{target:1,basic:0,advanced:0,pricing:'quick',msp:100},false),invalid:teamInput.invalid||'A team target is required.',reason:teamInput.invalid||'A team target is required.'};
    else team=core.calc(profile(p,e,date,true),teamInput,own.basic+own.advanced>=own.target);
    return {personal,team,total:personal.total+team.total};
  }
  return {defaults,validate,profile,scope,evaluate,...core};
}
window.makeCore = makeCore;
window.E = makeEngine();
