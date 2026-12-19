/* Policy editor. A draft is committed only when the complete policy validates. */
(function () {
  'use strict';
  var draft, lastPolicy;
  var clone = function (x) { return JSON.parse(JSON.stringify(x)); };
  var h = function (x) { return App.esc(String(x == null ? '' : x)); };
  var value = function (path) { return path.split('.').reduce(function (o, k) { return o[k]; }, draft); };
  var set = function (path, v) { var keys = path.split('.'), key = keys.pop(), obj = keys.reduce(function (o, k) { return o[k]; }, draft); obj[key] = v; };
  function field(label, path, options) {
    options = options || {};
    var v = value(path), type = options.type || 'number', cash=options.unit==='₹';
    if(cash){type='text';v=INR.fmt(v)}
    return '<label class="ps-field"><span>' + h(label) + '</span><span class="ps-input"><input data-ps="' + h(path) + '" type="' + type + '" ' + (cash?'data-inr inputmode="numeric"':type === 'number' ? 'step="any" min="0" inputmode="decimal"' : '') + ' value="' + h(Number.isNaN(v) ? '' : v) + '">' + (options.unit ? '<span>' + h(options.unit) + '</span>' : '') + '</span>' + (options.hint ? '<small>' + h(options.hint) + '</small>' : '') + '</label>';
  }
  function toggle(label, path, help) {
    return '<label class="ps-toggle"><input type="checkbox" data-ps="' + h(path) + '" ' + (value(path) ? 'checked' : '') + '><span><strong>' + h(label) + '</strong>' + (help ? '<small>' + h(help) + '</small>' : '') + '</span></label>';
  }
  function section(title, description, body, open) {
    return '<details class="card ps-section"' + (open ? ' open' : '') + '><summary><span><strong>' + h(title) + '</strong><small>' + h(description) + '</small></span></summary><div class="ps-body">' + body + '</div></details>';
  }
  function bands(path) {
    var rows = draft[path].map(function (b, i) {
      return '<tr><td>' + field('Start above this share of target', path + '.' + i + '.from', {unit:'%'}) + '</td><td>' + field('Bonus on low margin products', path + '.' + i + '.basic', {unit:'%'}) + '<small class="slab-value" data-rupees="'+path+'.'+i+'.basic"></small></td><td>' + field('Bonus on high margin products', path + '.' + i + '.advanced', {unit:'%'}) + '<small class="slab-value" data-rupees="'+path+'.'+i+'.advanced"></small></td><td><button type="button" class="btn small" data-ps-remove="' + path + ':' + i + '" aria-label="Remove slab ' + (i + 1) + '">Remove</button></td></tr>';
    }).join('');
    return '<p class="hint">Each percentage applies only to money in that slab. The last row has no upper limit.</p><div class="scroll"><table class="ps-table"><thead><tr><th>Start above (% of target)</th><th>Low margin products</th><th>High margin products</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div><button type="button" class="btn small" data-ps-add-band="' + path + '">+ Add slab</button><p class="ps-falling hint" data-falling="' + path + '"></p>';
  }
  function graph() {
    var cfg = draft.msp, points = [];
    for (var x = 80; x <= 120; x += 2) {
      var y = E.retention(cfg, x);
      if (!Number.isFinite(y)) return '<p class="hint">Enter valid MSP settings to see the bonus.</p>';
      points.push(((x - 80) / 40 * 300).toFixed(1) + ',' + (100 - Math.max(0, Math.min(100, y))).toFixed(1));
    }
    return '<svg viewBox="0 0 300 110" role="img" aria-label="Share of the bonus paid at different selling prices" preserveAspectRatio="none"><path d="M0 0H300 M0 50H300 M0 100H300" stroke="#dce5e3" fill="none"/><polyline points="' + points.join(' ') + '" fill="none" stroke="#086c60" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><div class="between hint"><span>80% of MSP</span><span>100%</span><span>120%</span></div><p class="hint">At 95% of MSP the junior keeps ' + h(App.pct(E.retention(cfg,95))) + '. At 100% the junior keeps ' + h(App.pct(E.retention(cfg,100))) + '.</p>';
  }
  function render(root) {
    var roles = draft.roles.map(function (r, i) {
      var assigned = App.state.people.filter(function (p) { return p.role === r.id; }).length;
      var targets = r.targets.map(function (target, j) { return '<div class="ps-target">' + field('Target ' + (j + 1), 'roles.' + i + '.targets.' + j, {unit:'₹'}) + '<button type="button" class="btn small" data-ps-target-remove="' + i + ':' + j + '"' + (r.targets.length <= 1 ? ' disabled title="Keep at least one target"' : '') + ' aria-label="Remove target ' + (j + 1) + ' for ' + h(r.name) + '">Remove</button></div>'; }).join('');
      return '<div class="ps-item"><div class="ps-grid">' + field('Role name', 'roles.' + i + '.name', {type:'text'}) + field('Share of the usual bonus', 'roles.' + i + '.factor', {unit:'%'}) + '</div><div class="ps-targets">' + targets + '</div><button type="button" class="btn small" data-ps-target-add="' + i + '">+ Add target</button><div><button type="button" class="btn small" data-ps-remove="roles:' + i + '"' + (assigned ? ' disabled' : '') + '>Remove role</button>' + (assigned ? '<p class="hint ps-assigned">Assigned to ' + assigned + ' ' + (assigned === 1 ? 'person' : 'people') + '. Reassign them before removing this role.</p>' : '') + '</div></div>';
    }).join('');
    var stages = draft.stages.map(function (stage, i) {
      var assigned = App.state.people.filter(function (p) { return p.stage === stage.id; }).length;
      return '<div class="ps-item"><div class="ps-grid">' + field('Stage name', 'stages.' + i + '.name', {type:'text'}) + field('Share of the usual bonus', 'stages.' + i + '.factor', {unit:'%'}) + '</div><div><button type="button" class="btn small" data-ps-remove="stages:' + i + '"' + (assigned ? ' disabled' : '') + '>Remove stage</button>' + (assigned ? '<p class="hint ps-assigned">Assigned to ' + assigned + ' ' + (assigned === 1 ? 'person' : 'people') + '. Reassign them before removing this stage.</p>' : '') + '</div></div>';
    }).join('');
    root.innerHTML = '<div class="ps-wrap stack">' + App.policyTools() + '<div class="card pad ps-status" aria-live="polite"><div class="between"><div><div class="eyebrow">CURRENT PLAN</div><strong data-ps-status>Checking policy…</strong></div><span data-ps-impact class="hint"></span></div><div data-ps-errors></div></div>' +
      section('Policy details', 'Name, effective date, budget and terms', '<div class="ps-grid">' + field('Draft name','name',{type:'text'}) + field('Effective date','effective',{type:'date'}) + field('Monthly budget','budget',{unit:'₹'}) + '</div><label class="ps-field"><span>Plan terms</span><textarea data-ps="terms" rows="5">' + h(draft.terms) + '</textarea></label><p class="hint">Terms appear in each exported plan. The budget is a planning reference and does not cap payouts.</p>') +
      section('Bonus by product', 'How much each ₹1,00,000 earns as collections grow',
        '<p class="hint">The first row sets when bonuses start. For a ₹15,00,000 target, 80% means only the money above ₹12,00,000 earns a bonus.</p>' +
        bands('bands') +
        toggle('Automatically set the bonus for high margin products','advancedLink','Turn this off to edit each product column yourself.') +
        field('High margin product bonus as a share of the low margin product bonus','advancedFactor',{unit:'%',hint:'150% means a ₹500 bonus on low margin products becomes ₹750 on high margin products.'}),true) +
      section('Which products are low margin or high margin?', 'Add names so employees know where to enter each payment',
        '<p class="hint">Add product names or examples for each group. These appear in the simulator and on employee plans. Leave either field blank to omit its examples.</p><div class="ps-grid">'+
        field('Low margin products','basicExamples',{type:'text'}) + field('High margin products','advancedExamples',{type:'text'}) + '</div>') +
      section('How much must come from high margin products?', 'Choose the rule for personal and team bonuses',
        field('Share of the target required from high margin products','min',{unit:'%'}) + '<p class="note" data-min-example></p>'+
        toggle('Lower the requirement when collections are below target','proportional','Use the same percentage of the amount collected until the target is reached. After that, the required rupee amount stays fixed.') +
        toggle('Apply this rule to personal sales','checkPersonal','If the junior collects too little from high margin products, their personal bonus is zero.') +
        toggle('Apply this rule to team sales','checkTeam','Check the team’s combined payments against its own target.') +
        toggle('Require managers to reach their own target first','teamNeedsTarget','Leave this off so managers can earn a team bonus even when they miss their own target.')) +
      section('Team bonus', 'What managers earn from their team’s sales', field('Manager’s cut of the team’s bonus','teamFactor',{unit:'%',hint:'At 25%, a ₹10,000 bonus calculated on team sales pays the manager ₹2,500.'}) + toggle('Use the same slabs for personal and team sales','teamLinked','Turn this off to choose a different starting point or amounts for the team.') + '<div class="ps-team-bands">' + bands('teamBands') + '</div><p class="hint">Use only the team members’ sales. Leave out the manager’s own sales.</p>') +
      section('Roles and targets', 'Edit role names, target choices and bonus percentages', '<p class="hint">At 100% the bonus stays the same. At 80%, a ₹1,000 bonus becomes ₹800. Changing target choices does not change targets already assigned to people. Reassign people before removing a role.</p>' + roles + '<button type="button" class="btn small" data-ps-add="roles">+ Add role</button>') +
      section('City stage and joining date', 'How the city and joining date change the bonus', '<p class="hint">100% leaves a rate unchanged. Reassign people before removing a stage.</p>' + stages + '<button type="button" class="btn small" data-ps-add="stages">+ Add stage</button><div class="ps-grid ps-space">' + field('Months after joining','months',{unit:'months'}) + field('Share of the bonus in those months','newFactor',{unit:'%'}) + field('Share of the bonus after that','regularFactor',{unit:'%'}) + '</div><p class="hint">The joining date and the selected day determine which percentage applies.</p>') +
      section('Selling prices and contractor points', 'How much lower prices reduce the bonus',
        '<p class="hint">Compare the month’s bills with the company’s minimum selling price (MSP) for the same goods. A sale above MSP can cover a sale below it.</p>'+
        '<div class="ps-grid">'+field('Price needed for the full bonus','msp.required',{unit:'%',hint:'100% means MSP (minimum selling price).'})+
        field('Shortfall allowed before a cut','msp.tolerance',{unit:'%',hint:'With a 100% target and 2% allowed, cuts start below 98%.'})+
        field('Bonus cut for every 1% below that price','msp.penalty',{unit:'%'})+'</div><p class="note" data-price-example></p>'+
        toggle('Subtract the cost of the usual contractor points','msp.deductStandard','Leave off when the company covers the points included with each product.')+
        toggle('Subtract the cost of extra points the junior offers','msp.deductExtra','A ₹410 bill with ₹20 of extra points counts as ₹390 when only this box is checked.')+
        '<div class="ps-grid">'+field('Least the junior keeps after a price cut','msp.min',{unit:'%'})+field('Most the junior keeps before extra rewards','msp.max',{unit:'%'})+
        field('Share of sales above the required price','msp.share',{unit:'%',hint:'Use 0 for no extra reward. At 10%, selling ₹1,000 above the required price adds ₹100 before any team split. Enter bills to include it.'})+'</div><div class="ps-graph" data-ps-graph></div>') + '</div>';
    update(root);
  }
  function update(root) {
    var errors;
    if (draft.advancedLink) ['bands', 'teamBands'].forEach(function (key) { draft[key].forEach(function (b) { b.advanced = b.basic * draft.advancedFactor / 100; }); });
    try { errors = E.validate(draft); } catch (e) { errors = ['Complete all policy fields with valid values.']; }
    ['bands', 'teamBands'].forEach(function (key) { draft[key].forEach(function (band, i, all) { if (i && band.from <= all[i - 1].from) errors.push((key === 'bands' ? 'Personal' : 'Team') + ' slab ' + (i + 1) + ' lower must start above the previous slab.'); }); });
    root.querySelector('[data-ps-status]').textContent = errors.length ? 'Fix the draft to apply changes' : 'Changes applied';
    var box = root.querySelector('[data-ps-errors]');
    box.innerHTML = errors.length ? '<ul class="ps-errors">' + errors.map(function (s) { return '<li>' + h(s) + '</li>'; }).join('') + '</ul>' : '';
    root.querySelectorAll('[data-ps]').forEach(function (el) {
      var path = el.getAttribute('data-ps'), match = /^(bands|teamBands)\.(\d+)\.from$/.exec(path), badOrder = match && Number(match[2]) > 0 && draft[match[1]][Number(match[2])].from <= draft[match[1]][Number(match[2]) - 1].from;
      var badNumber = el.hasAttribute('data-inr') ? !Number.isFinite(INR.read(el.value)) : el.type === 'number' && (!Number.isFinite(Number(el.value)) || el.value.trim() === '' || Number(el.value) < 0);
      var requiredText = /^(name|effective|roles\.\d+\.name|stages\.\d+\.name)$/.test(path) && !el.value.trim();
      el.setAttribute('aria-invalid', badNumber || badOrder || requiredText ? 'true' : 'false');
    });
    ['bands','teamBands'].forEach(function (key) {
      var falling = draft[key].some(function (b, i, a) { return i && (b.basic < a[i-1].basic || (!draft.advancedLink && b.advanced < a[i-1].advanced)); });
      root.querySelector('[data-falling="' + key + '"]').textContent = falling ? 'A later slab pays less. Check that this is intentional.' : '';
    });
    root.querySelector('.ps-team-bands').hidden = draft.teamLinked;
    root.querySelectorAll('[data-ps$=".advanced"]').forEach(function (el) { el.disabled = draft.advancedLink; if (draft.advancedLink) { var linkedValue = value(el.getAttribute('data-ps')); el.value = Number.isFinite(linkedValue) ? String(Number(linkedValue.toPrecision(12))) : ''; } el.title = draft.advancedLink ? 'Controlled by the high margin product bonus setting' : ''; });
    root.querySelectorAll('[data-rupees]').forEach(el=>{
      const rate=value(el.dataset.rupees)
      el.textContent=Number.isFinite(rate)?'₹'+(rate*1000).toLocaleString('en-IN',{maximumFractionDigits:2})+' per lakh':''
    })
    root.querySelector('[data-ps="advancedFactor"]').closest('label').hidden=!draft.advancedLink
    root.querySelector('[data-min-example]').textContent=Number.isFinite(draft.min)?'For a ₹15,00,000 target and ₹13,00,000 collected, at least '+App.money(Math.ceil(draft.min*(draft.proportional?13000:15000)))+' must come from high margin products when the rule applies.':'Enter a percentage.'
    root.querySelector('[data-price-example]').textContent=errors.length?'Check the highlighted settings.':bonusGuide().priceRule(draft.msp,E.retention)
    var g = root.querySelector('[data-ps-graph]');
    try { g.innerHTML = graph(); } catch (e) { g.textContent = 'Enter valid MSP settings to see the bonus.'; }
    if (!errors.length) {
      App.state.policy = clone(draft); lastPolicy = App.state.policy; App.save();
      try {
        var state = App.state, ref = state.versions[state.ref];
        var total = function (p) { return state.people.reduce(function (sum, e) { return sum + E.evaluate(p,e,state.people,state.date).total; }, 0); };
        var diff = ref ? total(draft) - total(ref) : 0;
        root.querySelector('[data-ps-impact]').textContent = ref ? 'Change in total bonuses · ' + (diff > 0 ? '+' : diff < 0 ? '−' : '') + App.money(Math.abs(diff)) : '';
      } catch (e) { root.querySelector('[data-ps-impact]').textContent = ''; }
    } else root.querySelector('[data-ps-impact]').textContent = 'Last valid policy remains active';
  }
  window.drawSettings = function (root) {
    if (!draft || lastPolicy !== App.state.policy) { draft = clone(App.state.policy); lastPolicy = App.state.policy; }
    render(root);
    root.oninput = function (event) {
      var el = event.target, path = el.getAttribute('data-ps'); if (!path) return;
      set(path, el.hasAttribute('data-inr') ? INR.read(el.value) : el.type === 'checkbox' ? el.checked : el.type === 'number' ? (el.value.trim() === '' ? NaN : Number(el.value)) : el.value);
      update(root);
    };
    root.onclick = function (event) {
      var button = event.target.closest('button'); if (!button) return;
      var remove = button.getAttribute('data-ps-remove'), add = button.getAttribute('data-ps-add'), band = button.getAttribute('data-ps-add-band'), targetAdd = button.getAttribute('data-ps-target-add'), targetRemove = button.getAttribute('data-ps-target-remove');
      if (targetAdd !== null) { draft.roles[Number(targetAdd)].targets.push(300000); }
      else if (targetRemove) { var targetParts = targetRemove.split(':'), targets = draft.roles[Number(targetParts[0])].targets; if (targets.length > 1) targets.splice(Number(targetParts[1]), 1); }
      else if (remove) { var parts = remove.split(':'), collection = parts[0], item = draft[collection][Number(parts[1])]; if ((collection === 'roles' || collection === 'stages') && App.state.people.some(function (person) { return person[collection === 'roles' ? 'role' : 'stage'] === item.id; })) return; draft[collection].splice(Number(parts[1]),1); }
      else if (add) { var id = 'custom-' + Date.now() + '-' + Math.random().toString(36).slice(2,7); draft[add].push(add === 'roles' ? {id:id,name:'New role',targets:[300000,500000],factor:100} : {id:id,name:'New stage',factor:100}); }
      else if (band) { var a = draft[band], last = a[a.length-1] || {from:0,basic:0,advanced:0}; a.push({from:last.from+10,basic:last.basic,advanced:last.advanced}); }
      else return;
      var opened = Array.from(root.querySelectorAll('details')).map(function (d) { return d.open; });
      render(root); root.querySelectorAll('details').forEach(function (d,i) { d.open = opened[i]; });
    };
  };
}());
