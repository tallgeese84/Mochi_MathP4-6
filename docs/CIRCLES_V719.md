# v7.19 — circle foundations (9 December 2026)

## Why

Circles ("Curved boundaries and area ratios") was the Maths topic Euna found hardest. By 8 December she had answered 11 circle questions. The topic had been sent back for re-teaching and parked, and she wrote "I had not known how to do pi".

Her first answers show a gap in the basics, not just in the harder shapes:

| What she wrote | Wanted | What it shows |
| --- | --- | --- |
| 20, 14, 20, 21 | 20π, 14π, 20π, 21π | π left out of the answer: "in terms of π" was not understood |
| 31.4 | 10 + 5π | a whole circumference worked out with 3.14, for a semicircle's edges |
| 40, 32π | 20π, 16π | arcs of semicircles not halved |
| 18*9pi | 18 + 9π | the straight part and the curved part multiplied instead of added |

The circles topic starts with semicircle perimeters and sums of arcs. Its questions had only two templates and none on a whole circle's circumference or area, quarter circles, π = 3.14 or 22/7, or working backwards. The P6 foundation lesson on circles had never been opened.

## What was added

Three short foundation topics that come before Circles on the skill map:

| Topic | Lesson ideas | Question types |
| --- | --- | ---: |
| Radius, diameter and circumference | π as "just over three diameters"; answers in terms of π; 3.14 and 22/7 only when told; diameter = 2 × radius | 9 |
| Area of a circle | slices rearranged into a near-rectangle; r² means r × r, not 2r; halve a diameter first; square units | 8 |
| Semicircles and quarter circles | half and quarter of the area; perimeter includes the straight edges; join the parts with a plus sign | 12 |

Question types include from-radius and from-diameter, π = 3.14 and π = 22/7, finding the radius from the circumference or area, a wheel's distance and turns, a string bent into a circle, a ring path, semicircles on a rectangle, a quarter circle cut from a square, and a running track. All are original; answers are recomputed independently in the tests.

Each topic has a lesson, practice at three levels, challenge questions, Quick checks and a figure for every question.

### Circle explorer

An interactive picture on the circle lessons and practice screens:

- **Round the edge** — the circumference unrolled next to the diameter, just over three diameters long. Radius slider 1–5 cm.
- **Slices into area** — the circle cut into 4 to 32 slices and rearranged into a near-rectangle of height r and length half the circumference.
- **Parts of a circle** — a semicircle or quarter circle with the curved edge and the straight edges in different colours and their lengths.

It is open in lessons. In practice it is closed, and opening it counts as help, as the geometry explorer already does.

### Answer-format notes

After a wrong answer to a circle question, a short note about the form of the answer is shown above the usual feedback when one applies:

- a decimal close to the exact value when the question asks for an answer in terms of π;
- a number without π when the question asks for an answer in terms of π;
- an answer with π when the question says take π = 3.14 or 22/7;
- "18*9π" for 18 + 9π: the two parts are added, not multiplied.

These are rules about the answer's form, not guesses about her thinking. A wrong exact answer gets no note. The v7.16 AI guess still covers other numeric mistakes.

## When she sees it

- When circles is going wrong — two of her last four first answers there (in 30 days) were wrong or revealed, or the topic needs re-teaching — the first unfinished foundation is offered on the days' repair turns. It does not take the week's new-topic turn (v7.17).
- Opening Circles, or the circles challenge topic, while circles is weak opens the next unfinished foundation instead.
- A foundation counts as done after its lesson, two practice questions and one challenge question solved alone. Evidence she already has is kept.
- A learner who is managing circles is never sent back.

On her records she is routed now: after her saved Area question and her mixed set, the next suggestion is the lesson "Radius, diameter and circumference".

## What did not change

- The new topics go at the end of the unit list, so every earlier topic keeps its position. All 21 papers (mocks and practice papers) and every existing question regenerate exactly as before (checked against v7.18.1).
- The foundations are left out of mock papers, like the other small bridges.
- Marks, mastery rules and rewards are unchanged. The nightly reviewer's catalog lists the three new topics; their problem types are named `pb3:circ-…`.

## Files

- `circle-bridge.js` — the three topics, question generator, figures, routing, answer-format notes and the explorer.
- `entrance-data.js`, `entrance-bank.js`, `entrance-figures.js`, `entrance-core.js`, `entrance-ui.js`, `ux-kit.js` — wiring.
- `quick-checks.js` — four Quick checks per topic. `geometry.css` — explorer styles.
- `tools/nightly-catalog.json`, `tools/euna-problem-types.json` — catalog for the nightly reviewer.
- `tests/circle-bridge-v719.test.cjs` and the full-page check `tests/fixtures/circle-page.cjs`; independent solvers in `tests/entrance-bank.test.cjs`.
