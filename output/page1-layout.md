# Page 1 — layout and design tokens (draft)

The wording comes from `page1-copy.md`, which is locked.

## Format

- A4 portrait, printed or shared as a PDF. Each sheet is designed to hold up on a phone screen when zoomed in.
- Page 1 is a **front and back**:
  - **1A How it is calculated** (sections 1–7)
  - **1B What changes it** (sections 8–13)
  
  Fitting 13 sections on one side is what made the old page unreadable.
- Personal numbers start on page 2. Page 2 uses the same components with ₹ values filled in.

## Tokens

### Colour — used only by meaning

| Token | Hex | Used for |
|---|---|---|
| ink | #1C2833 | Body text, headings |
| paper | #FFFFFF | Background |
| variable | #1F5FBF | Variable chips (Cost, Break-even, Target, Sales) |
| adds | #1E7A4C | Anything that adds pay (extra, 1.5×, NPA extra) |
| cuts | #B23A2E | Anything that cuts pay (Cat 2, shortfall, NPA cut) |
| gate | #A8680F, fill #FFF3D6 | Gates and warnings (high-margin target, 80% gate, team unlock) |
| quiet | #66727F, rules #D8DDE2, example fill #F2F4F6 | Labels, dividers, example boxes |

No colour is used for decoration. A block that is neither adding, cutting nor gating stays ink or quiet.

### Type

- **Headings:** Anek Latin, semi-condensed and bold. Anek is an Indian type family with a matching Devanagari, which keeps a Hindi version possible.
- **Body and all numbers:** IBM Plex Sans with tabular figures, so ₹ amounts line up in columns.

| Role | Size / line height | Weight |
|---|---|---|
| Title | 30 / 34 | Anek 700 |
| Section heading | 17 / 22 | Anek 650 |
| Body | 11.5 / 16 | Plex 400 |
| Formula | 12.5 / 18 | Plex 500, chips 600 |
| Small / example | 10.5 / 14 | Plex 400 |

- Sentence case everywhere. No all-caps labels.

### Spacing and grid

- 4 px base. The scale is 4 / 8 / 12 / 16 / 24 / 32.
- Page margins are 14 mm.
- 12-column grid with a 6 mm gutter.
- **Section numbers hang in the left margin.** It's a policy, so clauses need numbers that people can refer to ("see clause 9"). Numbering is information here, not decoration.
- Everything is left-aligned. Nothing is centred except numbers in the chart axes.

### Components (built once, reused on page 2)

1. **Variable chip:** a rounded pill in the variable colour, for example `[ Target ]`. Each variable looks the same every time it appears.
2. **Formula row:** chip = chip ÷ value. Operators are in quiet grey, and the row sits on one line.
3. **Example box:** example fill, small type, a plain "Example" lead word, ₹ amounts right-aligned.
4. **Gate banner:** a gate-fill strip with a gate-colour left border, one sentence long. It's used for the high-margin rule only. The 80% gate and the team gate are shown inside their own charts.
5. **Condition → effect row:** the condition sits on the left and the effect on the right. The effect is coloured adds, cuts or quiet.
6. **Step chart:** the slab staircase.
7. **Band scale:** the NPA 0–5%+ bar with three zones.

The signature element is the **variable chips**. A reader learns Cost → Break-even → Target → Sales on 1A, sees the same chips on 1B, and then sees them again with their own numbers on page 2. Everything else stays quiet.

## Wireframe — sheet 1A: How it is calculated

```
┌────────────────────────────────────────────────────────────────┐
│     RM Incentive Policy                         Discussion draft │
│     How your incentive is calculated                            │
│                                                                │
│ 1   The 8% rule                                                │
│     The company spends at most 8% of sales on its sales team.  │
│     ┌──────────────────────────────────────────────────────┐   │
│     │ Salary ████████ Statutory ████ Allowances ███ Inc ███ │ = 8% of sales
│     └──────────────────────────────────────────────────────┘   │
│                                                                │
│ 2   How the quarter works          3   When incentive starts   │
│     Jan  Feb  Mar │ Apr │                M1 … M6  │ M7 →        │
│     ▓▓▓▓▓▓▓▓▓▓▓▓▓ │ ░░░ │ ₹ paid          ░░░░░░░  │ ▓▓▓▓        │
│     performance   collect                salary    salary +    │
│     + 1 line on late payments            only      incentive   │
│                                          + 3 short lines       │
│                                                                │
│ 4   Your cost                5   Your target                   │
│     Salary                                                     │
│   + Statutory     =  [ Cost ] ─÷ 8%→ [ Break-even ] ─÷ 80%→ [ Target ]
│   + Allowances                                                 │
│   + KAM (if any)     ┌ Example ─────────────────────────────┐  │
│                      │ ₹2,40,000 → ₹30,00,000 → ₹37,50,000  │  │
│                      └──────────────────────────────────────┘  │
│                                                                │
│ 6   What counts as sales                                       │
│     Invoice − GST − Discounts − Schemes − Credit notes − Returns = [ Sales ]
│     Counts only after the customer pays.                       │
│                                                                │
│ 7   Incentive slabs                                            │
│     ┌──── step chart ─────────────┐  ┌ table ──────────────┐   │
│     │                  ┌── 8%     │  │ Up to 80%   0%      │   │
│     │            ┌─7.5%┘          │  │ 80–100%     4%      │   │
│     │      ┌─ 6%┘                 │  │ 100–120%    6%      │   │
│     │  ┌4%┘                       │  │ 120–140%    7.5%    │   │
│     │──┘ ▲ 80% gate               │  │ Above 140%  8%      │   │
│     └─────────────────────────────┘  └─────────────────────┘   │
│     Each rate applies only to sales inside that slab.          │
│     ┌ Example ──────────────────────────────────────────────┐  │
│     │ Target ₹37,50,000 · Sales ₹45,00,000 (120%)           │  │
│     │ ₹7,50,000 × 4% = ₹30,000   ₹7,50,000 × 6% = ₹45,000   │  │
│     │ Slab incentive = ₹75,000                              │  │
│     └───────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
```

## Wireframe — sheet 1B: What changes it

```
┌────────────────────────────────────────────────────────────────┐
│     What changes your incentive                                │
│                                                                │
│ 8   Product mix                                                │
│     ┌ Low margin ─────┐  ┌ High margin ────┐   Example         │
│     │ slab rate × 1   │  │ slab rate × 1.5 │   half high margin │
│     └─────────────────┘  └─────────────────┘   ₹75,000 × 1.25   │
│     ┃ Miss your high-margin target → no slab incentive.  (gate)│
│                                                                │
│ 9   On-time payment (PDCR)    10  Realisation price            │
│     Delay = Payment date          Realisation price =          │
│           − Promised date         Invoice − Freight − Discount │
│     Early = 0 days                − Contractor points          │
│                                                                │
│     Under 15 days  → Full (Cat 1) Expected ████████████        │
│     15+ days → × 80%    (Cat 2)   Received ██████████░░ ← shortfall cut
│                                   Above target → no extra      │
│                                   Example: cut ₹30,000         │
│                                                                │
│ 11  Bad debt (NPA)                                             │
│     NPA = unpaid 6 months after promised date                  │
│     0%        1%                            5%                 │
│     ├─ adds ──┼──────── no change ──────────┼─── cuts ───→     │
│     20% of unused   ₹0                   10% of NPA above 5%   │
│     ┌ Example ────────────────┐  ┌ Example ────────────────┐   │
│     │ NPA ₹15,000 → +₹6,000   │  │ NPA ₹3,00,000 → −₹7,500 │   │
│     └─────────────────────────┘  └─────────────────────────┘   │
│                                                                │
│ 12  Team incentive            13  Your quarterly incentive     │
│     (only if SEs report       1  Slab incentive (× mix)        │
│      to you)                  2  × 80% if PDCR Cat 2           │
│          [ You ]              3  − Realisation shortfall       │
│       ↑20%  ↑20%  ↑20%        4  + NPA extra / − NPA cut       │
│      [SE]  [SE]  [SE]         5  Not below ₹0                  │
│     Unlocks only when you     6  + Team incentive              │
│     reach your own target     ──────────────────────────       │
│                               Total pay = Salary + Incentive   │
│                                                                │
│     Page 2 shows your own numbers.                             │
└────────────────────────────────────────────────────────────────┘
```

## Screen (narrow)

Everything stacks into one column in clause order. The step chart and band scale keep their full width. The variable chips wrap.

## Checked against generic defaults

- The old page's **all-caps blue section labels** have been removed, and headings are sized correctly in their place.
- There are **no decorative icons**. Every visual is a chart or diagram that carries information.
- **No identical card grid.** Sections are separated by space and hanging clause numbers, not boxes. Boxes are used only for examples and the two product-mix columns.
- **One gate banner.** The old page had nine blue boxes; now the only coloured block is the one rule that can zero the incentive.
- The **type** was chosen for this brief: an Indian type family with Devanagari, and tabular figures for ₹. It isn't a default sans.
