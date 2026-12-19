# Incentive Studio · Product requirements
**Version 1 · 13 December 2026 · Monthly sales incentives**

## 1. The two decisions this product serves

A sales leader needs to answer “What will this rule cost, and who gains or loses?” An employee needs to answer “What do I need to collect, and how much would I earn?” Give each person a separate experience. The leader opens one offline management HTML file. The employee receives a new, self-contained HTML plan for one person, with a calculator and an A4 print layout.

Version 1 is for testing policy and communicating terms. Figures are estimates, with no payroll approval, posting, messaging or automatic distribution. Anyone holding the management file and its data may see private information. Never distribute the management workspace as a plan.

## 2. Success criteria

- Within one screen a first-time manager can see who is being tested, which month and policy apply, total bonus and what changed. Starting with sample people requires no setup.
- Changing a single amount immediately shows the new result and why. The user never has to press Calculate or retype the same figures into a second policy.
- A junior can see the target, required collections from high margin products, first earning threshold and marginal rates without decoding a multiplier matrix. If the result is zero, explain the reason and the smallest useful next action. Distinguish meeting the minimum from exceeding the slab boundary.
- Exported plans open with the network off and match management calculations on identical inputs. No roster, other employee names, policy history, management controls or private notes in source. The recipient can inspect their own rates and the calculation code.
- Every commercial threshold, tier, target, rate, multiplier, budget, eligibility switch and terms text is configurable. Mathematical conventions (percentages, Indian rupees, months) are fixed. No cloud service, dependencies at runtime, account or installer.

## 3. Interaction design

Use a bright, quiet workspace, dark readable type, small line icons and tabular money figures. Build every screen on the design tokens in `src/tokens.css`: four type sizes only (12, 16, 20 and 32), spacing 4/8/12/16/24/32/48 and three corner radii. Give each colour one meaning: teal for personal collections and actions, gold for team collections, indigo for the target, green for met and red for missed. Never rely on colour alone. Use colour plus words or signs to convey movement. Keep the selected page obvious. Put one primary action in each context. Put advanced controls and audit details behind clear disclosures. No onboarding modal, unexplained acronyms, decorative metrics, or empty charts.

On desktop use a compact navigation rail, flexible main column and a single-column simulator with the total kept at the top. On phones keep controls reachable, stack panels and allow only dense tables to scroll inside their own containers. No page-wide sideways scrolling at 375px. Name every control, support keyboard entry, visible focus, touch, escape/cancel and readable contrast. Use plain English, familiar Indian formatting, explicit lakh (L) and rupee units. Show exact inputs beside sliders. Round for display only. Make the most important action possible without a slider.

### Overview
Show draft monthly spend, change from saved policy, collections, payout share and budget position. Expose personal/team split, zero earners, minimum failures, points, MSP deductions, average bonus and spend relative to excess. Explain denominators and avoid double-counting team collections. Surface incomplete scope with manually entered teams. Offer a person-by-person comparison with signed differences and a one-click path into testing. Sample data must be labelled. A new user can start afresh without losing work accidentally.

### People
Create, edit and delete juniors. Store name, city/region, stage, role, joining date, predefined or custom target, manager, personal/team switches and simulation inputs. Protect against circular reporting, self-management, orphaned references and invalid values. Explicitly handle deleting a manager. Role presets guide target selection, never silently retarget existing people. Keep the same assigned targets for policy comparisons. Allow records to be reused for any scenario. Initial examples use selected supplied names and illustrative figures with no claim of real payouts.

Open Add person and Edit person within People, with the form beside an explainer on wide screens and above it on narrow ones. Under each field that affects pay, show its effect in one short line, with rupee amounts where they help. The explainer updates live and shows the steps of the calculation, how designation, city stage and time since joining multiply together, this person’s slab table in rupees, a worked example at 100%, 120% and 150% of target, and a table of which field changes what. All its figures come from the calculation engine. A new person starts with no collections. Their target counts towards a linked team immediately after saving. Cancelling leaves all saved figures unchanged.

### Bonus simulator
The simulator is read by the RM whose bonus it is, so write it to them. Show this month’s bonus first, with its personal and team parts, and no comparison with a saved plan. Place the “Personal collection” card first and the “Team’s collection” card below it, each with its own colour, icon and heading. A card shows its bonus, progress and next step. Amounts, conditions, selling price and working sit in rows that open on demand. A closed row says what is inside, and names any condition that is not achieved. In each show cash collected, the target and percent reached (never rounded up), a track with the slab marks, and the next step with what it pays. Give the target its own colour and label it “Goal to reach”. Label cash collected “Low + high margin”. Group rupees using Indian commas, including editable fields.

Keep the conditions that decide pay visible: cash collected above the first slab, high margin product collections and selling price, each marked achieved or not achieved. At or above the required price say “At MSP or above: no deduction”. Let people expand the personal and team calculations independently, each as one table of slabs with cash in the slab, rate per ₹1 lakh and bonus. A team table shows what the whole team earns, followed by one equation: team earnings × your cut = team bonus. Call the manager’s percentage “your cut”, not a share. When a low selling price reduces the bonus, say from which amount to which and highlight it. Expand a slab to see how each product contributes. Show whole rupees, and say when rounded rows do not add up to the total. Print both calculations and keep the employee calculator on the same engine.

The expandable bonus table shows all collection ranges, highlights the current slab and shows team rates before the manager’s cut, with the cut stated beside them. Default to rupees per ₹1 lakh. A switch shows percentages instead. Show one decimal place for percentages between 0% and 1% and whole percentages otherwise. Keep source precision for calculations, inputs, settings and standalone plans.

Let the manager temporarily include, remove or edit juniors in a list that stays collapsed until opened. Show the result in the total at the top and in the team breakdown, with no separate change or comparison box. Added juniors are named Junior 1, Junior 2 and so on. They start at the first Sales Executive target, with 100% of target in low margin products, 40% in high margin products and prices at MSP. All are editable. Resetting the test returns to the original team. Keep temporary rows out of People, Overview and employee exports.

Choose a person and test a scenario. Comparing saved and draft policies belongs to Overview. Show low margin and high margin product collections, target progress, qualification and a short explanation of the next slab. A quick control sets the price as a % of minimum selling price (MSP). Explain MSP beside it with a rupee example. Detailed mode uses invoice value, applicable MSP total, standard points and additional points. Never treat absent detailed data as perfect compliance. Provide representative presets for the threshold, at target, 150%, 200%, weak pricing, high margin mix, new starter and strong team with weak personal results. Make example edits reversible.

Show personal and team breakdowns including each occupied band, effective rates, blended amount, pricing adjustment and total. Inspect the earnings curve at different collections for a fixed mix. Show the target and actual values. The inverse calculator solves for required personal collections given desired bonus, product mix and MSP. Explain assumptions, impossible goals and any limits. Never silently vary team performance to meet a goal.

Managers choose exactly one mode. Linked mode sums each direct report's own performance once. Manual mode takes combined figures and target. Never add linked results on top of manual totals. A manager’s own collections never enter their team pool. Manual teams describe aggregate performance only. They do not create extra employees or estimate missing juniors’ personal earnings.

### Policy settings
Separate the working draft from a named, saved comparison policy. Switch the reference, save a new version, load a copy to edit or restore defaults with confirmation. Preserve comparison data when editing. Recompute both using the same people. Group settings by task. Mark percentages clearly and explain relative multipliers (100% means unchanged). Expose the effect of edits before saving. Invalid drafts must show the faulty field and cannot replace valid rules.

Allow editable role names, targets, city stages, tenure, factors, linked or independent high margin product rates, bands and team overrides. A band starts at its lower boundary, ends at the next boundary and the last runs indefinitely. Infer ends to prevent gaps. Reject overlaps, disordered bounds, negative/nonfinite figures and impossible inputs. Flag falling rates. Include eligibility basis and independent toggles, team share, team threshold via independent bands, personal-target dependency, MSP settings with a live retention graph, budget, effective date and editable terms. Explain the scope of changes.

### Generate plan
Choose a person, review the draft's effective date and personalised preview, then download the standalone plan or print/save PDF. The plan uses the Simulator's cards, rows and colours. Paper carries the rates, a worked example, the price rules and the terms, not the blank calculator. Start with name, monthly target, first earning point and the amount required from high margin products. Present only the specific rates after all multipliers. Include the exact treatment of sales mix, collections, invoices, contractor points, independent team qualification, MSP adjustment, terms and a worked example. Hide team controls for individual contributors. The calculator is a sandbox. Avoid embedding sensitive actual transactions or employee-level team details. Show an aggregate team target only. Print must remain readable without interaction and include the rates, terms and example.

## 4. Calculation contract

All example values below are starting settings. Use whole rupees for input, percentages as displayed, full precision during calculations and round each final personal/team component to the nearest rupee, then sum. For either component define T as target, C as collections from both product groups and A as collections from high margin products.

1. **Eligibility.** Default minimum is 25% of T. A equal to the minimum passes. Alternate proportional mode requires 25% of min(C,T). If the check is enabled and fails, that component pays zero. Missing the personal target does not block team pay by default.
2. **Progressive Option 1 only.** No retrospective payment. For each band, eligible rupees are max(0, min(C, upper × T) minus lower × T), where bounds are ratios. Apply the collection mix A/C to every band. Zero collections pay zero. At 80% the payout is zero. The first rupee above 80% enters the first paid band.
3. **Starting rate card.** Use three editable slabs. When the browser first loads the previous Standard draft with the original rates, update its schedule once. Preserve saved comparison versions, custom schedules and restored backups.

| Lower bound | Low margin product | High margin product |
| --- | ---: | ---: |
| 80% | 0.50% | 0.75% |
| 100% | 1.00% | 1.50% |
| 140% | 3.50% | 5.25% |

4. **Multipliers.** Multiply each rate by stage (launch 120%, ramp-up 100%, mature 90%), designation (Sales Executive 80%, Junior RM 90%, RM 100%) and tenure (110% during the first three months, then 100%). Use calendar-month tenure at the selected assessment date. Targets in lakh are 3/5, 6/12, 15/25 respectively. By default, high margin products earn 150% of what low margin products earn. Independent mode uses each product column directly.
5. **MSP.** Collections set slab position. Use the month's invoices for pricing. Effective numerator is net invoiced realisation before contractor points less discretionary points cost. Company-funded points are excluded from the deduction by default. Divide by total applicable MSP value across quantities for all products, including Patcorn and CK. Pool surpluses and shortfalls. Detailed teams sum rupee numerators and denominators. Where quick ratios lack invoice weights, flag a collections-weighted estimate. A missing denominator in detailed mode needs correction. Each percentage point below 100% reduces gross incentive by 10%, proportionally, down to zero. Default upside sharing is off. If enabled, use the configured percentage of positive rupee surplus on detailed data, subject to eligibility. Do not invent rupee surpluses in quick mode.
6. **Team.** Apply the manager's factors and 25% of the equivalent pooled payout, including the pricing adjustment. Default team bands mirror personal bands. Allow a separate team schedule. Use the team’s own combined minimum. Do not sum junior bonuses.
7. **Reporting.** Compare final payouts, holding inputs fixed. Cost relative to excess uses the sum of individual positive collections over target. Show an unavailable value for a zero denominator. Keep scenario outputs separate from payroll records.

## 5. Data, trust and failure states

Local autosave is best effort and specific to the browser and file location. Show storage failure and keep export available. JSON backups include policies, people and scenarios, with format validation before replacement. Confirm potentially destructive changes. CSV exports use safe spreadsheet text. Never execute imported strings or user terms. No telemetry or remote resources. Bulk imports, live ERP integration, multi-user permissions, automatic sending and historical payroll processing are outside v1.

The supplied FYTD report covers 31.7% of sales for MSP. It does not separate standard and extra awards consistently or identify every collection by product. Do not infer those values from sales or apply the reported post-points gaps as verified deductions.

## 6. Release checks

- A ramp-up RM after onboarding with a 15L target, 15L from low margin products, 6L from high margin products and 100% MSP earns ₹8,571. At 98% MSP the result is ₹6,857. A 30L team at 42L including 12L from high margin products with 100% MSP adds ₹4,286 independently.
- Test every boundary, one rupee below and at the required amount from high margin products, zero totals, negative inputs, team switch, manager independence, both MSP modes and extreme inverse scenarios. For a 15L target check 3.75L minimum and 12L first boundary.
- Check version isolation, restore, autosave, keyboard entry, mobile layout, chart values, CSV, backup round trip, print, export parity and absence of other people or policy history in the employee file.
- First-pass checks by builders, followed by integrated visual and functional review. Record limitations and assumptions with the release.
