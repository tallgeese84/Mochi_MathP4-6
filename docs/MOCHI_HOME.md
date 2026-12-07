# Mochi’s Home (v7.0.0)

Mochi’s Home is a 3D pet-care game in the spirit of a Tamagotchi, built for Euna. It replaces the earlier 3D room.

## How care works

Mochi has five needs, each shown as a soft bar: **Tummy**, **Energy**, **Fluffiness**, **Playfulness** and **Cuddles**.

| Care | How | Cost |
|---|---|---|
| Feed | Feed button or tap the bowl | Free |
| Brush | Brush button, then stroke his fur | Free |
| Play | Feather wand or yarn (free); box, laser dot, fish plush, cat tree (coins) | Free with starter toys |
| Nap | Nap button or tap his bed | Free |
| Cuddle | Tap or stroke Mochi | Free |
| Treats | Fish snack, milk, tuna, prawn | Coins |
| Wardrobe | Bow tie, specs, party hat, scarf, sunglasses, crown | Coins (same items and prices as before) |

When a need runs a little low, Mochi shows a gentle wish (“Wants to play…”). One wish at a time, never an alarm.

## The no-guilt promise

- Needs drift down only to a comfortable floor. Mochi is at worst “Cosy”, never sad, sick, hungry, lonely or gone.
- Time away is a nap: energy recovers, and he greets Euna when she comes back.
- Bond never decreases. It grows with care, up to a daily cap, so a long absence loses nothing and a long session cannot grind through every trick.
- A cat with no coins is still fully cared for.
- `tests/mochi-home-core.test.cjs` checks every message for guilt words and checks that no amount of time away goes below the floors.

## Bond, tricks and growing up

- **Bond** unlocks seven tricks: sit, high five (6), spin (14), roll over (26), wave (40), chase tail (58) and happy hop (80).
- **Four paw stamps** each day: a meal, a brush, playtime and cuddles. They reset each morning with no penalty.
- **Growing up** still comes from learning, as before. Mochi’s five stages, from tiny kitten to grown cat, follow the existing growth milestones.

## Mochi’s own life

He wanders, grooms, watches the window, naps in his bed (more often at night), sits in his box and climbs his cat tree when Euna has bought them. The room’s lighting follows the real clock: sunny day, golden evening, moonlit night with the lamp on. Up to three unlocked friends from the cat collection visit and can be petted.

## The garden (v7.15.0)

A door in the back wall of Mochi’s room opens onto a garden. Euna taps the door, or the **Garden** button above the room, and Mochi walks through it; the view fades softly and he steps out of his own house into the garden. **Home**, or his house door, brings him back.

- The garden has flower beds, stepping stones, a lantern, trees and hills, butterflies in the day and fireflies at night. It follows the same clock as the room.
- Mochi’s friends live in the cottage. They come out when Mochi arrives, wander and rest, and now and then go home for a while. Tapping the cottage makes Mochi knock, and anyone inside comes out. When Mochi goes back indoors, his friends follow him through the room door.
- In the garden Mochi sniffs flowers, sunbathes, watches butterflies, visits the cottage and naps on the grass in the daytime. At night he heads home to bed only when he is very tired.
- Feeding and **Nap** need the room: Mochi walks home first, then eats at his bowl or sleeps in his bed. Brushing, play, treats, tricks and the wardrobe work in either place.
- Nothing is saved about where Mochi is. Each visit to the room starts indoors.

## 3D models and credits

The cats, the cottage and the cat tree are based on three Creative Commons Attribution 4.0 models. The credits are shown in the app under the room (**3D model credits**) and listed with the changes made in `models/CREDITS.md`.

- **Every cat** (Mochi and all 99 friends) uses “Toon Cat FREE” by Omabuarts Studio. The mesh and skeleton were extracted once by `scripts/models/` into `mochi-toon-cat-data.js` (about 73 KB). `mochi-home-cat.js` poses the skeleton itself, so planted paws never slide, and paints each coat in a shader: tabby stripes, colour points, tortoiseshell patches, tuxedo whites, socks and bibs. Breeds differ in shape too (Maine Coon, tufted, fluffy, round and slender). Faces are painted as well: blinks, happy eyes, sleepy eyes and blushes.
- **The friends’ cottage** is “Cat House” by Roman_Nilikovskii (`models/cat-cottage.glb`, about 300 KB).
- **The cat tree** Euna can buy is “Cat house” by patrakeevasveta (`models/cat-tree.glb`, about 290 KB). Mochi climbs to its middle shelf.
- The two buildings load after the room first appears. Until then, or if a file cannot load, simple built-in shapes stand in. All three files are cached for offline use.

## What Mochi looks like

Mochi is a ginger tabby Maine Coon with green eyes, white socks, a cream bib and a blue collar with a bell. Since v7.15.0 he is a toon cat (see *3D models and credits*): a longer body, lynx-tipped ears and a plume of a tail mark him as a Maine Coon. Kumo, the Maine Coon friend, shares the build in brown. Each cat is one skinned mesh plus a few small extras, so three friends stay cheap to draw on a tablet. `tests/mochi-home-cat.test.cjs` checks the credits, breed features, coat patterns, painted faces, paws on the floor and the drawing budget.

## How Mochi moves

Mochi’s legs follow the floor rather than a clock. His gait cycle advances with the distance he actually covers, so a planted paw stays put while his body moves over it. He walks, trots or gallops depending on speed, eases in and out of motion, steps when turning on the spot, and crouches and wiggles before a pounce. Cats are solid to each other: each has a two-circle footprint, steers around other cats, and is gently pushed apart if they still touch, with friends yielding to Mochi. Since v7.15.0 the push treats each cat as a capsule joining its two circles, so a cat whose head is wedged against another’s side slides out sideways. The toon cat’s legs are short, so while walking the body sits a little lower, at the height its whole stride needs, and stays there (since v7.15.1), so every planted paw stays on the floor without the body bobbing. Since v7.15.2 the cats also rest on the floor rather than in it: each bone knows the outermost points of its fur, so a lying or sitting body is raised to the floor, the tail lies along it, folded elbows and knees clear it, and anything still touching is pressed flat in the shader. `tests/mochi-home-scene.test.cjs` measures paw slide and the gap between cats directly.

## Technical notes

- `mochi-home-core.js`: care rules (pure functions, unit-tested).
- `mochi-home-cat.js`: the toon cat for every cat (from `mochi-toon-cat-data.js`), poses, coats and accessories.
- `mochi-home-scene.js`: room, garden, doors, behaviour, toys, particles, input and render loop. Loaded on demand with the release version; cached offline with the two models in `models/` and `vendor/three-r180/GLTFLoader.js`.
- `mochi-home-ui.js` and `mochi-home.css`: controls around the room.
- `mochi-room.js`: the existing loader, now pointed at the new scene. It keeps picture mode, the WebGL fallback and retry, lighter Android graphics and the friend-count check.
- Saved data: a new `S.home` record (needs, bond, toys, routine, counters, sound setting). Family sync carries it with the newest copy, like coins.
- Full quality draws at up to 2× pixel density and steps down automatically if frames are slow. It runs at 60 fps while Euna is interacting and 30 fps when idle, and pauses when the room is hidden.
