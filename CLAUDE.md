# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

The owner's personal website, built with MkDocs (Material theme) from `docs/` and configured in `mkdocs.yml`. The nav links out to the two revision-app sites, which live in their own repos: `amath-apps` and `emath-apps` (https://wenjunthenwj.github.io/emath-apps/). App work belongs in those repos, not here. The one exception is the G1 Computing hub in `docs/g1-computing/` (served at https://wenjunthenwj.github.io/g1-computing/ and linked from the nav): its three apps (Theory Tester, Excel Skills Practice, Mark My Sheet) are single HTML files copied in from the G1 Computing project, and `g1hub.js` handles sign-in, homework stars and sending stars to the Star Tracker.

```
mkdocs serve    # local preview
mkdocs build    # static build
```

Plugins needed: `mkdocs-material` and `mkdocs-table-reader-plugin` (the `table-reader` plugin reads Excel sheets).

## Leaderboard data

`docs/leaderboard.md` reads `docs/data.xlsx` with the table-reader plugin. Each new academic year, update the sheet names that `leaderboard.md` reads. For 2027, `data.xlsx` holds only the leaderboard tabs from the Google Sheet "Star Tracker 2027" (S1 G3, S4 AM EM, S4 G1 Comp), three columns each: Nickname | Achievements | Star count. This repo is public, so never put homework data tabs or other student data in `data.xlsx`.

## G1 Computing stars

Mark My Sheet gives 1 star for a submitted homework, 2 stars at 50% and above, 3 stars at 85% and above. On submit, `docs/g1-computing/g1hub.js` keeps the best stars in the browser and sends a new best to the Star Tracker web app (`stars-sync.gs` in `amath-apps`) with `subject: 'G1 Comp'` and the exercise id as the column. The script writes it on the `S4 G1 Comp data` tab, in the column headed with that exercise id (ACTIVITY, PHONEBILL, ...), in the student's row by name. The Theory Tester does the same when a student finishes a practice set of 10 or more questions in a topic tab (0% earns no star), using the column `Theory <tab name>` (for example `Theory Excel`); it asks for name and class before it can be used. When replacing an app file, keep `<script src="../g1hub.js"></script>` right after `<head>`, and in Mark My Sheet keep the `G1Hub.submit(...)` call in `submitResult`.
