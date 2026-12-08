# v7.17 — one new topic a week (9 December 2026)

## Why

Euna's records from 11 September to 8 December showed Maths accuracy rising (38% of fresh questions solved alone at the first try in September, 72% in early December) while breadth stopped. Sixteen of the 42 core topics were mastered, but no topic had passed a new challenge question since October. Number topics stood at 0 of 13 and logic at 1 of 5; six topics had never been tried.

The cause was the order of the app's own recommendation. It offered the first half-finished topic in the list until that topic was done or set aside, and reached a new topic only when no started topic had questions left. Most of her Maths (about nine questions in ten) comes from this recommendation, not from the nightly plan.

## The rule

Each week, from Monday in the tablet's local time, one topic is **this week's new topic**.

- **Which topics qualify.** A topic that does not yet have two independent solutions, is not set aside, does not need its lesson repeated, and either has its lesson still to do or has fresh practice questions. Contest units (AMC) and units for another school's preparation are left out.
- **Which one is chosen.**
  1. A qualifying topic she has already begun this week.
  2. Otherwise a topic whose prerequisites she has met, in this order: one left unfinished in the last ten days; then number topics, logic, geometry, algebra; then the least practised; then lesson order.
- **How long it lasts.** Until it has two independent solutions. Then the next topic takes over, so a quick week can cover more than one. An unfinished topic carries into the next week.
- **Its share of the day.** The new topic is offered first each day and then takes turns with other practice: it is recommended whenever today's questions on it do not outnumber today's other practice questions. About half of each day's new work is the new topic and half is gap repair on older topics.

Everything that already came first still does: an unfinished paper or saved question, a lesson that needs repeating, due revision, the mixed warm-up and the second try at an earlier mistake. A nightly plan, when one is published, still takes priority for that day.

## What Euna sees

Today and the Maths pathway say "This week's new topic" above the lesson or question. Nothing else changes: the lesson, the two practice questions and the challenge question follow the usual path.

## For grown-ups

The pathway report and export include `weeklyTopic` (unit, title, strand, whether it has been begun this week, and the Monday the week starts).

On her records the rule first picks "Group terms before calculating" (a number topic never tried). A three-week simulation from her current records, at a 60% success rate, raised topics with two independent solutions from 21 to 34. A simulation is not a forecast.

## Science

The rule is in the shared engine, but every Science topic already has two independent solutions, so nothing changes there.

A separate finding: five of the seven unfinished Science topics (Circuits, Water, and the Cells, Waves and Chemistry extensions) and one Maths topic (Decomposition) have no unseen challenge questions left, so they cannot reach mastery under the current rule until new challenge questions are written or the rule changes. That is not addressed in this release.

## The repeated question

In October one Science question was answered 619 times. The engine has not served a used practice or challenge question again since late October (v7.9): since 1 November no practice or challenge question has been answered twice in either subject. No further change was needed.

## Files

`path-core.js` (`weeklyTopic`, `weeklyTurn`, one branch in `recommend`, one field in `report`). Tests: `tests/weekly-topic-v717.test.cjs`.
