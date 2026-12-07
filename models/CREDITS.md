# 3D model credits

Mochi's home uses three models shared under the Creative Commons Attribution 4.0 licence
(http://creativecommons.org/licenses/by/4.0/). The same credits are shown in the app, under the room.

| File | Original work | Author | Changes made for Mochi |
| --- | --- | --- | --- |
| `mochi-toon-cat-data.js` (every cat) | "Toon Cat FREE" (https://sketchfab.com/3d-models/toon-cat-free-b2bd1ee7858444bda366110a2d960386) | Omabuarts Studio (https://sketchfab.com/omabuarts) | Mesh and skeleton kept; re-rigged with our own poses and walking, coat patterns painted in a shader, shapes adjusted per breed, compressed into a JavaScript module. |
| `models/cat-cottage.glb` (the friends' cottage in the garden) | "Cat House" (https://sketchfab.com/3d-models/cat-house-3ccdeded08134525acfa5b59a734a6d3) | Roman_Nilikovskii (https://sketchfab.com/Roman_Nilikovskii) | Texture resized to 1024 px JPEG, geometry quantised, lit like the rest of the garden. |
| `models/cat-tree.glb` (the cat tree in Mochi's room) | "Cat house" (https://sketchfab.com/3d-models/cat-house-d85de5a3b4274ed5850b909e13b99c5b) | patrakeevasveta (https://sketchfab.com/patrakeevasveta) | Textures resized (colour 1024 px, normal 512 px), metal/roughness map removed, geometry quantised. |

## Rebuilding

The build scripts in `scripts/models/` need a few packages that the app itself does not use:

```sh
npm i --no-save three@0.180.0 @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 sharp
node scripts/models/toon-cat-bind.mjs path/to/toon_cat_free/scene.gltf /tmp/cat-bind.json
node scripts/models/build-toon-cat.mjs /tmp/cat-bind.json mochi-toon-cat-data.js
node scripts/models/optimize-houses.mjs path/to/cat_house/scene.gltf path/to/cat_house_1/scene.gltf models
```
