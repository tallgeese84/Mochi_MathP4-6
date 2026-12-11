# v7.7.2 — 2026-10-11

## 7.20.0 — answers the way school marks them (2026-12-11)

- **Working:** challenge, mixed and nightly questions now ask for the first line of working for that question. A stock phrase such as "Use what I know", or a worded line reused from earlier questions, does not pass; a number sentence or handwriting always does. A short "How to set out working" example sits under the working box.
- **Written Science answers** are entered in three parts: my answer, the evidence, the science reason. The key-idea check is fairer for new answers, and says which part is still to write.
- **Tutors** on both pathways follow the school wording and suggest school methods (bar model, units and parts, working backwards).
- **A school method beside algebra** for number puzzles, swapped heights, two changing groups and two-purchase problems.
- **Wording:** set-up, heat, closed circuit, Maths Check.
- Questions are unchanged. See `docs/SCHOOL_ANSWERS_V720.md`.

## 7.19.0 — circle foundations (2026-12-09)

- Three short topics now come before Circles: **Radius, diameter and circumference**, **Area of a circle**, and **Semicircles and quarter circles**. Each has a lesson built from the ground up, 8–12 kinds of question (whole circles, π = 3.14 and 22/7, working backwards, wheels, rings, quarter circles, tracks), challenge questions and Quick checks.
- A **circle explorer** on the circle screens: the circumference unrolled beside the diameter, slices rearranged into a near-rectangle, and the curved and straight edges of semicircles and quarter circles.
- After a wrong circle answer, a short note explains the form the answer needs: keep π in an answer "in terms of π", use 3.14 or 22/7 only when told, and join the parts with a plus sign.
- When circles goes wrong, the next unfinished foundation is offered on the day's repair turns (not the week's new-topic turn), and opening Circles leads there first. Learners managing circles are not sent back.
- Mock papers and every existing question are unchanged. See `docs/CIRCLES_V719.md`.

## 7.18.1 — no more “lipstick” (2026-12-09)

- The cats’ pink nose colour was applied to whole triangles of the low-polygon face, so it spread down over the lips and looked like lipstick. The nose is now painted by position as a small spot on the nose tip.
- The line of a shut mouth is a soft dark colour; the inside of the mouth shows pink only when it opens.

## 7.18.0 — reserve challenge questions (2026-12-09)

- Six unfinished topics had no unseen challenge questions left and so could not be mastered: Circuits, Water, Cells, Sound and pendulums, Chemical changes (Science) and Decomposition (Maths).
- Each now has a reserve of new challenge questions, used only when the ordinary ones are all used. Ordinary questions and all past answers are unchanged.
- Reserve Science questions are all marked automatically. See `docs/RESERVE_BANK_V718.md`.

## 7.17.0 — one new topic a week (2026-12-09)

- Maths introduces one new topic a week: a topic without two independent solutions, number topics first, then logic, geometry and algebra. It is offered first each day and then takes turns with older gaps, so about half of the day's new work is the new topic. When it has two independent solutions the next one starts.
- Before this, the app kept offering the first half-finished topic, and no topic had passed a new challenge question since October.
- The pathway report and export include `weeklyTopic`. See `docs/WEEKLY_TOPIC_V717.md`.

## 7.16.0 — how she is thinking (2026-12-09)

- **Pace.** The app times each first answer against her own usual pace. A very quick wrong answer gets "read it once more"; a long one gets "check your first step".
- **Sure / Not sure.** An optional tap before checking. Feeling sure but wrong is counted for grown-ups.
- **Mochi's guess, checked by arithmetic.** After a first wrong numeric Maths answer, the AI says what she probably did and gives the sum that implies. The app works the sum out and shows the guess only if it gives exactly her answer from the question's own numbers. Mochi asks "Did you do this?" and saves her Yes or No. Once per question, up to 20 a day.
- **The tutor remembers.** Hints and Ask Mochi now receive short notes about the topic: mistakes she confirmed, her pace, and sure-but-wrong counts.
- **Automatic hints rise from three to ten a day** per subject.
- **Grown-ups** get a "How she is thinking" table in each pathway's evidence panel; the same data is in the export as `thinking`.
- Marks, mastery, help flags and rewards are unchanged. See `docs/THINKING_V716.md`.

## 7.15.2 — cats rest on the floor, not in it (2026-12-08)

- Parts of the toon cats sank into the floor: lying chests and forelegs (by up to 13% of the cat’s height), drooping tails while sitting or sunbathing (up to a third of the height), and the toes of sitting hind paws. The pose rig moved bones without checking where the fur ended up.
- Each bone now carries a few outermost points of its own fur. After posing, a lying or sitting body is raised until it rests on the floor. Tail joints stay a tail’s thickness above the floor, so the tail lies along it. Lying cats tuck their elbows under the chest with forearms flat in front, a folded knee or elbow swings out and up until it clears, and planted paws tilt only as far as the sole stays flat.
- Any fur still touching the floor is pressed flat against it in the shader, except while a cat rolls over.
- Checked for all 100 cats in 16 poses: the deepest point is now within about 1% of a cat’s height during a half-way lying transition, and within 0.3% in the finished poses (before the shader press). A new test covers Mochi and five friend shapes.

## 7.15.1 — smooth walking (2026-12-07)

- The new toon cats bobbed up and down by about 6% of their height on every step. The short legs could not reach the end of a stride, and 7.15.0 lowered the body step by step to keep the paws down. The body now sits at the height the whole stride needs and stays there, so the remaining sway is under 1% of their height. Planted paws still stay on the floor. A new test measures both.

## 7.15.0 — Mochi’s garden and new 3D cats (2026-12-07)

- Every cat is a new 3D toon cat: Mochi and all 99 friends, each in their own coat (tabby, colour point, tortoiseshell, tuxedo, solid) and breed shape. Faces are painted (blinks, happy and sleepy eyes, blushes), and Mochi keeps his collar, bell, ear tufts and wardrobe.
- A door in Mochi’s room leads to a garden, with a **Garden**/**Home** button above the room. The friends live in a cottage there: they come out when Mochi arrives, go home for a while, and come out when he knocks. Butterflies by day, fireflies at night.
- Feeding and naps walk Mochi home first. Everything else works in either place.
- The cat tree is a new 3D model; Mochi climbs to its middle shelf and the camera rises to keep him in view.
- Planted paws stay on the floor on long strides, and cats that end up wedged against each other slide apart sideways.
- The room API keeps its live `mode`, `activity` and `place` values (the room loader copied them once, so tapping **Brush** or **Nap** again did not end them).
- Three CC BY 4.0 models are credited in the app under the room and in `models/CREDITS.md`: “Toon Cat FREE” by Omabuarts Studio, “Cat House” by Roman_Nilikovskii and “Cat house” by patrakeevasveta. See `docs/MOCHI_HOME.md`.

## 7.12.0 — AMC 8 preparation (2026-11-20)

- Three contest topics that the Singapore primary syllabus leaves out, as Maths extension units with lessons, Quick checks and figures: right triangles and square roots (`amc-right`), probability by counting (`amc-chance`), and coordinates and negative numbers (`amc-coords`). Four forms each, several structurally different types per form, every answer recomputed by an independent route in tests.
- Contest sprints in Maths → Papers: 25 original multiple-choice questions in 40 minutes, no calculator, choices A–E built from each question's own worked steps, flag and return, a clock that survives reloads, and a review with results by topic and every worked solution. Suggested on Today and the Maths overview before 26 January 2027.
- Before the contest, Mochi may suggest one new contest lesson a day once its foundations are learnt.
- Sprint answers are kept out of mastery evidence (a correct choice may be a guess); they sync, back up and appear in the nightly export as `contest` and `contestReview`.
- Existing questions, reserved papers and mocks are byte-identical: contest units stay out of mock selection. See `docs/CONTEST_PREP_V712.md`, which includes text for the ChatGPT nightly task.

## 7.11.0 — AI replies she can read, and help that teaches (2026-11-12)

- Every child-facing AI reply is shown as plain maths. LaTeX and Markdown codes (`\[`, `\times`, `\frac{3}{4}`, `\boxed{…}`, `**bold**`) become `×`, `÷`, `3/4`, `5²` and plain text before display; every tutor prompt also asks for plain text. Reported from a photo of an Ask Mochi reply in Maths practice.
- Mochi is not a calculator. A bare sum typed into a tutor box ("284937 × 273833") gets a built-in coaching reply (estimate, split into easier parts) and no model call. Every tutor prompt now forbids working a calculation out for her.
- No answer before she has solved it. A reply that states the checked answer of an open question is rewritten once; if it still does, the built-in hint is shown. Applies to Ask Mochi in Maths and Science practice, the automatic turn and the original Mochi chat.
- Automatic help in every topic. After a first wrong answer outside the six pilot topics, Mochi offers one next-step nudge that uses her typed working (at most three a day per subject, one per question, recorded as help, off with the existing grown-up switch). The pilot topics keep their quick checks.
- Ask Mochi is told when a worked example or opening steps are on screen. AI suggestions in the written-answer queue are cleaned the same way.
- New `tutor-guard.js` and `tutor-nudge.js`. Learning history, marks, papers, rewards, cats and the nightly plan format are unchanged. See `docs/AI_FEEDBACK_V711.md`.

## 7.10.1 — the nightly cycle moves on after Save and exit (2026-11-12)

- A nightly plan question left through Save and exit or Home (often after opening its solution) now counts as that step. Before, the step was never recorded, so the cycle offered the worked-example step again and the counter stayed at 0/3 while new questions carried the plan's provenance (seen on 11 November: eight Geo Surface questions, all supported). Found by reproducing the reported pattern in a browser.

## 7.10.0 — the feedback loop teaches, not just schedules (2026-11-09)

- A question left from an earlier day, or whose solution was opened, is set aside at the next Home visit so it no longer blocks the nightly plan. It returns after three days; nothing is deleted. Old half-read lessons stay in the library.
- Maths microcycles keep one problem type: worked example → opening steps shown → the same type unaided. Nightly plans may name the type (`form`, `structure`); otherwise it is her latest miss. A modelled success counts as application, not transfer.
- Completion problems when a unit's recent unaided success is below half, fading after a supported success; protected on small banks. Delayed recall and mixed review use harder types only once solved. Used-up units no longer stall new learning.
- Equal-additions ratio solutions use the difference (units) method with a before-and-after bar model; both Ratio lessons gain a worked example.
- Optional same-total time balance moves 5 minutes from Science to Maths on days when Science is ≥85% and Maths <50% unaided. Ordinary Science practice serves at most two of one unit and type a day.
- Automatic AI coaching now covers Ratios, Two conditions and Percentages, with checked offline aids; grown-up panels show whether an AI provider is connected.
- Grown-ups: a written-answer review queue with optional AI suggestions that a grown-up must accept.
- Learning history, marks, papers, rewards and cats are preserved; the nightly plan format gains only optional fields. See `docs/FEEDBACK_LOOP_V710.md`.

## 7.8.2 — stronger daily-plan routing and proactive coaching (2026-11-01)

- Daily Quests searches farther through the **existing original** Motion, Light, and Circuits question pools before reporting `NO_FRESH_QUESTION`. Previously seen application/transfer prompts remain ineligible for fresh independence; an exhausted plan stays pending and is clearly explained instead of fabricating a completion or adding extra homework.
- One automatic AI response-format retry after a first wrong answer, with the same verified-output contract and a checked local guide when live AI fails. Limits, provider configuration, pause settings, and no-answer-key safeguards remain in effect.
- Proactive, evidence-linked Circuits help joins Motion and Light. Its diagrams ask Euna to trace complete paths without implying that current leaks out of an open switch. Diagnostic support remains visible after multiple misses, with no changes to adult review or scoring.
- Today's main action labels the actual guided, changed-practice, or independent stage. This update leaves synced data, saved drafts, scheduled recall, weekday minutes, cats and rewards intact.

## 7.8.1 — proactive AI teaching (2026-10-28)

- In Motion and Light practice, automatically offer one AI tutor turn after an eligible first incorrect answer when a live provider is connected.
- Give one next-step question or scaffold, without supplying the solution or requiring a child to open Ask Mochi.
- Keep tutoring evidence separated from grades and adult Science reviews; label automatic and fallback responses distinctly.
- One automatic request per question and up to three per subject per America/Chicago day; parent can pause in each subject's evidence panel.
- Do not auto-tutor correct responses, previously helped attempts, recall, tests, mixed practice, redos or adult-marked writing.
- Abort stale responses and preserve learning history, time limits, prerequisites, scheduled work, cats, rewards and private relay.

## 7.8.0 — candidate, not deployed (2026-10-28)

- Connect existing Motion/Light diagnostics to saved subskill evidence and checked teaching aids.
- Carry observations into the existing AI tutor; require bounded, evidence-quoted provisional responses and distinguish live help from fallback.
- Separate supported completion, changed independent application and delayed independent evidence in subject reports.
- Prefer a compatible fresh authored variant only within an already-selected topic/form/phase.
- Preserve nightly-plan schema, private relay/backup code, saved work, prerequisites, schedules, adult reviews and rewards.
- Add 36 synthetic unit regressions. Full CI and real-provider/tablet checks remain a release gate; see `docs/tutoring-pilot.md`.


Keep the required weekly Maths/Science minutes unchanged. After the Maths target is reached, offer one optional five-minute Maths block using the existing foreground clock, with a shared daily budget across pause, reload, backup and sync. Preserve saved work, nightly priorities and delayed retrieval; otherwise choose fresh taught application or a changed problem. Stop counting at five minutes and return to Today at the next question boundary without submitting or discarding working. Add optional-time export fields and distinguish time completion from independent learning. Existing intentional 2× extra study and reward rules remain available separately.

# v7.7.1 — 2026-10-10

Replace the multiplication gate with a grown-up PIN set per device (salted hash, never synced, backed up or exported; two-minute unlock; one-minute pause after five misses; `?reset-grownup-pin` to reset). Today hides nightly-plan dates and status from Euna and shows a friendly line only when a plan is active; Grown-ups keeps the full status. Add `noindex` and remove Euna's name from the page description. Learning records, papers, coins, cats and nightly plans are unchanged.

# v7.7.0 — 2026-10-07

Private, dated next-session plans can guide finite Maths/Science lesson and practice queues independently of app releases. Add body-authenticated read-only relay action, strict plan schema/date checks, safe-boundary adoption, offline fallback, parent controls and private read-back receipts. A one-time existing Apps Script relay deployment is required; publication alone does not establish tablet receipt. Preserve learning history, assessment questions/deadlines, minutes and rewards.

# v7.4.0 — Moments of delight

## v7.6.0 — 2 October 2026

- Bind answer/working/ink captures to the active question identity in both subjects.
- Version written-science feedback, fix the unrelated “mean” false positive, and require adult review for independent written evidence.
- Add one-face and matching-face-pair geometry steps before complex surface area.
- Vary circuit representations, add dissolving/repeated-trial reasoning, and bound same-topic practice.
- Preserve historical marks, question revisions, papers, deadlines, time goals and rewards.


- **Mochi says hello.** On Today, a 3D Mochi waves when Euna arrives, follows her finger and sways gently. Tap him to visit his room. It loads after the page is ready, and lighter Android tablets or the reduced-motion setting keep the picture.
- **Celebrations that are earned.** A short full-screen moment with tumbling paw prints, a ring that fills into a medal and big bold words. It appears when she masters a topic (her first challenge question solved on her own), finishes a mixed practice set, submits a paper or mock (with her marks), or Mochi learns a new trick. It lasts about three seconds and a tap closes it. Reduced motion shows a still card instead.
- **Smooth transitions.** Each new screen settles in with a quick fade and lift. It happens only when the screen changes, not on every tap, and it is off with reduced motion.
- **A skill map with depth.** Topic rings are raised and glossy and lift when touched. Rings fill to show new progress since she last looked, and a finished topic pops into its paw stamp.
- Question screens, lessons and papers stay calm: no 3D, and no motion while she is working.

# v7.3.0 — A more visual, streamlined app

- **One way round the app.** A bottom bar with four places: Today, Learn, Papers and Mochi. It hides during a timed paper so it cannot be left by accident. The path tabs are shorter: Overview, Topics, Papers and Classroom.
- **A focused question screen.** The question appears in a clear, rounded font (no more serif) with a large answer box. Check, Hint and Solution sit in a bar that stays within reach. Working folds into “Show your working” and opens by itself for challenge and mixed questions. On touch screens, a number pad (with fraction bar, space and π) replaces the device keyboard, which can still be chosen.
- **Hints come one at a time.** Hint 1 gives the idea to use, Hint 2 gives the first step, and the next tap shows the worked solution. Every hint is still recorded as help.
- **Feedback you can see.** A correct answer sends up paw stamps; solving it on your own adds a “Solved on your own” badge. A wrong answer gives the card a gentle shake. All of this respects the device’s reduced-motion setting.
- **Progress as pictures.** Each topic shows five steps as dots (Learn, Try, New twist, Remember, Mixed) that fill with paw prints. The Topics page is a skill map: each strand is a trail of numbered rings that fill as a topic is mastered, with challenge topics starred and finished ones stamped.
- **Lessons step by step.** Ideas appear one card at a time (“Read on”). Worked examples reveal one step at a time, with “Think first: what is the next step?” before each.
- **Papers at a glance.** A timeline shows the six mock papers between today and the selection test. MOE-style instructions (“Read each question carefully. Show your working clearly in the space provided.”) appear on the Papers page, and mock questions show their marks in brackets, for example [3 marks].
- **MOE-style English.** Messages Euna sees now use the register of Singapore classrooms and exam papers: “Well done! You solved it on your own.”, “Not quite. Try the quick check below, then try again.”, “Study the worked solution, then try a similar question.”, “Show your working clearly.”, “Leave your answer in terms of π.”, “I made a careless mistake”. Explanations for adults moved into “For grown-ups” sections.
- Learning records, sync, marks and the v7.2.0 learning rules are unchanged.

# v7.2.0 — DSA readiness

- **Gets through the whole course.** Reviews now come back after growing gaps (7, 14, 30, 60, 90 days) instead of every week forever. A method missed four times is set aside for a few days instead of blocking the path. Starting checks and papers count as evidence. In simulations, a learner who misses 30% of first tries now reaches all 40 maths units in about five to six months; before, the challenge units were never reached.
- **Mixed sets.** Due reviews arrive as a short set with no topic title, method hint or lesson link, so Euna practises choosing the method.
- **Mistakes come back.** Missed first tries go into a log she can tag (misread, wrong method, calculation slip, rushed, not sure). The same question returns three days later for a second look.
- **One-line plan.** On new-twist and mixed maths questions she writes her plan before checking.
- **DSA-style mocks.** Six maths mocks (24 questions, rising difficulty, 1–4 marks, 55 marks, 90 minutes, no question ever repeated) and four science mocks (all 30 units, 70 minutes). They are planned on dates counting back from the selection test, which defaults to Saturday 3 July 2027 and can be changed in the grown-up panel. The header counts down the weeks.
- **New maths.** Nine challenge units: logic and strategy; 3D views, painted cubes, folding and counting shapes; counting routes, arrangements and Venn diagrams; digits and divisibility; clocks, calendars, tracks and trains; most and least. Fixes: whole-number rates answers, Yes/No balance in invariants, varied angle questions, harder "challenge" items, simplified ratios, money to 2 decimal places.
- **New science.** Six units (cells, levers and pulleys, pressure, sound and pendulums, acids and chemical change, life cycles and reproduction). Number-entry and written answers marked by key ideas, naming variables, fair-test plans and bar charts. Distractors are believable, so the right answer is no longer the longest one.
- **Wider reading.** A daily "Did you know?" question on Today (72 in all) and weekend camp-style investigations with questions to explain to a grown-up.
- **For the grown-up.** A readiness section in each path's grown-up panel: weeks left, pace, accuracy and help by strand, mistakes by reason, mock results and the test date. The planner's "Next" now matches Today.
- **History stays stable.** Question banks have revisions; every attempt and paper records its revision, so past answers keep their marks. The original checks and papers are unchanged. Details in `docs/DSA_READINESS.md`.

# v7.1.0 — Mochi is a Maine Coon

- Mochi is now a Maine Coon. He keeps his ginger tabby coat, green eyes, white socks and blue collar, and gains the breed’s look: tall ears with lynx tips, a fluffy cream mane and bib with a scalloped edge, mutton-chop cheek ruffs, a broad muzzle, shaggy “britches” on his back legs, big snowshoe paws and a long, bushy tail. He is a little bigger and longer than other cats, and grows into it from kittenhood.
- Long fur hangs with gravity, so the mane and bib drape naturally when he sits up and tuck away instead of poking forward.
- His collar sits over his mane, and scales with him as he grows.
- Kumo, the Maine Coon in Cat Friends, shares the same look.
- The flat portrait (the “Ask Mochi” avatar, the home screen and picture mode) is a Maine Coon too: tufted ears, a cheek ruff and a plumed tail.
- The fur is drawn efficiently: locks that move together are merged into one mesh, so Mochi costs only slightly more to draw than before. New tests check the breed features, the drawing budget, and that long fur hangs down when he sits.

# v7.0.1 — Mochi walks instead of gliding, and cats no longer pass through each other

- The leg cycle now advances with the distance Mochi actually travels, not with the clock. A planted paw stays where it touched the floor while his body passes over it, then lifts, curls and swings forward. Measured paw slide fell from about 100% of body movement to roughly 5–15%.
- Gaits change with speed: a four-beat walk, a trot, and a bounding gallop with a stretching spine when he chases toys. Gaits switch cleanly rather than blending two rhythms.
- He accelerates gently, brakes before arriving, slows to turn instead of sliding sideways, steps when turning on the spot, leans into turns and looks where he is going.
- Natural body motion: a gentle bob and hip sway while walking, a steady head, a tail that swings in time with his steps, and a slight lengthening of the planted leg to absorb the bob.
- Pounces have a crouch and a wiggle before the leap, legs tucked and stretched in mid-air, and a soft landing. Leaps no longer land inside furniture.
- Visiting friends walk with the same gait engine.
- The collar now dips under the chin at the front, with the bell hanging from it. The bow tie and scarf follow it.
- Cats have personal space. Each cat takes up two soft circles on the floor (front and haunches). Cats steer around one another, a resting friend gets up and moves when Mochi needs to pass, friends pick free spots to sit, and any remaining overlap is pushed apart every frame, with friends making way for Mochi. Cats stay solid during chases and pounces; only cats up on the tree or in the box are exempt.
- Scene tests now use a fixed random seed, so they give the same result every run. An unlucky random start had made one test fail on GitHub.
- New tests: planted paws slide less than 20% of body motion with steady paw height, Mochi eases into and out of movement, and cats never overlap while roaming, passing or chasing the laser.

# v7.0.0 — Mochi’s Home: a new 3D pet to care for

- Replace the 3D room with **Mochi’s Home**, built from scratch: a cosy diorama room that follows the real time of day (sunny window, golden evening, moonlit night with a lamp), with a bed, food and water bowls, a toy basket, a plant and a picture of a paw print.
- New stylised 3D Mochi (`mochi-home-cat.js`): big expressive eyes, blinking, happy and sleepy faces, a blush when he’s happy, whiskers, a curling tabby tail, white socks, a blue collar and bell. He grows through five stages, from tiny kitten to grown cat, as Euna learns. All 99 collectible friends are redrawn in the same style with breed-appropriate tabby, colourpoint or solid coats.
- Tamagotchi-style care (`mochi-home-core.js`): Tummy, Energy, Fluffiness, Playfulness and Cuddles. Feed, brush, play and nap are always free. Treats, new toys (box, laser dot, fish plush, cat tree) and accessories cost coins earned by learning.
- No guilt: needs drift only to a comfortable floor, time away is a nap, Mochi is never sad, sick or gone, and bond never decreases. Tests check every message for guilt words.
- Bond grows with care (capped per day so it stays a habit) and unlocks seven tricks: sit, high five, spin, roll over, wave, chase tail and happy hop. Four daily paw stamps: a meal, a brush, playtime and cuddles.
- Mochi has his own life: he wanders, grooms, gazes out of the window, naps in his bed (more at night), sits in his box and climbs his cat tree. He greets Euna each time she visits.
- Touch play: tap to pet (hearts and a soft synthesised purr, with a sound switch), drag the brush over his fur, drag a feather wand or laser dot for him to chase, tap the floor to roll yarn or toss the fish, tap the floor and he trots over.
- The home screen’s Mochi mentions his wish (“Cuddle time?”) only after the day’s study plan is done.
- Remove the old 748 KB room scene and companion script; the new home loads faster. Picture mode, the WebGL fallback, lighter Android graphics and the three-friend limit are kept.
- Saved progress, coins, accessories, cat collection, family sync and the review export are unchanged. Care data is a new `home` record that syncs with the rest of the state.

# v6.9.0 — DSA challenge units and a clearer 3D Mochi

- Add six challenge units (`dsa-extension.js`) after the core pathway: totals in stages, same-time motion, hidden radii and circle patterns, grid angles and overlapping squares, factors/squares/letter sums, and sequence rules.
- Nine question types that the pathway lacked: symmetric meeting points, “leftovers make k times the others”, rectangle in a quadrant, hexagon in a circle with unequal sides, angles from grid diagonals, letter-sum puzzles (each verified to have exactly one solution), next-term by differences, Fibonacci-type sequences forwards and backwards, and doubling differences.
- Nine harder versions of types that were only practised at an easier level: two-group ticket takings with percentage changes, escalator step counting, multi-stage group transfers, grass that keeps growing, a grid region bounded by a quarter circle and two semicircles, three overlapping squares (area and outline), nested circle ratios, three-prime factor counts with conditions, and difference-of-squares searches.
- Every type has an original lesson section, three worked-example forms, a concept check, a matched Quick check and, where useful, an exam-style monochrome diagram. Construction hints appear only in worked examples.
- `tests/dsa-extension.test.cjs` re-derives every answer a different way (brute-force search, forward simulation, exact geometry, grid sampling, divisor enumeration) across 250 versions of each type.
- Reserved papers and starting checks are unchanged; their exact question sets are now frozen by fingerprint in the tests.
- 3D Mochi: a soft studio environment for reflections on fur, eyes and collar; neutral tone mapping so the ginger coat and stripes keep their true colour; drawing at the tablet’s full pixel density (up to 2×) with an automatic step-down on slower devices; a 2048 px shadow map and a visible contact shadow on the rug. The lighter Android path is unchanged.

# v6.8.0 — Matched Quick checks, Mochi at Euna’s side, tablet-sized home

- Add a Quick check for every question type in all 28 Maths units and 24 Science units (`quick-checks.js`). A miss now opens a check about the relationship in the question on screen. Correct choices are spread across positions instead of always first.
- Widen three quest goals (relationships, area, volume) so they describe every question type in the unit.
- Say what is still needed when **Finish lesson** or **Continue discovery** is waiting. Add a “Why? Explain in your own words” box to concept checks; it writes to the existing lesson-notes field, so no new data is stored or synced.
- Draw bar models (`bar-models.js`) in the relationships lesson, sum-and-difference and ratio worked examples, and revealed solutions. Never on independent questions or papers, and never stored in question data, so fingerprints are unchanged.
- Rebuild the home screen for tablets: larger type, a Mochi companion with a speech bubble, coins, Cat Points and the next cat friend with progress. Two columns in landscape.
- Show Mochi beside each Maths and Science practice question (`mochi-buddy.js`), reacting to independent, supported, retry and pause outcomes with guilt-free lines and a small celebration (still under reduced motion). Correct feedback turns green.
- Fix primary buttons turning pale with white text after a tap on touch screens, and make disabled primary buttons legible.
- Replace grown-up phrasing on Euna’s screens (“not independent evidence”, “benchmark mapping”, phase names) with plain wording. Parent views are unchanged.
- Add `tests/data-compat.test.cjs`: cloud sync, cloud backup, Drive mirror, review export and network code are frozen byte-for-byte, and the saved-state and sync identifiers are checked.
- Correct stale version references in the README.

# v6.7.1 — Separate help reporting from checking answers

- Move the guess/outside-help checkbox above the reasoning pad in Maths and Science.
- Use a distinct row, a 22 px checkbox and a label with a minimum 44 px touch height.
- Keep the writing area and a divider between help reporting and answer submission.
- Preserve existing saved flags, automatic in-app help recording, assessment restrictions, rewards and timers.

# v6.7.0 — Geometry bridges and interactive solids

- Add four targeted foundation units without changing the 24-method reserved-paper blueprint.
- Embed interactive 2D/3D layers, surfaces, hidden joins, hinged nets and angle identification.
- Route weaker geometry relationships through fresh independent prerequisite checks while retaining algebra strengths.
- Suppress duplicate unchanged submissions; preserve substantive revisions and historical evidence.
- Add bounded learning/recovery Cat Points, independent of mastery and existing time bonuses.
- Preserve existing data and assessment objects. See docs/GEOMETRY_BRIDGE.md.

# v6.6.0 — 100-cat collection and bounded double-time Cat Points

- Expand Mochi’s collection from four friends to **99 collectible friends + Mochi = 100 cats total**.
- Preserve the original Miso, Suki, Kumo and Yuki unlock thresholds and all previously earned friends.
- Keep the room calm: Mochi remains permanent and at most three friends may visit at once.
- Render the collection 12 cats at a time so 100-cat browsing remains light on tablets; 3D models are still created lazily only for visitors.
- Introduce **Cat Points**: each validated learning milestone contributes one point; reaching 2× a subject’s planned foreground study time earns +2 Cat Points once for that subject/day.
- Preserve the normal 1× daily-study stop. Only explicit optional bonus study can restart timing toward 2×, and timing stops again at 2× with no further time reward.
- Show 2× progress and Cat Points on the post-plan bonus surface and celebrate the +2 award when reached.
- Store and merge the bounded double-time award ledger across family devices. Old version-1 cat rosters migrate without losing unlocks or deliberate visitor choices.
- Cat Points never alter mastery, paper scores, adaptive difficulty or admission evidence.

# v6.5.0 — Science as discovery, not answer memorisation

- Rebuild all 24 Science lessons around **Mystery → Prediction → Historical evidence → Discriminating test → Modern model → Concept check → Practice**.
- Add a concise discovery story to every Science unit. Use named historical cases only where they illuminate the evidence; explicitly avoid presenting science as a list of lone-genius discoveries.
- Keep predictions ungraded. Require Euna to identify which observation or comparison would actually distinguish competing explanations before the modern model and worked example are revealed.
- Move the formal unit explanation to the final model-building section so definitions follow evidence rather than precede it.
- Add grown-up source notes for selected historical cases, including electricity, optics, quantitative chemistry, circulation, digestion, hydrology and engineering design.
- Preserve all existing lesson completion, attempts, papers, timers, rewards and mastery evidence. Discovery choices are low-stakes lesson state only.
- Keep reserved papers discovery/history-free so assessment remains independent of the teaching scaffolds.
- Add regression coverage for 24/24 story completeness, legacy lesson preservation, low-stakes state validation and discovery-free papers.

# v6.4.1 — Keep working attached to the right question

- Fix a transition bug in the new Maths and Science pathways where the old screen could write its answer, typed working or handwriting into a newly-created draft before the new question rendered.
- Save the old question first, then create the new blank draft during navigation.
- Preserve answer, working and ink when resuming the same unfinished question.
- Leave historical records unchanged rather than guessing which older notes were intentional.
- Add regression tests for blank new drafts, transition ordering and same-question resume.

# v6.4.0 — Mastery loops, diagnostic forks and better incentives

- Show one Quest goal plus Learn → Apply → Transfer → Remember → Mix progress on Maths and Science lessons/practice.
- After the first wrong answer, offer a one-step diagnostic Quick check before more retries. Target current gaps in counting, factors/LCM, shared-height area, exposed cube faces, circuits, matter and related concepts; fall back to the authored concept check elsewhere.
- Record Quick-check use as help so supported learning cannot be relabelled as independent evidence.
- Shorten immediate feedback and put longer explanations behind Explain more; keep Ask Mochi available for personalised scaffolding.
- Give stronger optional rewards for evidence quality: +1 coin for fresh independent application, +2 for changed-structure transfer or qualifying delayed recall, with the existing three-success +2 chest.
- Offer a small Maths/Science choice only after planned daily quests are complete. Bonus questions remain optional and capped; coins never alter mastery, papers, time goals or admissions evidence.
- Preserve existing learning history, timers, papers, cats, wardrobe, coins and family sync.

# v6.3.0 — Compact Daily Quests and optional bonus rewards

- Compress the student landing screen to one next action and two small Maths/Science quest chips.
- Keep lesson libraries, papers, experiments, cats and grown-up controls behind More.
- Offer optional Bonus Quests only after all scheduled non-rest study blocks are complete.
- Reward a fresh first-try independent bonus answer with one coin; cap rewards at three successes per local day and add a two-coin completion chest.
- Hints, AI tutor help, retries, revealed solutions, guided work and familiar repeats earn no bonus coin. Failed bonus questions have no penalty.
- Keep coins separate from mastery, pathway recommendations, paper evidence, time goals and cat growth.
- Validate/merge the small reward ledger across family sync and include it in learning backups.
- Preserve all existing learning records, papers, timers, cats, wardrobe and reward balances.

# v6.2.0 — One next step for Euna

- Replace the default landing dashboard with one Today’s Plan and a single Start/Continue action.
- Resume saved lessons, answers, working and already-open assessments before selecting new tasks.
- Pace maths/science using the existing local-day weekly time plan and foreground clock; keep time completion distinct from mastery.
- No automatic starts of reserved papers. Confirm before leaving an active paper; preserve original deadlines and support tracking.
- Move lesson libraries, papers, experiments, cats and grown-up evidence behind More. Keep the lesson controls visible and hide unrelated navigation during the guided route.
- Keep home/timers idle on loading, pausing, backgrounding and restoring. Reaching a time goal never submits or discards the current answer.
- Preserve all subject records, assessment rules, storage keys, coins, wardrobes and cat milestones. Add no new learner data or paid dependency.
- Add read-only routing tests and browser coverage of the actual controls, handoffs, paper safety and narrow-screen layout.

# v6.1.0 — Science reasoning alongside mathematics

- Add 24 original science lessons, 72 worked-example forms and 96 seeded question
  templates covering inquiry, physical/living systems, matter, Earth and technology.
- Ground scope in MOE primary science and official selection aims; label SPSO as a
  supplementary reference, not a DSA paper or validated equivalence.
- Separately check conclusions/statements and supporting reasons. Save free
  explanations and handwriting for adult review, not keyword-based certification.
- Add adaptive guided/application/transfer/week-later retrieval and three reserved
  24-question science papers, with original 60-minute practice limits and two short
  untimed starting checks. Preserve exposure, support and original deadlines.
- Retain maths and its paper states while sharing the tested pathway state machine.
  Preserve original science labs, classroom, histories, settings and companions.
- Add original monochrome figures, accessible tables/graphs, science print practice,
  backup/merge integration and real-browser regression fixtures.

# v6.0.0 — Entrance-reasoning learning pathway

- Set the mathematics preparation goal to June 2027, separate from the preserved September SPERS goal.
- Add 24 teaching units, 72 worked-example forms and 96 seeded question templates across algebra/rates, geometry, counting/number theory and logic.
- Add original monochrome SVG diagrams with hatching, labelled vertices and grayscale cube views; keep support-only construction lines out of unassisted questions.
- Separate guided learning, independent application, changed-structure transfer and delayed retrieval after a full week.
- Add two short untimed starting checks and three reserved balanced papers with no in-paper feedback, editable saved answers, fixed deadlines and frozen submissions.
- Add explicit parent review of written/ink reasoning and separately recorded external-paper results. Internal targets are not official cutoffs or calibrated admissions predictions.
- Include new evidence in existing learning milestones without changing coins or removing earned cats. Preserve old work and add conservative path backup/merge handling.
- Retain the original foundation and Science classrooms, photo/3D improvements and offline features.

# v5.5.2 — A consistent 2D cat family

- Render Mochi with the same flat, rounded, big-eyed portrait renderer as his friends.
  Keep his brown tabby markings, white muzzle/paws, green eyes and blue collar.
- Use generated SVG assets for the picture room, tutor controls and background.
  Precache versioned SVGs so an old unversioned illustration cannot linger offline.
- Preserve saved custom photos and add an explicit “Use illustrated Mochi” control.
  Reposition neck accessories for the full-body portrait without changing ownership.
- Leave all 3D meshes, progress, coins and companion unlock thresholds unchanged.
- Check generated artwork consistency, saved-photo behaviour and real picture-mode UI.

# v5.5.1 — Keep Cat Friends visible and recover missing graphics

- Put selected cat portraits, names and a Choose friends control at the top of the room in both viewing modes. Explain an empty or resting roster explicitly.
- Retry the companion graphics dependency if its original request failed. Check the room module's companion capability before mounting, retry a stale module once with a fresh URL, and verify the rendered count matches the selected roster.
- Fall back to the visible portraits with an explanatory status instead of silently presenting a Mochi-only 3D scene.
- Preserve existing milestones, deliberate roster choices, learning data and rewards. No unlock thresholds are changed.
- Add upgraded-state, missing-dependency and legacy-module regression tests; use synthetic progress in public tests.

# v5.5.0 — Cat friends for Mochi

- Add four distinct breed-inspired companions with coat, face, ear and tail differences.
- Keep Mochi as the main cat; invite up to three friends without spending coins.
- Unlock companions from 2, 8, 18 and 32 already-earned learning milestones.
  Existing progress counts immediately; mistakes and rest days do not remove friends.
- Share the original 3D renderer and animation clock, including pause, visibility
  and reduced-motion behaviour. Keep companions accessible in picture mode.
- Preserve earned unlocks across cloud merges and save deliberate room selections
  across device sync, exports and imports. Older backups remain supported.
- Add core, Three.js model and real-page roster tests. No learner records are bundled.

# v5.4.0 — Teach before another numerical variant

- Add short GST-direction, cube-layer and complete-circuit-path mini-lessons.
  Two first-answer misses on GST or cube-edge questions select the matching
  conceptual check before another numerical variant. Other repeated generator
  failures receive a conceptual gate. Focused sessions cannot bypass the gate.
- Add eight GST/cube repair generators with practice, different-context transfer
  and a recall stage that waits a full day. Preserve the original fraction tracks.
- Add four ratio forms. Four distinct independent variants may invite a higher
  different-form trial; same-form repetition cannot confirm that trial.
- Add five circuit situations with separate reasoning probes. Require reasoning
  evidence for independent practice, flag selected circuit contradictions for
  discussion and defer familiar questions for at least a day.
- Route specific GST, cube-edge and circuit signals to their own teaching units,
  rather than generic percentage-whole, area or materials prerequisites.
- Finish textbook reading with an exit check. Link subject attempts to classroom
  outcomes without double-counting questions or treating reading as mastery.
- Preserve original answers, notes, handwriting, configuration and earned
  companion milestones; test restore/merge and real answer-button interactions.

# v5.2.0 — Mochi’s 3D room

- Integrate the approved bright-eyed kitten with a continuous body and leg mesh,
  planted paws, walking, sitting, blinking and petting reactions.
- Connect petting, treats, growth milestones and six accessories to existing
  progress and purchases. Keep custom artwork in the Picture view.
- Initialise 3D on the first room visit; suspend rendering when the room or tab
  is hidden. Honour reduced motion and preserve Pause when returning to the room.
- Include Three.js locally and cache the complete scene for offline use. Fall
  back to the picture when 3D is unavailable, with a retry after context loss.

# v4.4.0 — Open into the lesson

- Replace the home review cards and top-level schedule with one lesson surface.
  Keep Maths and Science in the header; move the suggested schedule, progress,
  practice options, learning map and parent settings behind Euna’s avatar.
- Keep Think and Ask Mochi below the maths question in normal document flow,
  including on phones, tablets and narrow browser windows.
- Fold Investigate into Science as Try an experiment. Preserve the current
  question, answer, reasoning choice and notes while exploring. Experiments count
  as support; independent checks keep them unavailable. Accept handwritten
  explanations in saved experiment notes.
- Add expandable Why this question? explanations and reduce repeated labels.
  Use the Science check button to continue after a correct answer.
- Start the next appropriate session when returning after a finished prior-day
  session. Preserve unfinished sessions and existing learning history.
- Share v4.4.0 and the updated offline assets across the website and installed PWA.
  Stop loading the retired dashboard animation scripts.

# v4.3.9 — Follow the reasoning; clear the tablet workspace

- Prioritise targeted follow-ups for percentage wholes, changing remainders and
  fraction division from existing learning history. Check intermediate steps,
  practise another context, and schedule recall after one day. Mix in other work
  after two targeted questions; preserve the sequence through backup/restore.
- Add 12 mathematically checked generators; avoid exact recent question repeats.
- Add four fresh circuit/food-chain questions and 16 short authored Science
  reasoning checks, scored separately from the main
  choice. Save unsuccessful submissions immediately and preserve revisions.
  Typed and handwritten explanations still need tutor/adult discussion.
- Prefer unseen Science items and follow up on missed concepts. Mark familiar
  questions as repeats and exclude them from new independent evidence.
- Put navigation in normal page flow on tablets and phones (up to 1199 px), and
  reserve a separate navigation gutter on desktop. Keep panels within the usable
  viewport. The website and installed PWA share the same release and offline assets.
- Include follow-up stages and Science reasoning evidence in the existing learning
  mirror. Existing progress, provider settings and mirror setup are preserved.

# v4.3.8 — Copy the mirror secret

- Add Show secret / Hide secret and Copy secret controls to the existing mirror setup.
- Copy the actual field value; preserve the existing secret and saved settings.
- If clipboard access is unavailable, denied or times out, reveal and select the
  value for manual copying. Never claim success unless the clipboard write resolves.
- Clarify that MIRROR_SECRET requires the generated characters, not instructional
  placeholder text. No Apps Script code change or redeployment is required.

# v4.3.7 — Small windows and learning review

- Keep the toolbar and panels reachable in short desktop windows. Stack narrow
  Science controls and keep mobile input text at a readable size.
- Use the visual viewport to fit panels above mobile keyboards. Preserve pinch
  zoom and release stale dragged-lab coordinates when a window shrinks.
- Pause home animation and timer repainting while minimised; retain answers.
- Add Parent settings → Review Euna’s progress with ChatGPT → Download for ChatGPT,
  plus a direct link to the existing Drive mirror folder.
- Share one backup builder across downloads, Firebase backups and Drive mirrors,
  with app version, timestamps, independent/support counts, reasoning and Science
  question references. Preserve restore compatibility and exclude app credentials.
- Retry a queued Drive mirror when a save arrived during the prior request.

# v4.3.6 — Startup and offline recovery

- Remove the self-triggering version observer, competing version writers and the
  hidden loader that fetched baseline-week.js twice.
- Serve the full page directly with ordered deferred scripts. Keep legacy-shell.html
  as a compatibility redirect; remove the cache-clearing document.write bootloader.
- Initialise cloud sync and home enhancements after local progress hydration.
  Bound optional storage reads and cloud requests; load custom cat photos separately.
- Precache the release and illustrations in a scope-specific service-worker cache.
  Offline navigation has a saved shell; updates never force an open tab to navigate.
  Cached static assets no longer trigger a background fetch on every use.
- Extract the two identical embedded cat images into one reusable original asset.
- Add full-page startup and offline regression checks, release consistency CI and
  .nojekyll. Repair the duplicate More control ID and inaccurate backup status text.
- Preserve learning records and settings. See docs/LOADING_REVIEW.md for evidence,
  remaining cloud limitations and the device acceptance checklist.

# v4.2.1 — Visible release tracking

- Show a compact version label below the Mochi brand on phones, tablets and desktop.
- Put the loaded version, release date and change summary at the top of Parent settings.
- Correct the stale v3.0.0 build label. Generate visible and runtime versions and
  offline asset URLs from release.json; add a read-only consistency check.

# v4.2.0 — MOE terminology and explanation review

- Review all authored questions, explanations, probes, model observations and tutor
  instructions against the current official primary syllabuses.
- Use heat gain/loss for changes of state, gullet and digested food for human
  systems, and clear primary terminology for circuits, plants and food webs.
- Label science extensions; correct ice particle spacing and unequal starting
  temperatures in the fair-test activity and graph.
- Clarify maths terminology, question constraints, captions and worked reasoning;
  accept correct alternative wording and methods in tutor guidance.
- Document sources and limits in docs/MOE_LANGUAGE_REVIEW.md. No MOE approval or
  guarantee of future AI replies is implied. All 153 automated checks pass.

# v4.1.0 — Illustrated science refresh

- Added original painted organ studies, matching insulated/bare cups and a dynamics cart.
- Replaced the body flowchart with an illustrated study and readable pathway steps.
- Gave food-web arrows fixed-size heads and clear gaps around labels. Opposing force
  arrows occupy separate lanes and share one length scale.
- Reveal cooling curves and body explanations after a recorded prediction and trial;
  keep these explanations out of independent checks.
- Optimised the new art to WebP (about 206 KB combined) and added offline caching.

# v4.0.0 — Maths and science trial

- Added eight illustrated science activity areas with original botanical and pond
  artwork, checked scientific diagrams, prediction-led trials and a saved notebook.
- Added 24 science practice questions and 8 reserved independent checks with
  delayed feedback, assistance/guess tracking, review selection and parent evidence.
- Integrated subject navigation, stylus notes/transcription, the existing tutor
  connection and combined learning backups. Preserved all existing maths features.
- Added eight connected maths problem generators (88 total) and independent checks.
- 147 tests pass; first browser/device and live-provider trial remains outstanding.

## 3.2.0 — Reading comfort and Euna’s avatar

- Larger question text (24px on phones, 28px on tablets, up to 30px on desktop at default browser size), smaller topic headings and improved spacing.
- Larger answer fields and choices; full-width Check answer on phones. Side-by-side question and writing on wide screens in Stylus mode.
- Reused the original Euna avatar from the supplied Pokémon Academy app in her profile and session panel.
- Purple paw icons throughout, including browser and home-screen icons; versioned URLs avoid stale orange artwork.

## 3.1.0 — Purple mobile studio

- Purple theme, a single mobile dock and large, faint Mochi cat watermarks.
- Keyboard / Stylus toggle beside the answer; preserve text, ink and answer when switching.
- Typed step entry and stylus writing with pressure, undo, eraser and palm filtering.
- Scale ink consistently on resizing; reject stale recognition after edits.
- Handwriting proposes an answer for learner review; never submits automatically.
- 125 automated tests pass, including 8,000 generated questions and seven input-flow checks. Actual iPad/Apple Pencil use and live recognition require a device trial.

## v3.0.0 — 2026-09-11

- Completely replace the GUI stylesheet and rebuild the practice hierarchy around
  an open question surface, large topic typography and a single answer composer.
- Use graphite, white and electric citron; replace the bottom-only dock with
  floating desktop instruments and a separate Ask Mochi conversation control.
- Rework the learning map as a skill index and evidence inspector, and redesign
  the tutor, reasoning stages, visual lab, session controls and parent settings.
- Add a subtle session progress line, responsive navigation, enlarged-text
  navigation overflow and reduced-motion support. Preserve existing learning data.
- Validate the existing 118 tests and static asset/control checks. Browser visual
  checks and live-provider tests have not been performed.

## v2.1.0 — 2026-09-11

- Simplify the first screen to a single question sheet and answer field.
- Introduce a floating six-icon dock with persistent labels, soft shadows, subtle
  motion and reduced-motion support; use warm white and muted green throughout.
- Move reasoning, sketching, session controls, resources and tutor conversation
  into one on-demand panel at a time. Preserve working when switching tools.
- Keep the active question visible beside tools on wide screens; add a collapsible
  problem reference inside mobile panels. Offer reflection after answering.
- Maintain focus restoration, Escape dismissal and keyboard-accessible controls.
- Bump the offline shell and application versions to refresh the deployed UI.
- Validate all 118 tests, including new panel state and assistance-accounting checks.
  Browser and live AI-provider testing have not been performed.

## v2.0.0 — 2026-09-11

- Rebuild the GUI as a minimal maths studio with a focused problem canvas, floating
  tutor, movable visual lab, clickable learning map and responsive layouts.
- Add four reasoning stages with revision history, solution-route observations,
  concept probes and tutor context drawn from the learner’s actual reasoning.
- Add interactive fractions/number lines, ratio bars, area/perimeter grids and dot
  patterns; record predictions, experiments and independent checks.
- Add 8 original challenge generators (80 total), including invariants, exhaustive
  counting, worst-case guarantees, constrained cases and optimisation.
- Adapt difficulty to recent independent evidence; use concept probes to guide
  repair; support focused practice from the map. Skips do not diagnose mistakes.
- Tighten transfer evidence: new numbers or a review slot alone do not qualify.
- Keep reasoning and external assessments in validated local learning backups;
  do not infer percentiles or guarantee top 1% outcomes.
- Enable browser zoom, reduced-motion preferences, stage keyboard navigation and
  accessible panel controls; preserve offline practice and the existing cat room.
- Validate 113 tests, including 8,000 generated questions. Browser/iPad and live
  provider checks remain outstanding.

## v1.4.0 — 2026-09-11

- Add a personal learning notebook with 17 core skill checks, 19 evidence groups,
  adaptive daily sessions, spaced review, extension investigations and local backup.
- Review the original 42 generators and add 30 original question types; align core
  versus extension routing with MOE's current primary syllabus.
- Add responsive, evidence-aware tutoring, a plan/confidence/obstacle record,
  revision after errors, independent verification and resource-evaluation notes.
- Add typed learner-supplied problems with unverified AI discussion and no marking.
- Repair unknown-depth answer leakage, percentage-decrease working, mixed-number
  parsing, loose answer tolerance, misleading working feedback and async races.
- Preserve old progress as legacy totals, preserve the cat/room and provider setup,
  and separate static modules for review without adding runtime dependencies.
- Update offline cache/version handling, standards audit and executable tests.

# Changelog

## v1.3.0 - 2026-08-19

The tutor no longer works towards giving the answer. It works towards her finding it.

- **Six-level hint ladder.** One level per time she asks: orient, then the first
  step as a question, then name the tool, then the exact stuck step, then try it
  with easy numbers. The answer to her own question is never given while she is
  still working on it, however many times she asks.
- **A worked example on the sixth ask** - of a SIMILAR question, not hers. The
  example is minted by the same generator that produced her question, so it is the
  same shape and correct by construction rather than invented by a model. It is
  rejected if it shares her answer or reuses her own numbers; structural constants
  like pi as 22/7 do not count as reuse. Roughly 96% of questions can mint one; the
  rest fall back to the model composing its own.
- **Attempts are counted** and reported to the tutor, so it answers what she
  actually did before moving further down the ladder.
- **The offline ladder follows the same policy** and shows the same minted example
  at level 5, with no connection at all.
- Once she submits an answer, the withholding lifts and the tutor explains fully.
- Fixed: "the ratio of his cards to his cards" when both names in a question were male.

## v1.2.0 - 2026-08-19

Calibrated against two 2025 P6 prelim papers. No question is copied from either;
the papers were read for topic spread, difficulty and mark weighting only.

- **Data handling added** - the biggest gap. Pie charts, bar graphs and line
  graphs, all drawn from parameters, with questions read off the chart.
- **20 new generators**, taking the bank from 22 to 42 across 16 topics:
  place value, rounding, factors and multiples, measurement conversion, time
  duration, fraction to decimal, fraction divided by a whole number, GST,
  algebra with a fraction term, isosceles triangle angles, parallel lines and a
  transversal, pie / bar / line graph reading, missing value from an average,
  banded pay rates, commission bands, two coin denominations, two vehicles
  meeting, and pouring water between tanks.
- **Two new figures**: an isosceles triangle with tick marks, and two parallel
  lines cut by a transversal.
- **Fraction answers** now reach the tutor as `4/27` rather than `0.148148`.
- Four new topics: Measurement, Time, Data and Money, each with its own offline
  hint ladder entry.

## v1.1.0 — 2026-08-19

- **Coins and Mochi's room.** Correct answers earn 2 coins, with a +5 bonus every fifth
  in a row. No coins if the worked solution was revealed first. A second tab holds the
  room: stroke him, buy cat munch, and buy accessories that he actually wears.
- **Six accessories** across three slots (head, eyes, neck), drawn as SVG over his photo.
- **Purr is a moment, not a chore.** It rises when she plays and drifts back to calm on
  its own. Mochi is never hungry, never sad, and never asks for anything.
- **Question bank widened** from 14 to 22 generators across 12 topics: change in ratio,
  percentage increase and decrease, two-leg average speed, rate, depth from volume,
  angles in a parallelogram, dividing by a fraction, and working backwards.
- **New parallelogram figure**, checked for label collisions across every angle.
- **Answer marking generalised** — any unit she writes after a number is now accepted,
  instead of a fixed list. Found by mutation testing: "15 cards" was being marked wrong.
- **App icon is now a cat paw.**
- **Version numbering starts here.** The build is shown under the cog.

## v1.0.0 — 2026-08-19

First complete build. 14 question generators, handwriting recognition with
deterministic line-by-line marking, tutor over Claude or ChatGPT with an offline
hint ladder, working page, PWA install, and the grown-ups panel.
