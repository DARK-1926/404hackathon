---
name: 3d-pipeline
description: Use when adding a 3D model or scene to a website, exporting from Blender, using Spline, generating 3D assets with AI (Meshy, Tripo), optimising GLB/glTF files, or loading models with Three.js or React Three Fiber.
---

# 3D pipeline for the web

Deciding *what* 3D to build (which scene, pattern, camera) is the `3d-worlds` skill; this one covers
models and files: sourcing, Blender, export, optimisation, loading.

## Choose the source
| Source | Use when | Watch out for |
|---|---|---|
| **Blender** (free) | You want a unique, art-directed object | Learning curve; keep it simple (one hero object) |
| **Spline** | Fast interactive scenes, designer-friendly | Runtime is heavy; export to glTF if performance matters |
| **AI generation** (Meshy, Tripo) | You need a model in minutes | Free tiers are small (roughly 100-300 credits/month) and free outputs are reportedly public under CC BY 4.0, so credit the source and check licence terms |
| **Poly Haven / Sketchfab (CC0/CC-BY)** | Generic props, HDRIs | Credit the author when required |
| **Procedural (Three.js geometry + shaders)** | Abstract hero visuals | No asset pipeline needed; often the fastest |

## Claude driving Blender (`blender` MCP, if connected)
With Blender open and the add-on connected, Claude can inspect the scene, create and edit objects
and materials, and run Python in Blender. Workflow:
1. Describe the object from the design brief (silhouette, material, mood). Build it in small steps,
   checking the scene info (and a viewport screenshot, if the server provides one) after each step.
2. Keep it simple: one strong hero object beats a detailed scene. Low poly plus good materials and
   HDRI lighting.
3. Export to GLB with the checklist below, then optimise.
The server can run arbitrary Python in Blender: only use it on your own files, and save before
large operations.

## Blender export checklist
- One object, centred at the origin, real-world scale, transforms applied (Ctrl+A).
- Under about 100k triangles for a hero object; textures at 1K-2K.
- Bake complex materials to textures; glTF supports Principled BSDF basics only.
- File > Export > glTF 2.0, format **glTF Binary (.glb)**, +Y Up, include selected objects,
  apply modifiers, include animations if used. Leave compression off here (do it in the next step).

## Optimise (often 5-20x smaller)
```bash
npx @gltf-transform/cli optimize in.glb public/model.glb --compress meshopt --texture-compress webp
```
Check the flags with `npx @gltf-transform/cli optimize --help`. Use `--compress draco` instead if
you prefer Draco. Target under about 2-3 MB for a landing-page hero.

## Load in Three.js
```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const gltf = await loader.loadAsync('/model.glb');
scene.add(gltf.scene);
```
For Draco files: `DRACOLoader` from `three/addons/loaders/DRACOLoader.js` with
`setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/')`.

React: React Three Fiber + drei (`useGLTF`). Use `npx gltfjsx model.glb` to generate a component.

## Make it feel premium
- Lighting from an HDRI environment map (Poly Haven) beats manual lights.
- Subtle motion tied to scroll or cursor (see `motion-recipes` recipe 6), not constant spinning.
- A loading state that is part of the design (progress counter, type animation), never a spinner.
- Fallback image for low-end devices and when WebGL is unavailable.
