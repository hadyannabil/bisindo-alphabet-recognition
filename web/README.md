# Signara • BISINDO alphabet recognition

[Try the demo](https://signara-bisindo.vercel.app/#deteksi) · [Explore the alphabet](https://signara-bisindo.vercel.app/#alfabet) · [Python training project](https://github.com/hadyannabil/bisindo-alphabet-recognition)

Signara recognizes 26 static letter poses in Indonesian Sign Language (BISINDO). A user can confirm a letter, edit the text and complete a word from an Indonesian prefix dictionary. The web app runs the model on the user's device.

## Try it in 30 seconds

1. Open **Deteksi**. Choose sample A and confirm it to finish the prefilled word SAYA.
2. Clear the text with **Bersihkan**. Select and confirm T, A, L and I in turn to spell TALI. The counter shows how many of the 300 trees voted for each predicted letter.
3. To try a live pose, choose **Aktifkan kamera**. Frame both hands clearly. Hold the pose until the indicator reads **Stabil**, then press Enter or use the confirmation button.

The six curated examples use pre-extracted 3D landmarks. The browser computes the features and classifies each selection. Manual confirmation is available for every example. The webcam path also runs the detector and requires stable predictions. Camera frames stay in the browser. No inference server or account is required by the app.

## How the model works

1. **Detect.** MediaPipe finds up to two hands and returns 21 landmarks per hand. Frame preprocessing preserves aspect ratio and limits the longest side to 640 px. Only the preview is mirrored.
2. **Encode.** Sort hands by wrist position. Normalize x and y in a shared bounding box to preserve relative placement and measure z from each wrist. Two 63-value slots and two presence flags give 128 features.
3. **Classify.** A 300-tree scikit-learn Random Forest was converted to a compact binary representation. Every leaf in this model has a single class. The vote share describes agreement between trees, not calibrated accuracy.
4. **Stabilize.** Webcam recognition resets below a 42% vote share or when hands disappear. Six matching predictions in the last nine, including the newest prediction, establish stability. Auto-confirm waits 700 ms. Release the pose for at least 500 ms before repeating the same letter.

## Evaluation

The Python training split contained 3,011 images. Landmark extraction succeeded for 2,419 training images. The following numbers are from the [original Python validation run](https://github.com/hadyannabil/bisindo-alphabet-recognition/blob/main/models/metrics.json).

| Validation stage | Correct or detected / denominator | Result |
| --- | ---: | ---: |
| Hands detected | 797 / 1,001 | 79.62% |
| Correct letter when hands were detected | 602 / 797 | 75.53% |
| Correct letter across all images | 602 / 1,001 | 60.14% |

Of 399 unsuccessful cases, 204 failed during detection and 195 during classification. This split motivates measuring both stages and testing camera conditions before retraining. Neither the six examples nor automated checks establish live webcam accuracy.

## Run locally

Use Node.js 24 LTS and npm. From the directory containing package.json, run the following commands.

```sh
npm ci
npm test
npm run dev
```

Open the localhost URL printed by Vite. Camera access requires HTTPS or localhost. Use a separate browser tab if an embedded preview blocks access. To build a static release, run `npm run build` and serve `dist/` at the domain root. `npm run preview` serves the production bundle locally.

## Code map

| File | Responsibility |
| --- | --- |
| src/main.tsx, src/style.css | Responsive pages and hash navigation |
| src/Detection.tsx, src/useCamera.ts | Camera lifecycle, confirmation, suggestions and editing |
| src/vision.ts, src/cpu.ts | MediaPipe and the LiteRT fallback for environments without WebGL 2 |
| src/forest.ts | Feature extraction, tree traversal and temporal voting |
| src/Skeleton.tsx | Demo visualization and inference from sample landmarks |
| public/alfabet/ | Monochrome SVG hand illustrations for A–Z, including enlarged and thumbnail views |
| tests/forest.test.mjs | Geometry, voting, model parity, sample and diagram checks |

The camera runtime is loaded on demand. Vite copies WebAssembly assets from npm packages into public/wasm. The CPU fallback reads two TFLite models from the bundled version of hand.bin and uses a separate crop implementation. Replacing that bundle requires checking its model offsets and detector behavior.

## Scope and credits

This is a portfolio extension of a Universitas Brawijaya Computer Vision team project. Hadyan Nabil Sri Kaloko worked across preprocessing, feature engineering, model training and evaluation, and application development. The original project report was co-authored with Ammara Faheema Ghania.

- Dataset reference — S. A. Sanjaya (2024), [BISINDO Indonesian Sign Language: Alphabet Image Data](https://doi.org/10.17632/ywnjpbcz8m.1). This package excludes the original dataset photos.
- The camera-free A example uses a generated illustrative photo. Other demonstration inputs are precomputed landmark examples. The alphabet guide uses manually drawn vector diagrams based on the supplied BISINDO chart. Live video retains its original color, with landmarks drawn on a transparent canvas. Regional forms may vary. Review with BISINDO signers is pending.
- The project covers static alphabet poses. It does not interpret continuous signing. Lighting, occlusion, signer variation and device speed can affect the result.
- Stack — React, TypeScript, Vite, MediaPipe, LiteRT, scikit-learn, Inter and Lucide. The Python project supplies the trained classifier, hand landmarker and vocabulary.
