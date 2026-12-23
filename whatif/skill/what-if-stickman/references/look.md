# The look

## Two tones and a line

Every solid thing is painted the same way: lit colour, shade colour, a hard border between them, an ink line around.
No gradients on bodies, no specular plastic, no soft ambient occlusion.

```glsl
// fragment: N = world normal, S = direction to the sun, shadow = 0..1 from the shadow map
float lit = step(0.12, dot(N, S)) * step(0.5, shadow);
gl_FragColor = vec4(mix(uShade, uLight, lit), 1.0);
```

```glsl
// the line: draw the mesh a second time, back faces only, pushed out along a smoothed normal, plain ink
vec4 c = projectionMatrix * viewMatrix * vec4(p, 1.0);
float px = width * projectionMatrix[1][1] / c.w * screenHeight * 0.5;            // how wide it would be on screen
p += normal * width * clamp(px, 1.2, 6.0) / px;
```

- Smooth the normals used for the line (average them over vertices at the same place), or hard edges tear it open.
- Everything solid gets the line, props and weapons too. One object without it looks pasted in.
- Clean up where two parts meet (neck and collar, sleeve and arm): a shadow or a line that flickers there is a
  surface lying inside another one; cut the hidden part away.
- Shade is a colour, not black: lavender for white things, blue-violet for stone, dark wine for red cloth.
- The hero gets his own light: the scene's sun turned about a third of the way towards the camera, so his face is
  never in dead shade.

## The place

- **One main colour per scene.** Evening orange, night blue, rain grey-green. Most coloured pixels should sit in one
  sixth of the colour wheel; the hero's shirt is the exception.
- Something real in the foreground, the action in the middle, at least two paler layers behind. A tinted haze starts
  behind the heroes.
- Painted surfaces: brick, planks, stones and tiles each get their own size and tone, with dark gaps. Grass is
  thousands of separate bent blades, dark at the root, light at the tip, with a wind that crosses the field.
- Water is a drawn surface, not stripes. A waterfall: three layers sliding at different speeds, each made of long torn
  tongues of uneven width (5 cm to 1 m) that split and join; two blues close to each other and white only on the lips,
  in breaks and at the bottom, where a wall of foam puffs and mist hides the seam. A pool: broken rings around what
  stands in it. Equal vertical bars read as a barcode.
- Any repeated thing (bars, bricks, planks) that crosses the whole frame behind the hero must be quieter than he is.
- Clouds have a lit top and a shaded base with crisp edges. Hills are flat silhouettes.
- Scale needs witnesses: a house, trees, a crowd, a person next to the giant's foot.
- Dark scenes are allowed to be dark (half of the pixels), but the ball head stays white and is the brightest thing.

## Crisp

No blur on anything near. No depth of field, film grain or lens flare. Draw at full size with 4× multisampling, and
average 2–4 slightly shifted passes on the final frames. The only smear in the film is the background behind a flying
weapon, and it is made of strokes (`action.md`).

## Numbers belong to the world

A weight is written on the weight. Days left are a board on the wall. Speed is a sign in the grass. Letters thick,
condensed, all capitals, two colours at most. No floating text panels.
