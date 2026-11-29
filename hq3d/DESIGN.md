# Creative HQ: design sheet

**Decision receipt:** Stroked Toon · hybrid sourcing · narrative · requested inspection (clickable agent cards) + minimal camera controls.
- Look (user's answer): "Stroked Toon (closest to realistic)". Preset `stroked-toon`, renderer: Three.js r170 MeshToonMaterial (4-step ramp) + OutlineEffect, from the diorama skill template.
- Sourcing (user's answer): "Hybrid (Recommended)". `hybrid`.

## Premise
A branded office runs a social-media content pipeline: each specialist works at their desk, walks the work to the next office, takes a coffee break in the kitchen and returns. Maria (CEO) checks in with Jonel. Three cats and Truffle the piglet wander.

## Layout (plan units, 60 per metre)
Footprint 1880 x 1040 (31.3 x 17.3 m). 12 private offices (6 north, 6 south, 4.3 x 3.7 m) on a hallway ring; kitchen (west centre), lounge (east centre), Maria's olive suite east of the right hallway. See `src/layout.js`.

## Cast
15 people (Kenney Mini Characters with idle/walk/sit/emote clips), 3 cats, 1 pig, 10 fish. Mapping in `src/layout.js` (MODEL).

## Systems / beats
The run loop in `src/main.js` (`loop`): line at desk → walk to next office → handoff line → coffee break → back to desk. Two client runs alternate; production mode switches Marco / Nova / Remy.

## UI
Uses the page's existing HQ card, steps list, team chat and camera buttons. No educational dock.

## QA notes
- Renders in ~6.5 ms per frame on desktop; 167 draw calls after static batching.
- `window.__hq.advance(ms)` steps the simulation for automated checks.
- Checked: desktop overview, close-ups, kitchen, walking/handoff/coffee break, click-to-card, phone close-up, CSP headers (no violations).
