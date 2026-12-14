# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

The owner's personal website, built with MkDocs (Material theme) from `docs/` and configured in `mkdocs.yml`. The nav links out to the two revision-app sites, which live in their own repos: `amath-apps` and `emath-apps` (https://wenjunthenwj.github.io/emath-apps/). App work belongs in those repos, not here.

```
mkdocs serve    # local preview
mkdocs build    # static build
```

Plugins needed: `mkdocs-material` and `mkdocs-table-reader-plugin` (the `table-reader` plugin reads Excel sheets).

## Leaderboard data

`docs/leaderboard.md` reads `docs/data.xlsx` with the table-reader plugin. Each new academic year, update the sheet names that `leaderboard.md` reads. For 2027, `data.xlsx` holds only the leaderboard tabs from the Google Sheet "Star Tracker 2027" (S1 G3, S4 AM EM, S4 G1 Comp), three columns each: Nickname | Achievements | Star count. This repo is public, so never put homework data tabs or other student data in `data.xlsx`.
