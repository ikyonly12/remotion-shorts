# schedule — 3 videos a day, 3 characters a week
`canon/schedule.json`: slots pagi 07:00 / siang 12:00 / malam 19:00 WIB; a cohort = 3 arcs (one per lane) starting
on a date; every arc has exactly 7 days. A new cohort starts the day after the previous one ends. Add one with
`node studio.mjs activate-arc --id <slug> --cohort w02 --lane pagi --start 2026-12-14` (the first arc creates it).
