# Continuity rules (engine-independent, checked on the board / scene graph)

Each rule: CODE, what it checks, the failure it prevents, and the FIX line a gate should print.
A gate reads data (cast per shot, props, time, place, camera aim), never pixels, so it works for any renderer
and for a model that cannot see images.

| CODE | check | failure it prevents | FIX line |
|---|---|---|---|
| CONT_CAST_ON_SCREEN | every character that speaks OR is named in the narration of a beat is drawn in a shot of that beat, or the shot declares `off_screen: [{who, why}]` | a character the story is about vanishes (a rider's bike passes with nobody on it) | draw `<who>` in shot N, or declare off_screen with a reason |
| CONT_VEHICLE_RIDER | a vehicle that moves/leaves has its rider (seated actor) whenever the script says someone rides it | empty bicycle/motorbike | seat `<who>` on the vehicle or remove the vehicle |
| CONT_CAST_CAP | at most N characters per shot (style sets N) and the same character never appears twice in a shot | crowded or duplicated cast | remove or split into two shots |
| CONT_SCENE_TIME | within one place, time of day (light/sky/clock/window) only moves forward; a jump needs a time transition or card | day/night flicker between shots of one scene | add a transition, or use the same time |
| CONT_PROP_STATE | a prop keeps its state (full/empty, open/closed, in hand/on table, flag up/down, torn/whole) between shots until a declared event changes it | a letter appears and disappears, a box is open then closed | declare the event (`events: [{at, prop, to}]`) or keep the state |
| CONT_COSTUME | a character's outfit and accessories are identical in every shot of an episode unless a costume change is declared | outfit drifts | declare `costume:` change with a reason |
| CONT_SCREEN_DIR | a travelling character keeps screen direction across consecutive shots of the same place (leaves right, arrives from left); eyelines face the person they address | characters seem to walk back, conversations look at nothing | flip facing or add a neutral shot |
| CONT_GEOGRAPHY | fixed landmarks (house, gate, mailbox, tree) keep their relative left/right and distance in every shot of a place | the world rearranges itself | reuse the place's anchor layout |
| CONT_PLACE_CHANGE | a change of place/subject uses a transition built for it (dissolve, portal, push-through); a hard cut only for same subject, new size/angle with camera moving | jarring jump cuts | set `transition` |
| CONT_SPEAKER_MOUTH | only the current speaker's mouth moves; narrator never moves a mouth | cross-talk | tag words with their speaker |
| CONT_LOOP | the last shot echoes the first when the style declares a loop | ending feels cut off | reuse the opening composition |
| CONT_EMPTY_FRAME | no shot is empty of subject for more than the hold limit | dead air | add the subject or shorten |

## Fixture scene must contain (so every rule can fail on purpose)
a character who leaves and returns, a vehicle with a rider, two places and a day-to-night change, a prop that
changes state (letter sealed -> opened), a costume change, a two-person conversation with eyelines, a loop ending.
Add one deliberately BROKEN variant per rule and assert the gate fails with the right CODE (`--self-test`).

## Implementation hint
One module `continuity` that takes a normalized board `{shots:[{place,time,cast:[{who,costume,facing,mode}],props:[{id,state}],beats:[...],camera:{...}}], beats:[{speaker,text,names:[...]}]}`
and returns `[{code, where, what, fix}]`. Each style provides a small adapter from its own storyboard to this shape.
Names mentioned in beats come from the cast list (match id, display name, nickname), not from a language model.
