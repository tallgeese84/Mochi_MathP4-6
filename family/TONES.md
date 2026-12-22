# Tone coach

Open **Tone coach** on Today or in Chinese → Oral. The first round has eight everyday characters. **Four tones of ma** keeps the syllable constant. **After school** practises the sounds in a familiar conversation. Each trial is one isolated syllable. Tap Listen, tap Record and say the sound once. The microphone stops automatically after about three seconds. Next and Finish are always optional.

The green curve is a native recording. Purple shows the learner’s attempt. Both use the same vertical units relative to each voice’s own mean pitch and a common horizontal scale for the duration of the syllable. Compare movement and shape. An apparent mismatch plays the reference again and gives one specific cue. The learner can replay or retry. An unclear attempt is unscored. A round counts the first clear attempt on each card separately from repeat attempts. The next daily mix prioritises unresolved cards and includes each tone twice.

## What the result means

The model estimates one of four pitch patterns in an isolated syllable. It cannot establish the word, consonants, vowel, meaning, native accent or absolute pitch register. Humming a matching shape can pass. Soft, low third tones without a clear rise, very short syllables, nearby voices and noisy rooms are challenging. It does not score connected speech, tone sandhi or neutral tones. Keep full-sentence oral practice and adult ratings separate. These results never change placement or rewards.

## Data and runtime

Microphone input starts with a tap. The app captures PCM with an AudioWorklet or a legacy Web Audio fallback. The track stops before analysis. A worker resamples to 16 kHz and runs the bundled SwiftF0 network via ONNX Runtime Web. The browser fetches static assets from the app’s own origin. The model and runtime download on first use (about 4.8 MB) and are eligible for offline caching. No speech recognition service, API key or server inference is involved in this exercise. The separate, opt-in transcription feature in longer oral checks may use the browser’s online service.

The latest attempt is in memory for playback and is released on replacement, moving on or exit. Navigation, hiding, pausing and cancellation stop capture. The local word history holds counters, dates and a review flag. The existing review export includes up to 35 days of aggregate counts by tone under `chinese.tonePractice`. Neither clips nor pitch traces are written to pupil state, backups or reports.

## Model and checks

SwiftF0 estimates fundamental frequency and pitch confidence every 16 milliseconds. The app gates weak frames, corrects octave jumps, smooths voiced intervals and samples 21 points in relative semitones. A separate small neural classifier uses 12 features, 12 tanh units and four outputs. It receives no prompt, answer or transcript. The classifier can abstain on close decisions, conflicting shapes or poor signal quality. Pitch confidence and class separation are internal signals, never a percentage grade.

The classifier used 96 isolated Audio-CMN contours with timing and pitch augmentation plus generated pitch patterns. To reproduce the weights, run `OPENBLAS_NUM_THREADS=1 python scripts/tones/fit.py` with NumPy 2.3.5 and scikit-learn 1.8.0 from a scratch copy. The resulting weights.json contains the matrices and biases in tone-core.js order. The training file keys name the original clips, e.g. cw-ma1 corresponds to cmn-ma1.mp3. These are public reference contours.

A final check used 80 additional isolated, labelled clips. The test covered bo, fen, ke, mang, pan, quan, sao, wang, yuan and zhi, in all four tones from two sources. Decoded mono floating-point audio was resampled to 16 kHz with ffmpeg and scaled to 0.8 peak before inference. The model matched 40/40 from HanziGuru and 37/40 from Tone Perfect FV1. It abstained on ke4, mang3 and zhi3. No wrong labels were returned on this small test. Other clips from the same sources informed development. Earlier trials included misclassifications. These are clean recording checks and do not establish performance on new speakers, children, free speech or a particular tablet.

Run `node --test tests/chinese-tone.test.cjs` for offline model, input, scoring and privacy tests. On a tablet check the microphone permission flow, playback, volume, a wrong tone, retry and exit.

## Credits

- SwiftF0 by Lars Nieradzik. [Model](https://github.com/lars76/swift-f0/tree/9495fd31a532c28aa799fb24b93df77dd8bd7d31), MIT. The unmodified ONNX model and the compact ONNX Runtime Web v1.29.0 build come from the [SwiftF0 browser demo](https://github.com/swift-f0/swift-f0.github.io/tree/1ffc621afa141bc6a14a3677bddf38896b43e309/src). The model is byte-identical to the upstream release checked. See vendor/swift-f0/LICENSE and vendor/swift-f0/ort/LICENSE.txt and ThirdPartyNotices.txt.
- [Audio-CMN](https://github.com/hugolpz/audio-cmn/tree/3b48e380c5eb5d23c1d3d815d52c182a812c81c8/64k/syllabs) (CC BY-SA 4.0, 2015), Chen Wang, Hugo Pierre Lopez. The 60 selected MP3 clips in tone-voices.js are unmodified and encoded in base64. Each original filename is cmn-{id}.mp3. The original recordings, derived pitch curves, training contours and fitted tone weights are provided under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Evaluation only, no audio redistributed. [HanziGuru Pinyin Audio](https://github.com/hanziguru/pinyin-audio), and Catherine Ryu, Mandarin Tone Perception & Production Team, and Michigan State University Libraries, [Tone Perfect, Multimodal Database for Mandarin Chinese](https://tone.lib.msu.edu/), accessed 22 December 2026 through the cglangs/toneapp and jacqueline-1929/mandarin_tone_trainer public collections.
