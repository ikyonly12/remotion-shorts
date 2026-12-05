# tempo — ONE rhythm per story (narrator, camera, characters, cuts, music)

Every arc declares a `genre` (haru, hangat, lucu, konyol, tegang). Each shot gets a PACE: the narrator's delivery speed
for that shot's lines (genre blended with each beat's `emotion`, `library/voices/delivery.json`): 0.86 = slow, calm, deep
... 1.14 = fast and bright. The same number drives everything else (`library/tempo.json`, gate `tempo`), so a story never
pulls against itself:

| aspect | slow (sad, touching) | fast (funny, silly) |
|---|---|---|
| narrator | slow, calm, deep | quick, bright |
| camera move (`camera_to`) | <= 0.05 zoom/s, <= 45 px/s, eases inout/soft/out | <= 0.28 zoom/s, <= 240 px/s, eases out/inout/linear/in |
| handheld | default 1 px, max 2 | default 3 px, max 8 |
| characters (tween x/foot/y) | <= 90 px/s | <= 480 px/s |
| breathing (idle) | slower, smaller | faster, bigger |
| shot length | 1.6-6.5 s, mean 2.6-3.6 s (haru) | 1.0-3.6 s, mean 1.8-2.8 s (lucu/konyol) |
| dissolve / paper_wipe | 12-20 frames | 6-10 frames |
| music-box | bpm x0.9, only calm/sad moods | bpm x1.15, only happy/excited moods |
| faces | no happy face on a sad line | no sad face on a happy line |

Slow does NOT mean still: `min_zoom`/`min_pan` in tempo.json are the least a shot's camera may travel (`T_CAM_STATIC`), and every shot with a character is framed by the system (`frame`, `T_FRAMING_BY_HAND`). Moves, framing, transitions and the living world are described in `explain storyboard` (Motion v2).

Between the anchors the limits are interpolated, so a sad line inside a funny story is a little gentler and an excited
line inside a sad story a little livelier. Defaults are applied by the system (handheld, camera ease, breathing, transition
length, music bpm): omit them in the storyboard and it already matches. If you set something yourself, `shots` and
`compile` refuse it when it contradicts the tempo (`T_CAM_ZOOM_FAST`, `T_CAM_PAN_FAST`, `T_ACTOR_FAST`, `T_EASE`,
`T_HANDHELD`, `T_SHOT_TOO_LONG`, `T_SHOT_TOO_SHORT`, `T_MEAN_SHOT`, `T_TRANSITION`, `T_MUSIC_MOOD`, `T_EXPR_AGAINST`);
read the FIX line. A deliberate clash (a smile hiding sadness, the honest-shadow idea) is allowed with `"contrast": true`
on that shot. Change numbers only in `library/tempo.json` / `delivery.json`, never per episode.
