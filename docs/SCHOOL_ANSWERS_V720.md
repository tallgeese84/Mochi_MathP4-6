# v7.20 — answers the way school marks them (11 December 2026)

## Why

An audit of Mochi against how Singapore primary schools mark Maths and Science found one serious problem and four smaller gaps.

**Working had stopped.** On challenge, mixed and nightly questions Mochi asked for "your plan in one sentence" and accepted any six characters. From 1 November Euna met that with "Use what I know".

| Month | Maths questions answered | Typed a calculation | Typed the stock phrase |
| --- | ---: | ---: | ---: |
| September | 87 | 26 | 0 |
| October | 317 | 58 | 6 |
| November | 202 | 2 | 73 |
| December (to the 10th) | 76 | 0 | 43 |

School papers give method marks for steps that can be seen. She may also work on paper; the app cannot see that.

**The other gaps**

- Written Science answers were one box, checked by a rigid keyword match. One answer that correctly said the sugar is still present and can be recovered by evaporating scored 0 of 4 key ideas. All 26 written answers were still waiting for a grown-up's review.
- The two tutors she uses most were not given the school wording rules that the older screens have.
- Four everyday word-problem kinds showed only an algebra solution.
- A few words differed from school use: "setup", "thermal energy", "complete path" alone, and a "Math Check" label.

## What changed

### 1. First line of working

- The prompt is now "Write the first line of your working for this question", with examples such as "3 units = 48".
- A stock phrase ("Use what I know", "I just know", "calculate", the old example sentence) does not pass. Nor does a worded line she has typed on two earlier questions. A number sentence always passes, and so does handwriting or a drawn model.
- As before, this is never counted as a mistake and nothing is recorded until she checks with working.
- Under the working box, "How to set out working" shows one step per line, units kept, and a final sentence.
- The same rule applies to Science nightly questions, worded as "one line of your thinking for this question".

It applies where working was already required: challenge and mixed Maths questions, and the changed-application and challenge steps of a nightly plan.

### 2. Written Science answers in three parts

- Three labelled boxes: **My answer**, **The evidence**, **The science reason**. This is the claim–evidence–reasoning structure schools teach.
- After checking, Mochi says which part is still to write.
- The key-idea check (version 3, new answers only) finds an idea spread over two neighbouring sentences and inside run-together words such as "arestill". Misconceptions are still read one sentence at a time. Older answers keep the mark they were given.
- Written answers still need a grown-up's review before they count as independent.

On Euna's 26 written answers the new check finds 47 of 82 key ideas (45 before). The rest are real gaps: most often a part of the question left unanswered, such as the total mass.

### 3. Tutors

Both pathway tutors now receive the syllabus wording rules, and:

- Maths: prefer a bar model, units and parts, before-and-after comparison, working backwards, a table or a list; an equation with a letter is welcome but never required; one step per line, units, a final sentence.
- Science: guide her to answer, evidence, then science reason, in full sentences with school terms.

They still never give the final answer.

### 4. A school method beside algebra

`school-methods.js` adds "Another way" under the worked solution for:

| Topic | Kind | School method |
| --- | --- | --- |
| Unknowns and relationships | number puzzle | work backwards |
| Unknowns and relationships | swapped heights (two kinds) | compare the two pictures |
| Percentages | two groups changing by different percentages (two kinds) | take away the extra group |
| Paired conditions | two purchases (two kinds) | make one item the same, then compare |
| Paired conditions | ages (earlier revisions) | units: the difference never changes |

Each method is rebuilt from the question's own numbers and is shown only if it reaches the same answer. Questions themselves are unchanged. Entrance-level kinds where algebra is the natural method (motion, digits, harder geometry and the extension topics) keep one solution.

### 5. Wording

Lessons now say "set-up", "heat" and "closed circuit", and the label reads "Maths Check". Question wording was not changed, so past attempts regenerate exactly.

## Still for a grown-up

The 26 written Science answers are waiting in the grown-ups' area. The three-box layout and the fairer check help, but only a person can confirm an explanation.

## Files

`path-core.js`, `entrance-ui.js`, `science-path-ui.js`, `science-path-bank.js`, `science-writing.js`, `science-path-data.js`, `school-methods.js`, `ux.css`, lessons under `course/`, `quest-visuals.js`. Tests: `tests/school-answers-v720.test.cjs`, `tests/fixtures/school-page.cjs`.
