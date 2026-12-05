---
id: 8
date: 2026-12-05
tool: OpenAI ImageGen through Codex Desktop
stage: implementation
---

## Request

The student provided their own photograph and asked for a polished portrait for the portfolio. They shared the Lando Norris, Rinat Seif, and Jon Saxton websites as layout and interaction references.

## Exact prompt

```text
Use case: identity-preserve. Edit the supplied selfie into a photorealistic editorial portrait for the first screen of the person's engineering portfolio. The attached selfie is the only identity and pose reference. Keep the same recognizable face, age, direct gaze, relaxed expression, eye shapes and spacing, nose, lips, jaw, facial hair pattern, and natural skin texture. Change the baseball cap and hoodie to a softly tailored charcoal blazer over a light ivory crew-neck shirt, with no tie or accessories. Remove the cap and give the existing dark, straight hair a natural short shape consistent with the visible fringe. Render a realistic head-and-shoulders crop with both shoulders and room above the hair, centered enough to be cropped from a near-square frame. Use a matte pale lilac-gray studio background with a low-contrast light patch, soft daylight from camera left, and natural warm skin tones. Keep the face recognizable and free of beauty retouching, with no logos, text, border, other people, props, artificial glow, or visual interface. Deliver just the portrait with an opaque background.
```

## Output used

ImageGen returned a studio portrait with a charcoal blazer and soft lilac-gray lighting. The portrait was resized to 1040 × 1040 pixels and encoded as WebP for the three versions of the home page. The student retains the source photograph privately.

[Portfolio portrait](../src/assets/ibrakhim-portrait.webp), [reference review](../research/review.md)
