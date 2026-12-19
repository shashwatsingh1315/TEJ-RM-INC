# Incentive Studio · release checks

## Opening the tool

Open **index.html** directly in a browser. No server or installation is required. The management file and its JSON backups are private. Use **Plans → Download plan** to create a separate employee file. Employees can click **Print / save PDF** to get a static rate card.

- To start from scratch, use **Data & backups → Remove sample people**. This preserves any people you created.
- Edit rates in **Settings** and compare saved and draft payouts on **Overview**. Saving a named version copies policy rules only. Both sides always use the same performance figures.
- Open **People → Add person** to set a target. The line under each field and the explainer panel show how each choice affects pay. Cancel or press Escape to discard edits.
- **Simulator** shows personal collections first and team collections below them. It saves personal inputs and manual team totals. Changes to individual junior rows in the team panel are temporary and excluded from exports. Restore the original figures after a preset test. An active preset is flagged.
- Expand **Bonus table** to switch between ₹ per lakh and percentage rates. Team rates are shown before the manager’s cut. Expand **How your personal bonus works** or **How your team bonus works** and select a slab to see the product split.
- Use **Download a backup** before moving the app or clearing browser data. Local autosave depends on browser support for local file storage. The management file itself does not change.

## First pass and final checks

The checks use sample people, illustrative performance and the default policy unless otherwise stated.

| Check | Result |
| --- | --- |
| Engine | 14 tests passed, covering progressive bands, eligibility, tenure, points, MSP, team independence, mixed and detailed pricing, inverse earnings and validation |
| Reference amounts | 15L target and 21L collected including 6L from high margin products earned ₹8,571. At 98% MSP it earned ₹6,857. A qualifying team on 42L against 30L added ₹4,286 at full MSP |
| Integrated workflows | People, switching policies, draft isolation, sliders, manual team totals, invalid file rejection, backup restoration, CSV generation, preset restoration after reload and employee export passed |
| Standalone plans | 60 personal scenarios with a fixed team matched the simulator. Checks also covered a plan with no team, escaped text, absence of other junior names and policy history |
| WebKit | All five workspace sections, Add person, Edit person and the sample employee plan passed at 375, 768, 1024 and 1440 CSS pixels. Width checks included expanded tables and explanations |
| Chromium | Checked the person pages, adding a junior and both team input modes at 375, 768, 1024, 1366 and 1440 CSS pixels, with no sideways scrolling. The three simulator disclosures opened from the keyboard at 375 pixels |
| Print | The sample manager’s simulator summary printed to one A4 page in Chromium with both calculations visible. The disclosures return to their previous state after printing. Longer terms and additional bands can add pages |

The operating system's save and print dialogues were not automated. No real payouts were approved or compared against payroll.

## Three-slab policy

- The default slabs are 80–100%, 100–140% and 140%+. The respective rates are 0.5%, 1% and 3.5% for low margin products and 0.75%, 1.5% and 5.25% for high margin products. At ₹21,00,000 on a ₹15,00,000 target, nothing has entered the third slab. The next ₹1 enters it.
- The browser upgrades a previous Standard draft with unmodified default rates once. The integration checks verify that the five-slab comparison survives and that a customised draft keeps its rates. Restoring a backup keeps its original schedule.

## Person page checks

- A new Sales Executive in a Launch market receives 80% × 120% × 110% = 105.6% of plan rate, until 12 Mar 2027. On a ₹3,00,000 target the first slab pays ₹528 and ₹792 per ₹1 lakh, ₹75,000 must come from high margin products, and collecting 120% of target pays ₹1,093, or ₹874 at 98% of MSP. Changing the city stage to Mature gives 79.2%.
- Changing designation replaces a suggested target and keeps a typed one.
- On the three-month anniversary the joining factor returns to 100%. For a Sales Executive in a Launch market the combined rate is then 96% of standard.
- The default personal bonus starts above 80% of target. Changing the target leaves the percentage unchanged. The manager’s 25% cut applies separately from the rate adjustments.
- Editing Natwar’s stage from Ramp-up to Mature changes the combined rate from 100% to 90% of standard. Saving returns to the simulator with a monthly bonus of ₹9,917. Cancelling leaves the saved record intact.
- Also checked first employee creation, custom target validation, preservation of an existing target on designation change, exclusion of reporting cycles, manual teams, Escape and deletion.

## Simulator checks

- The Launch RM example shows ₹15,95,000 cash collected against ₹15,00,000 and 106% reached. The two slab rows show ₹2,346 and ₹1,486. The final payout is ₹3,831, and the table says its rows are rounded. One added junior gives a team bonus of ₹566 at a 25% cut.

- Two added juniors reporting to Vishal collect ₹8,40,000 against a ₹6,00,000 target. The first ₹4,80,000 earns nothing. The remaining ₹3,60,000 is paid in two slabs, ₹617 and ₹2,469 for the team, then × 25% cut ≈ ₹771.

- The sample manager’s first slab earns ₹1,714. The simulator shows ₹500 and ₹750 per lakh. Switching to percentages shows 0.5% and approximately 0.8%. The underlying rates remain 0.5% and 0.75%. The employee calculator shows those original rates and returns the same amount.
- Changing the team schedule to one slab above 60% with a 30% manager cut updates the team table and keeps all three personal slabs. A manually entered price of 98.25% still produces ₹7,071 in personal pay.
- The first added junior increases team pay from ₹2,448 to ₹2,866. Setting both of that junior’s collections to zero lowers team pay to ₹1,767. Personal pay remains ₹8,571. Removing the test restores the original figures.
- A manual team at ₹42,00,000 collected against ₹30,00,000 earns ₹4,286 for the manager at full MSP with ₹12,00,000 from high margin products. Adding one sample junior brings this to ₹4,714. Linked juniors stay out of this calculation.

## Reproducibility

Run `node tools/build.cjs` after editing source files. The resulting HTML has no external dependencies. Engine tests use `node --test tools/engine.test.cjs`. The integration harness uses jsdom for testing only. Run `node tools/integration.cjs --example` to recreate the illustrative plan. The macOS layout check uses `python3 tools/layout-check.py` and the local WebKit framework.

## Plain-language review

- The simulator says cash collected, low margin and MSP, explains MSP with a rupee example and says “At MSP or above: no deduction”. Every screen renders four text sizes: 12, 16, 20 and 32px.
- The next step’s advice was followed against the engine in 40,000 random cases, including the proportional high margin rule and collections exactly on a slab line. It reached the stated slab or minimum every time. The target has its own colour. Personal and team collections differ by colour, icon and heading. The comparison with the saved plan, the team comparison box and the other notes removed at review are gone.
- Text pairs in the token set measure at least 5.6:1, and control borders and focus rings at least 3.4:1.
- The employee plan opens with the amount that earns a bonus and the amount that must come from high margin products, then the same cards as the Simulator. The price check is optional for an estimate and starts at MSP.
- A manager’s plan and a junior’s plan were checked for other people’s names (none), for sideways scrolling at 390px (none) and in a Chromium printout (one A4 page with rates, example and terms). No amount split over two lines at 320, 360 or 390px.
- A second review of the plan file found its totals matching the engine in 48,000 random cases. Its other findings are covered by the integration checks: printed team conditions, readable rates without scripts, messages for missing bills and mistyped amounts, team-only plans and unusual limits.
- Personal and team slab tables show the bonus per ₹1 lakh and the percentage. Settings accepts example product names. No product names are assigned to either group by default.
- The employee calculator showed a ₹25,000 shortfall on high margin products when the example had ₹3,50,000 against ₹3,75,000 required. Both showed a ₹6,857 bonus after ₹4,10,000 billed less ₹18,000 of extra contractor points was compared with ₹4,00,000 at MSP. Company-funded points were hidden under the default policy.
- Re-export existing standalone plans to include the changes. Previously downloaded files remain unchanged.
