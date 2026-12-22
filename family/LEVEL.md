# Chinese level check

Use **Level check** beside Chinese on Today, or choose **Level** in the Chinese classroom. The same button changes to **Resume check** or **Level report**. Allow roughly 15–25 minutes for the core check. There is no time limit. Work without help, reference material or a dictionary. Take a break as needed. Submitted answers are saved on this device. Redraw an unfinished character when resuming.

## Interpreting the report

Each area starts at P3. A successful sample leads to P5, followed by P4 or P6. Otherwise the next sample is P1, followed by P2 if P1 is met. A level is the highest successful sample in that area. Untested grades are omitted from the evidence. A missed P1 target shows as developing. Choosing “I’m not sure” counts as a miss, and an entirely unanswered P1 sample is flagged. A new check with no usable evidence cannot overwrite the earlier reports.

| Area | Independent task | Target per level |
| --- | --- | --- |
| Handwriting | Supply the missing character using the word, pinyin and an English meaning. No tracing, model or stroke feedback before submission. | 3 of 4 |
| Character reading | Choose a marked character’s pronunciation in context, including tone. Pinyin knowledge affects the result. | 4 of 6 |
| Words and sentences | Complete sentences using appropriate words, measures and connectors. | 4 of 6 |
| Comprehension | Read short original passages and identify details, motives, implications or supporting evidence. | 4 of 6 |
| Optional listening | Hear a Mandarin passage, then answer in English. An adult may read the script aloud with the screen turned away. | 4 of 6 |

A set ends when its target has been met or can no longer be met. The overall literacy estimate requires comprehension and two other core areas at that level or above. The individual scores matter most when they disagree. A gap of two or more grades is flagged. Listening remains separate because the device voice, help reading aloud and English choices affect that result. Use the optional prompts to observe spontaneous speech and composition on paper. An adult can save independent, supported or developing observations separately.

These are home screening rules chosen for Mochi. The samples are small, and no MOE grade, percentile, PSLE score or statistical precision is implied. Check surprising pen results on paper. Even a recognisable character can be rejected for stroke order or placement. Use Form B to follow up Form A with different questions. Later attempts reuse material and are labelled accordingly. Close results merit confirmation with new schoolwork.

## Curriculum reference

We used the [Singapore MOE 2015 primary Chinese syllabus](https://www.moe.gov.sg/-/media/files/primary/chinese-primary-2015.pdf) and [standard 欢乐伙伴 character lists](https://www.moe.gov.sg/-/media/files/primary/2015characterlistprimarychinese.ashx) for a consistent P1–P6 sequence for upper-primary pupils in 2026. The [2024 syllabus](https://www.moe.gov.sg/-/media/files/primary/cl-syllabus-pri-2024.pdf) began with the 2024 P1 intake. Each reading and pen target records its grade and lesson number from the corresponding recognition or writing column. The language use, passage, listening and adult prompts are original practice tasks. Their year assignments reflect increasing language demands and require independent validation. Use the standard Chinese track when interpreting this screen.

## Storage and maintenance

Time on questions contributes to the existing daily Chinese clock. Assessment work is excluded from repetition counts, practice accuracy, coins, and cash points. A completed core check with sufficient evidence now starts daily work at the assessed level. P1 developing starts with P1 Unit 1. The change is applied once to existing results. Manual choices are preserved across restarts and same-level retests. Listening and oral observations alone will not change placement. Progress is saved after every submission. Configured family sync can merge up to eight completed records. Only the answer codes and observations are kept with the form and dates. No raw strokes, speech recordings, PINs, paper samples or unfinished answers are included. The existing learning JSON and configured Drive mirror include summaries and the latest item evidence under `chinese.placement`.

Keep completed form versions stable. If content changes, preserve the old replay rules and add a new data version. The off-screen handwriting adapter uses the pinned Hanzi Writer 3.7.3 stroke matcher. Test it when updating the writer. The shared classroom checks for the optional host module. Load the item bank, scoring code and UI before the classroom script. Cache all four module assets, including the shadow stylesheet, in the service worker.

Run `node family/level-test.cjs` from the repository root for item checks, simulated profiles, thresholds, history and merge tests. Those checks verify software behaviour only.


## Oral practice
Open Chinese → Oral. Choose a topic and question set. The opening two turns allow optional Pinyin. Read the unseen passage and answer the remaining questions without help. The app scores the listening choices. A parent can rate each spoken response separately. These short home tasks use narrated situations, not official examination videos.

On supported browsers, Record uses the microphone only after a tap and stops within 90 seconds. Recordings and transcripts are temporary. Download clips before leaving if you want a copy. Turn on **Transcribe Mandarin** only if comfortable with the browser speech service potentially sending voice to its provider. The switch starts off each time. Text may be inaccurate, especially with a child's voice, and is never used to grade pronunciation. No app upload of audio or transcripts. The local results and the review export contain only summary scores and participation information.

## Tone coach

The [tone coach](TONES.md) gives immediate, on-device feedback on one isolated Mandarin syllable at a time. It is separate from the adult-rated speaking check and does not change placement.
