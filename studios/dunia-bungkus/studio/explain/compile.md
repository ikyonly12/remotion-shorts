# compile — storyboard x voice timing -> build/timeline.json
Deterministic data: each shot's frame range comes from the words its `lines` speak (a silent `hold` shot pushes
everything after it), transitions, camera/tween data, speaker-tagged words, caption groups, sfx cues.
Stops with `[DURATION_OUT]` outside the format window (±3 s): cut words in episode.json and re-run `voice`.
