# arc — adding a character (a 7-day story)

A cohort is 3 arcs. Before the cohort starts, make 3 NEW arcs:

`node studio.mjs new-arc --id <slug> --lead <character-id> --title "<title>" --world <world-id>`
creates `content/arcs/<slug>/arc.json` (status: draft) and `plan.json` from the template, plus the lead's
`bible.json`, `voice.json`, `progress.json` and the world folder if missing. Every field you must write is marked
`TODO`; the plan gate lists the ones left (`[TODO_LEFT]`). When the gates pass: `node studio.mjs activate-arc --id <slug>`.

## what makes a good arc (same warmth as the first cohort of arcs)
- ONE concrete goal reached on day 7, visible on screen (a letter arrives, a clock chimes, sandals are bought).
- 4-6 milestones; each is reached on exactly ONE day; day 7 reaches the goal.
- every day 1-6 has a real choice: two actions, each with a price, each moving toward the goal; the plan writes BOTH
  branches (consequence + `opening_if` A/B) so any model can write any day; branches converge by the next day.
- a household container as the world (tin, rantang, lunch box, jar, ...): `library/containers/containers.json`.
- cast: a lead + 3 supporting; within one cohort every lead differs in gender or age, container and voice
  (`arc-variety` gate). Only the voices in the account exist: check `node studio.mjs explain voice`.
- set `"genre"` (haru, hangat, lucu, konyol or tegang): it decides how the narrator speaks (sad = slow, calm, deep;
  funny/silly = fast). The narrator's gender follows the lead's gender; `activate-arc` assigns it (`explain voice`).
- plan the 7 days first; write episodes later from the plan.

Gates: `node studio.mjs gates` (schema, story-format, schedule, plan, arc-variety, library-ref, no-hardcode, narrator, isolation).
