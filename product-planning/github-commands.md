# GitHub CLI Commands

These commands are useful for verifying or recreating the SnapList planning backlog in GitHub.

## Verify Existing Backlog

```bash
gh issue list --limit 100
```

## Verify GitHub Auth

```bash
gh auth status
```

## Refresh Auth For Project Access

```bash
gh auth refresh -s read:project,project
```

## Example Epic Creation

```bash
gh issue create \
  --title "Epic E1: Platform Foundation and Project Setup" \
  --label "enhancement,epic,phase-1" \
  --body "Goal: Establish the React, Express, and SQLite foundation so feature work can ship safely."
```

## Example Story Creation

```bash
gh issue create \
  --title "E1-S1: Scaffold React, Express, and SQLite app foundation" \
  --label "enhancement,story,phase-1,priority:must" \
  --body "As the developer, I want a React 18 + Vite frontend and Node + Express backend scaffolded so Phase 1 can be built on the target architecture."
```

## Example Sprint Placeholder Creation

```bash
gh issue create \
  --title "Sprint 1: Foundation and Skeleton" \
  --label "documentation,sprint,phase-1" \
  --body "Sprint goal: Stand up the codebase, shared data contracts, persistence basics, and the step-based shell."
```

## Useful Review Commands

```bash
gh issue view 1
gh issue view 8
gh issue view 40
```
