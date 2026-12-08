# v7.18 — reserve challenge questions (9 December 2026)

## Why

A topic is mastered only after a challenge question is solved alone at the first try, and a question she has already met never counts as fresh evidence. By December, six unfinished topics had no unseen challenge questions left, so they could not be mastered however well she did:

| Subject | Topic | Distinct challenge questions before |
| --- | --- | ---: |
| Science | Trace complete electrical paths (Circuits) | 6 |
| Science | Water cycle and environmental evidence | 3 |
| Science | Cells | 4 |
| Science | Sound, vibrations and pendulums | 4 |
| Science | Chemical changes, acids and alkalis | 3 |
| Maths | Decomposition (areas by splitting and subtracting) | all used |

## What was added

New challenge questions for those six topics, kept as a **reserve**:

- The ordinary questions are unchanged. Every past answer regenerates exactly as before.
- When a topic's ordinary practice or challenge questions of the needed kind are all used, the engine draws on the reserve for that topic. A reserve question is new to her, so solving it alone counts as fresh evidence.
- Reserve questions are never used for a nightly-plan step that names a specific problem type; that step still reports that no fresh question of that type is left.

| Topic | Distinct reserve challenge questions | Kinds |
| --- | ---: | --- |
| Circuits | 21 | unfamiliar three-bulb layouts, fault finding, a connection list, three-branch switch tables |
| Water | about 150 | distillation, sealed-bag mass, fair sampling, filtering, humidity, cloud formation, evaporation-rate sums |
| Cells | about 40 | identifying a cell from its features, comparing cells, actual size and objective-lens sums |
| Sound and pendulums | about 50 | sound needs a medium, pitch and loudness, echo, thunder, period and frequency sums |
| Chemical changes | 18 | physical or chemical, litmus and red-cabbage evidence, neutralising soil, rusting, the carbon dioxide test |
| Decomposition | over 300 | crossing paths, corners cut from a square, a path round a lawn (working backwards), a plus sign, a slanted strip |

All reserve Science questions are marked automatically (choice with a reason, three true/false statements with a reason, or a number). None is a written answer waiting for a grown-up. Each stays inside the ideas taught in its unit's lesson. They are original questions, not copied from any paper.

## How it works

- `science-path-rev4.js` holds the Science reserve; `science-path-bank.js` exposes `RESERVE = 4` and `hasReserve(unit, form)`. Its default `REV` stays 3.
- `entrance-bank.js` holds the Decomposition reserve at `RESERVE = 5`; its default `REV` stays 4.
- `path-core.js`: when no fresh question is found for practice or a challenge and the bank has a reserve for that unit and form, the search is repeated at the reserve revision. Saved drafts and answers keep that revision, so they regenerate correctly after sync or reload.

## Checks

`tests/reserve-bank-v718.test.cjs` checks that default revisions and past questions are unchanged; that every reserve question is well formed and its reference answer is accepted; that the right option is not conspicuously the longest; that Science numbers and Decomposition answers are recalculated from the question text; and that a used-up topic draws on the reserve, counts the answer as independent, and survives save and load.

On a copy of Euna's records (8 December), all six topics now have a challenge question available.

## Limits

The questions were written and checked by the assistant, and the checks above are automatic. A grown-up reading a sample before relying on them is still worthwhile, as with any new teaching material.
