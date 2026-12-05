# vote — how the viewers decide

Every choice episode asks A or B. Viewers write A or B in the comments. One vote per account (its first A/B
comment); only A and B count; the option with MORE votes wins; a tie or no votes = the episode's declared `default`.
`node studio.mjs vote --arc <id> --comments <file>` (a text/JSON export of the comments) or `--none`.
The result is written to `canon/votes/`, `progress.json` decisions and the arc ledger; tomorrow's `BRIEF.md` states
what viewers chose and which consequence from plan.json opens the next episode. Show the chosen option, never narrate it.
Count the vote of episode N before you claim episode N+1 (the board shows WAITING FOR VOTES).
