# Running AoC 2026 in Antigravity Remote Agents

This repository is pre-configured so a fresh **Antigravity Remote Agent** conversation (cloud environment that keeps running even when your laptop is off) can pick up **AoC 2026 Days 5–12** with zero manual setup beyond attaching your repo and session cookie.

---

## 1. One-Time Remote Project Setup

1. Create a **New Remote Project** in the Antigravity App (**+** next to **Projects** → **New Remote Project**), on [antigravity.google.com](https://antigravity.google.com), or via `agy --remote-agent`.
2. Attach **Resources**:
   - **GitHub**: Connect `wlindley/advent_of_code`.
   - **Uploaded Files**: Upload your local `.aoc-session` file. Antigravity stages uploaded files at `/home/antigravity/upload/.aoc-session`, which `tools/aoc/cli.ts` (`resolveSessionPath`) now discovers automatically—no manual copying required.
3. *(Optional)* In Remote Agent settings (`/config` → **Remote Agent**), set Permission Preset to `always-proceed (turbo)` so unattended runs don't block on command approvals.

---

## 2. Automatic Safeguards Built Into the Repo

- **`AGENTS.md`**: Automatically loaded at conversation start in Remote Agents with all coding, TDD, 100% V8 coverage, visualizer, and commit rules.
- **Session auto-discovery (`tools/aoc/sessionPath.ts`)**: Checks `AOC_SESSION_PATH` → `./.aoc-session` → `/home/antigravity/upload/.aoc-session`.
- **Non-destructive token metrics (`tools/quality/tokenMerge.ts`)**: `npm run tokens` automatically merges new cloud conversation buckets into committed `site/data/tokenUsage.json` without wiping historical local Mac data (and leaves `tokenUsage.json` untouched if no transcripts exist).

---

## 3. Ready-to-Paste Kickoff Prompt (AoC 2026 Days 5–12)

Start a new remote conversation in your remote project (optionally with `/goal`) and paste:

> Read `AGENTS.md`, `docs/LEARNINGS.md`, `docs/SUBAGENTS.md`, and `site/data/status/2026.json`.
>
> All back-catalog years (2015–2025) and 2026 Days 1–4 are already 100% complete (`536/536` consecutive first-try stars). Your goal is to solve all newly released **AoC 2026** puzzles (Days 5–12, releasing daily at `05:00 UTC`):
>
> 1. Run `npm install` (if needed) and `npm run aoc -- discover 2026 --refresh` to find every newly unlocked 2026 day/part.
> 2. For each unsolved 2026 day (in order):
>    - Fetch the puzzle & input (`npm run aoc -- fetch 2026 <day>`).
>    - Design a zero-churn `2026/dayNN/shared/` + `part1/` architecture reusing `shared/core/` & `shared/viz/` where appropriate (consult `docs/LEARNINGS.md`).
>    - Build using strict Red-Green-Refactor TDD with **100% Stmts/Branch/Funcs/Lines** V8 coverage across all non-UI `.ts` files, an interactive light-mode visualizer, and independent oracle verification before submitting.
>    - Submit Part 1 live (`npm run aoc -- submit 2026 <day> 1 <answer>`), refresh prose (`--refresh`), implement & test Part 2, and submit Part 2 live. Pause and ask me if any part fails 3 times.
>    - Audit the solved day for reusable primitives to extract into `shared/` (separate production & test commits).
>    - Update `site/data/status/2026.json`, run `npm run typecheck && npx vitest run 2026/dayNN --coverage --coverage.include='2026/dayNN/**/*.ts' && npm run metrics && npm run tokens && npm run build`.
>    - Commit atomically (`<= 200` non-markdown LOC per commit) and `git push origin main` after each completed day.
>    - Verify the GitHub Pages deploy workflow (`curl -s 'https://api.github.com/repos/wlindley/advent_of_code/actions/runs?per_page=2'`) passes green; fix any CI failure immediately.
> 3. If all currently unlocked 2026 days are solved and Day 12 is not yet released, schedule a recurring daily check at `05:05 UTC` (`CRON_TZ=UTC 5 5 * * *` via `schedule` or wait for the next `05:00 UTC` unlock) to automatically solve Days 5–12 as each day unlocks, until 2026 reaches `24/24 ★`.
