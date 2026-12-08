# v7.16 — how she is thinking (9 December 2026)

Until now the app knew whether an answer was right, whether help was used and whether she ticked "I guessed". It did not know why an answer was wrong. This release adds three signals to each first answer in ordinary practice, and uses them in the tutoring. None of them changes a mark, mastery, a help flag or a reward.

## 1. Pace

The app times how long the question is on screen before her first check. Time with the app in the background is not counted. The time is compared with her own usual pace: the median time of her right first answers at that question level over the last 60 days (at least five are needed; before that, fixed limits of 12 seconds and 5 minutes apply).

- **Quick and wrong** (under 40% of her usual time, and under 45 seconds): Mochi asks her to read the question once more.
- **Long and wrong** (over 2.5 times her usual time, and over 2 minutes): Mochi asks her to check only the first step she wrote.

These lines contain no hint about the question.

## 2. Sure / Not sure

Before the first check there is an optional tap under the answer box: **Sure** or **Not sure**. Leaving it blank is fine. A wrong answer she felt sure about gets a line saying it is a good one to learn from. Feeling sure but wrong is the clearest sign of a real misunderstanding, so the grown-up summary counts it.

## 3. Mochi's guess, checked by arithmetic

After a first wrong answer to a numeric Maths question in guided practice, practice or a challenge question, the app makes one short AI call. The AI sees the question, her answer, her typed working, the opening steps of the checked solution and a few notes about her earlier answers in that topic. It does not see the final answer. It must return:

- what she probably did, in a few plain words;
- **the sum that method implies**;
- one next step for that case.

The app then works the sum out itself. The guess is kept only if:

- the sum uses only numbers that appear in the question (plus 1, 2, 3, 4, 10, 60, 100, 1000 or π);
- it gives exactly the answer she entered;
- it is not the correct method;
- neither the description nor the next step states the answer.

If any check fails, nothing is shown. If all pass, Mochi says "you … Is that what you did?" and shows the sum, with **Yes, I did that** and **No, something else**. Her answer is saved. After Yes she sees the next step, and the attempt is recorded as helped. After No she is pointed to her own first step or to Ask Mochi.

Limits: once per question, at most 20 a day, Maths only. It needs the tablet online with the AI provider already set up in Parent settings, and it stops when the grown-up switch for automatic AI teaching is off. It cannot read handwriting. Science answers are choices or written explanations, which cannot be checked by arithmetic, so Science gets pace and sureness only.

## 4. What the tutor now knows

The automatic hint, the pilot's automatic coaching turn and Ask Mochi all receive a short `learnerNotes` object for the current topic when there is something to say: mistakes she has confirmed herself (with a count and her own case), whether her wrong answers there are usually quick or long, and how often she felt sure but was wrong. The tutor is told these are observations, to ask before assuming, and never to say she "always" does something.

## 5. Automatic hints: ten a day

The automatic hint after a first wrong answer was limited to three a day per subject. It is now ten, in every topic. It is still one per question, and the grown-up switch still turns it off.

## 6. For grown-ups

**Grown-ups → Maths or Science pathway → evidence** has a new table, *How she is thinking · last 60 days*. For each topic it shows first answers wrong, how many were quick, long, or felt sure, and for Maths the checked guesses with how often she said yes or no. Bold marks a mistake she has confirmed more than once. The same data is in the pathway report and private export as `thinking`, so the nightly review can target a confirmed mistake.

## Privacy and records

The notes are stored with her other learning records as `thinking`, keyed by question attempt, and merge between tablets (a recorded Yes or No is never overwritten). Records made before this release are unchanged. The AI call sends the same kind of content the existing tutor already sends (question, answer, typed working), plus the topic notes above. No name or other personal detail is added.

## Files

`thinking-core.js` (rules, checks, summary), `thinking-ui.js` (clock, tap, guess card, grown-up table), three hooks in `path-core.js`, and small additions in `entrance-ui.js`, `science-path-ui.js`, `tutor-nudge.js` and `tutor-pilot-core.js`. Tests: `tests/thinking-v716.test.cjs`.
