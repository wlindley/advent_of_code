# `2017/day01/shared` — Inverse Captcha Domain & Ring Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode Canvas 2D ring visualizer for Advent of Code 2017 Day 1 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `parseDigitRing`, `evaluateCaptcha`, `traceCaptcha`, `NEXT_DIGIT_POLICY`, `HALFWAY_DIGIT_POLICY`, `InverseCaptchaSolver`, and frozen result/trace types. Contains zero React/DOM imports.
- `viz/CaptchaVisualizer.tsx` & `viz/CaptchaRingCanvas.tsx`: shared interactive circular digit-ring visualizer parameterized by `InverseCaptchaSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 48` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: frozen value types (`DigitMatch`, `CaptchaResult`, `CaptchaTraceFrame`) and `DEFAULT_MAX_TRACE_STEPS`.
- `parser.ts`: `parseDigitRing` trims raw input, validates `/^[0-9]+$/`, and returns a frozen `number[]`.
- `captcha.ts`: strategy policies (`NEXT_DIGIT_POLICY`, `HALFWAY_DIGIT_POLICY`), `evaluateCaptcha`, bounded `traceCaptcha` using `sampleTraceIndices`/`validateMaxSteps`, and `InverseCaptchaSolver`.
