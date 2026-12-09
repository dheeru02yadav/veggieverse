# VEGGIEVERSE — character & world style bible

Picked from the Odysseus style library (user request, 2026-12-08):
1. **Glossy Toy-Like Family CG** (main) — rounded appealing geometry, clean shiny surfaces, toy-shape clarity, big eyes; bright candy colour with glossy highlights. Avoid grit and realism.
2. **Soft Clay 3D** (surfaces & world) — puffy rounded shapes, smooth fingerprint-free surfaces, soft studio light with gentle shadows, objects caught mid-squash; pastel world colours (pink, mint, butter yellow, lilac) behind saturated characters.
3. **Kawaii** (faces) — round soft characters, blush cheeks, shiny eye highlights, bouncy squishy motion.

## Character rules (Odysseus character guide)
- **Silhouette first.** Fill the character in black: you must still know which vegetable it is and how it feels. Every cast member has a different silhouette: tall/thin (carrot, cucumber, chili), round (tomato, pea), squat/wide (pumpkin), lumpy (potato), bushy (broccoli, cauliflower), teardrop (onion, eggplant), blocky (pepper), leafy (spinach).
- **Shape language.** Circles = friendly (tomato, pea, pumpkin), squares = steady (pepper, potato), triangles = quick/spicy (carrot, chili). Repeat the main shape in the props.
- **Two colours + one accent** that no other character uses (e.g. Brock's glasses, Chilli's flame tuft, Cara's bandana).
- **A want and a flaw** drive the pose and idle (in the knowledge profiles' `personality`).
- No "same face on everyone": vary eye size and spacing, iris colour, brow shape, lashes, mouth width and cheeks.

## Materials
- Smooth, high-poly skins; detail normal map only as a faint micro-texture (detail ≤ 0.2 on glossy skins).
- Glossy veggies (tomato, pepper, eggplant, chili, cucumber): clearcoat 1, low clearcoat roughness, crisp specular highlights.
- Soft veggies (potato, pumpkin, cauliflower): matte clay-soft (roughness 0.6–0.8), sheen for velvet.
- Leaves: sheen + slightly translucent-feeling lighter vein colour.
- Every skin uses the kit's soft fresnel rim glow (`rim`, default 0.32): a velvety, "fluffy" edge.

## Faces, hands, legs (kit features — use them)
- Big glossy eyes with two highlights, blinking lids, arched animated brows, plump tapered lips with corner dimples, an open mouth with a lip rim and lip-sync while talking, blush cheeks.
- Four-finger cartoon hands (3 fingers + thumb) that curl into fists, spread to wave and relax in idle.
- Chunky two-tone sneakers with ankle cuffs; knees give with the breathing bob.
- Hair / fronds / leaves are springy (`hair` in the rig config, or `rig.addSpringy(obj)` / `springy: [...]`).

## Light & world
- Soft key from the upper front-right, warm fill, a cool rim from behind; contact shadows under feet.
- Backgrounds pastel and soft (cream, mint, butter, lilac, sky), with saturated characters on top.

## Motion
- Squash & stretch, anticipation, follow-through, overlap; nothing mechanical or perfectly symmetric.
- Each character has its own idle tempo and a signature action.
