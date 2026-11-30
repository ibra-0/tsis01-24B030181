---
id: 7
date: 2026-11-29
tool: OpenAI ImageGen through Codex Desktop
model: ImageGen (exact model ID not exposed)
stage: implementation
---
## Prompt summary

Generate an original non-photographic-evidence asset for the benchmark artwork.

## Exact prompt

````text
Use case: stylized-concept. Asset: a wide editorial cover photograph for an interactive software-engineering portfolio, 4:3 landscape framing. One sculptural impossible loop made of stacked clear, smoked-violet acrylic and finely ribbed brushed aluminum, like a mechanical optical component folded into a continuous loop. A small electric lime caustic cuts through the violet layers, with a warm amber reflection on one edge. The abstract object floats just above a deep plum seamless studio surface. Hard flash reflections, soft realistic contact shadow and an understated analog film grain. Center the sculptural object near the upper-middle with breathing room at every edge and leave the bottom fifth darker and quiet so webpage controls can overlap later. The image must read as tactile original product photography and as an abstract art object. No people, no computer screens, no supposed GPU or technical diagram, no font or visible text, no UI panels, no logo, no watermark, no other props.
````

## Complete response

![Original ImageGen response](../docs/evidence/imagegen-original.png)

ImageGen returned this image as the response.

## Output used

The resized WebP is the optional-motion cover used on all three pages.

## Problems found

The original PNG was larger than a first-screen illustration needs to be.

## Changes made

Optimized it into a 1216 × 912 WebP and added localized descriptions.

## Verification sources

[Original output](../docs/evidence/imagegen-original.png), [deployed asset](../src/assets/optical-loop.webp), and T-01–T-03, T-09.
