# Incentive Studio · UI/UX audit

**13 December 2026 · Bonus simulator and Add/Edit person**

Three agents audited the screens separately: one read the simulator as an RM, one checked visual design and accessibility, one checked the Add person screen. They worked from the code and from screenshots at laptop and phone width. No real RM has tried the screens. A fourth agent then reviewed the redesign and checked its figures against the calculation engine.

## Simulator

| Problem found | Rule behind it | What changed |
| --- | --- | --- |
| No answer to “how much more do I need, and what will it pay?” | Goal gradient: a visible next reward motivates | A slab track and one “next step” line in rupees for each section |
| The reason for a ₹0 or cut bonus was hidden | Visibility of system status | Three conditions always shown, each marked achieved or not achieved. A price loss reads “from ₹8,571 to ₹4,286” in red |
| Personal and team looked the same | Gestalt similarity and common region | Own colour, icon, heading and side bar each, with more space between |
| “Target reached” showed 80% at 79.6%, while the bonus was ₹0 | Feedback must be accurate | Progress rounds down |
| One team slab showed ₹500 per lakh in one place and ₹125 in another | Consistency | Team tables show the whole team’s figures, then one equation: team earns × your cut = team bonus |
| “Manager’s share 25%” read like the boss taking a cut | Match the reader’s point of view | “Your cut 25%” |
| Paise and amounts such as ₹2,14,285.71 | Cognitive load | Whole rupees, one table of slabs; a bonus table with three columns and more room |
| Comparison with the saved plan | Signal to noise | Removed, including the line on the bonus curve |
| Twelve junior fields came before any explanation | Progressive disclosure | Junior list opens on request |
| Each card showed everything at once | Progressive disclosure, limited working memory | A card shows bonus, progress and next step. The rest opens row by row, and a closed row still names a missed condition |
| “No deduction for selling below MSP” | Plain language, no double negative | “At MSP or above: no deduction” |

## Add and Edit person

| Problem found | Rule behind it | What changed |
| --- | --- | --- |
| Nobody could predict what a field did to pay | Recognition over recall | Live panel: steps, this person’s rupee slab table, an example, and what changes what |
| “20% below”, “20% above”, “10% above” suggested +10%; the true rate is 105.6% | Do not show multiplied factors as additions | “Rate × 80%” and the full multiplication |
| Ten identical expand links | Too many accents cancel each other | One quiet line under each field that affects pay |
| A new designation overwrote a typed target | Never discard input | A typed target is kept |
| The new joiner boost applied without saying so | Visibility | Shown with its last date |

## Both screens

| Problem found | What changed |
| --- | --- |
| About 100 hard-coded colours and over 20 font sizes | Design tokens in `src/tokens.css`; other stylesheets hold no raw colours |
| Focus ring and input borders barely visible (about 1.4:1) | Now at least 3.4:1; text at least 5.6:1 |
| Ten text sizes, from 10px to 38px | Four: 12 caption, 16 body, 20 title, 32 headline. Each is at least 25% above the one before, so levels read at a glance, and only each screen’s headline number uses 32 |

## What the fourth review caught in the redesign (all fixed)

1. At exactly 140% of target, the next step and the slab table disagreed.
2. The team’s rates could be mistaken for your cut. The caption now says which is which.
3. With the lowered high margin requirement on, following the advice could drop the bonus to ₹0. The advice now says how much must be high margin.
4. When a plan pays at most part of the bonus, the screen blamed the selling price.
5. Rates in the advice did not say they assume today’s product mix and price.
6. The Add person panel left out two optional rules.
7. Typed team totals were hidden inside a closed section.
8. Some sentences were wrong under unusual settings.
9. Two spacing faults on phones.
10. Some rows were ₹1 off the total without saying why.

## The plan file, checked separately

The review found the pay figures right in 48,000 cases and nothing about other people in the file. It also found that the printout left out the team’s minimum, amounts split in two on narrow phones, choosing “bills” blanked the total without saying why, and a team-only plan showed no input boxes. All are fixed. Hindi is the one point left.

## Colour has one meaning each

| Colour | Means |
| --- | --- |
| Teal | Your own collections, and actions |
| Gold | Team collections |
| Indigo | The target and what to aim for |
| Green | Achieved |
| Red | Not achieved, or money lost |

Low margin is the lighter shade and high margin the darker shade of the section’s colour. Every colour is paired with words or an icon.

## Not done: your decision

1. **Give an RM the plan file, never `index.html`.** `index.html` holds everyone’s pay. **Plans → Download plan** makes a private file for one person, with the same cards as the Simulator.
2. Editing your own collections in the simulator saves them to the person’s record. Junior changes are not saved.
3. The bonus curve and “Try an example” are still there. The RM audit suggests removing them from an RM’s view.
4. Joining date still starts as today, which gives the new joiner boost until corrected.
5. Escape or a menu click leaves Add person without asking.
6. There is no Hindi text.
