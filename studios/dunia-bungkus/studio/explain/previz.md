# previz: storyboard keyframes from data

`node studio.mjs previz <storyboard.json> [out_dir] [--shots 1,4]`
Renders every shot, runs QA, writes `shot_NN.png`, `qa_report.json`, `storyboard_grid.jpg`.
Exit 1 if any check fails. Fix the DATA (positions, z, camera, view), never write drawing code
for one episode. If a problem needs new drawing, add it to `previz/` as a reusable part.

## File shape
```
{ "title", "subtitle", "look": "paper_diorama", "card_budget": 5,
  "cast": { "<id>": <appearance> },          # same shape as bible.json "appearance"
  "shots": [ { "title", "caption", "size": wide|medium|close|insert, "hero": "<cast id>",
               "look"?, "camera"?: {"zoom", "center": [x,y]}, "focus_z"?, "focus_on"?: "<item id>", "focus"?: false, "dof"?, "dof_span"?, "key"?: [x,y], "light"?: [dx,dy],
               "items": [ {"type", "z", ...params} ], "ui"?: [card] } ] }
```
World canvas is 1080 x 1920 (y down). Items draw in `z` order: bigger z = closer to camera.
Depth of field: the focus plane is `focus_z`, but the focal subject (the hero actor, or the item named by `focus_on`) is
ALWAYS in focus: a `focus_z` that is not within 14 below its z (above it, or far below it) is moved onto its z. Layers behind the plane get softer in steps (farther =
softer, `dof` is the strength, `dof_span` how deep the falloff goes), layers well in front of it (z > plane + 14, e.g.
grass and leaves) are soft too. A `"size": "close"` shot with a hero focuses on the hero by itself; `"focus": false`
turns depth of field off. Readable text must stay sharp: if it sits behind the hero, use `focus_on` or role "decor".
Lighting is corrected by the grade, not by you: glows are summed and capped, faces and calendars/letters/envelopes are
protected, and when a frame still washes out the glows are pulled back. Keep glow items small (`rx`/`ry` < ~450). The look adds atmosphere by itself: a warm side and a cool fall-off from the key (`shot.key`), soft sun shafts (`previz.rays` in the look, 0 at night), warm rim light on paper edges. Do not fake it with big glows.
Text written on paper (letter lines, envelope address, calendar month) is auto-wrapped and shrunk to fit its sheet.

## appearance (cast)
`body` elder|adult|kid · `skin` · `hair` {style sanggul|short|pigtails, color, accent}
`top` {style kebaya|shirt|uniform|kaos, color, accent} · `bottom` {style jarik|sarung|pants|skirt, color, accent}
`shoes` {color} · `headwear` {style cap|peci|caping, color, accent} · `accessory` [glasses, mailbag]

## actor item
`{"type":"actor","who","x","foot","s","view","facing","arms","expr","look","seated","sit_on","targets","leg_targets","hand_poses","hold","head_drop","ground","allow_face_crop"}`
- seated ALWAYS needs a seat: `"seated": true, "sit_on": "@<seat id>"` (chair, rattan_chair, bicycle) or `"sit_on": "floor"`.
  With a chair, x/foot come from the chair (hip on the seat, feet on its floor); the chair turns with the
  sitter (view/facing) and is drawn around her (backrest behind, armrests in front). Seat z < actor z.
- view: front | 3q | side | back ; facing: 1 (screen right) | -1
- arms: down hold offer wave point write cover_face reach hip lap, or {"L":..,"R":..} (L/R = screen side)
- expr: neutral smile happy sad hope surprised longing ; look: -1..1 eye direction
- targets: {"L":[x,y] | "@itemId.anchor"} hands by IK ; leg_targets: {"near": ...} (pedals)
- hold: {"item": {<prop>}, "hands": both|L|R, "at"?: [x,y]} — hands grip the prop's side edges automatically;
  one hand grips the near end and uses the arm on the prop's side; default "at" is waist height (elbows hang)
- hand_poses: open rest grip point wave fist

## honest_shadow item (the shadow tells what the face hides)
`{"type":"honest_shadow","who","x","foot","s","pose":{view,facing,arms,head_drop,expr},"scale","offset":[dx],"strength","soft"}`
Put it at a lower z than the actor (after the wall_room), on a light wall, light from the side. The shadow is
anchored: it runs from the feet across the floor to the wall base (wall_room floor_y) and climbs the wall.
A gesture reads best in a "side" pose (a hand to the face disappears inside a front silhouette).

## props (params)
sky{top,low,horizon} sun{x,y,r} moon{x,y,r} cloud{x,y,s} hills{base,layers[[y,amp,freq,phase,color,h]],x0,x1}
ground{y,color} road{y_far,y_near} mist{x0,y0,x1,y1,amount} glow{x,y,rx,ry,strength,color}
wall_room{floor_y,wall,stripe,dado,floor,stripes} window{x,y,w,h,night} house{x,base,w,h,wall,roof,lit}
fence{x0,x1,base,h,gate} tree{x,base,s,leaf,fruit,seed} table{y,color} side_table{x0,x1,top,base}
chair{id,x,seat_y,s,style rattan|wood,arms,view,facing} (anchors: seat floor; rattan_chair = rattan chair) photo_frame{x,y,w,h,toga} clock{x,y,r,time} calendar{x,y,month,marked}
radio{x,y} tea_glass{x,base} lamp_teplok{x,base,s,lit} mailbox{x,base,s,flag_up} mailbox_inside{}
mailbox_inside{color,slot[x0,x1]} spider_web{x,y,r,start} dry_leaf{x,y,s,rot} (web/leaf clip to the set interior) bicycle{id,x,ground,s,facing} (anchors: seat bar pedal crank)
envelope{x,y,w,h,rot,to,text_role read|decor} (the address is texture, not readable, when the envelope is under ~200 px high: make it bigger to have it read) letter{box[x0,y0,x1,y1],lines[],size,line_h,tilt,seal}
letter_stack{x,base,count,w,labels} open_box{box} tin{x,rim_y,rx,color,band,motif,lid,lid_side,contents[]}
rantang{x,rim_y,rx,contents[]} kotak_bekal{x,rim_y,rx,contents[]} (containers, like tin) gear{x,y,r,teeth,color} alarm_clock{x,y,s,time}
phone{x,y,s,rot,cracked,lit} sandal{x,y,s,color,worn} money{x,y,w,h,kind} kresek{x,y,s} awning{x0,x1,y,h,color} kite{x,y,s,color}
`tin.contents` are items in the tin's own frame: x -500..500 across the rim, y 0 = back rim, up is negative.

## ui card (max `card_budget` per video, default 5)
`{"parts": [[text, bold|italic|accent_bold|accent_italic|hand, size]], "y": 140..1400, "rot"}`
Cards are drawn after grading (lights never wash them) and auto-shrink to fit the safe width.

## QA codes and what to change
LOOK_LUMA (fail on p50) shot too dark/bright for its look -> other look or set colours
TEXT_LEGIBLE text contrast too low -> move glow/light, darker ink, text_role decor if it is texture
TEXT_COVERED / FACE_OCCLUDED something with higher z covers it -> lower that z or move it
FACE_CLIPPED face cut by frame -> reframe, or allow_face_crop on a deliberate crop
UI_SAFE_ZONE / UI_OVER_FACE / UI_OVER_HEAD (hair, bun, hat count) -> move the card y or camera.center
SEATED_NO_SEAT -> add a chair item with an id and "sit_on": "@id" (or "floor")
HAND_HIDDEN grip hand/forearm hidden behind the held prop -> drop "at" (waist default) or smaller item w/h
[SEAT_Z] seat drawn in front of its sitter -> seat z lower than the actor
HERO_SIZE -> camera.zoom up or bigger s ; CONTAINER_FILL -> author tin contents wider/taller
HONEST_SHADOW too faint -> strength up, lighter wall ; HOLD_OUT_OF_REACH -> actor closer to the prop
FOCUS_MISS hero face or readable text blurred / whole frame soft -> focus_z <= subject z, focus_on, or "focus": false
LOOK_OVEREXPOSED burnt-out frame, washed face or a frame-wide glow wash -> smaller/weaker glow items, one glow per area
TEXT_OVERFLOW writing runs past its paper -> shorter text, bigger paper (w/h or box), smaller size
UI_TEXT_TOO_LONG card text shrank below 60% to fit -> shorter text or two cards
UI_CARD_BUDGET / VIEW_MONOTONY (>60% front) / SIZE_VARIETY (<3 sizes) / LOOP (last shot unlike first)

## Motion (used by the video, ignored by `previz` stills)
Same shot data, plus: `camera_to` {zoom,center,ease,t0,t1} (move from `camera` to this over the shot) ·
`handheld` px (default 2, 0 = locked) · `idle` (breathing, default on) · per item `tween`
[{prop,to,from?,t0,t1,ease}] (t0/t1 = 0..1 of the shot; any numeric key: x, foot, s ...) · per item `keys`
[{t,set:{expr:"sad",arms:"up"}}] (discrete change from t on). Eases: linear in out inout soft.
The mouth opens ONLY while a word tagged with that character's own speaker id is spoken (narrator never
moves a mouth). `mouth` (0..1) can be set by hand on an actor to test an open mouth in a still.
Motion v2 (the video, see `previz/motion.py`): `frame {on,size,shift}` (auto framing), `move` (push_in, pull_out, pan_l, pan_r, rise, drop, drift, track, orbit, whip), `camera_path`, `frame_to`, `locked`, `motes`, transitions `zoom_through|slide_l|slide_r|whip_l` (+ `transition_center`). Characters breathe and gesture while they speak; clouds, trees and glows move by themselves. The stills (`previz`) render the camera at the middle of the move.
Full storyboard rules for an episode: `node studio.mjs explain storyboard`.
