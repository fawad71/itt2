---
name: spec-writer
description: Write product/technical specs (PRDs) in the house style used in this project's prd/ directory — concise markdown with tables, ASCII UI wireframes, Given-When-Then user stories, explicit API shapes, and edge-case tables. Use this skill whenever the user wants to draft, scaffold, or extend a PRD, feature spec, module spec, or design doc, including phrasings like "write a spec for X", "add a PRD module for Y", "document this feature", "spec out this API", "draft a design doc" — even when they don't say the word "PRD" explicitly. Also use when the user points at prd/ or asks for a new feature module file numbered like 08-foo.md.
---

# Spec Writer

Write specs in the style established by `prd/` in this project. There are two shapes of spec, and you pick based on what the user is asking for.

## The two spec shapes

1. **Main PRD** (one per project, like `prd/00-main-prd.md`) — project-level overview. Tech stack, scope, architecture diagram, data model, global API summary, release plan, module index.
2. **Module PRD** (one per feature, like `prd/01-login.md` … `07-following.md`) — a single feature/module. Overview, user stories, functional requirements, API shapes, UI wireframe, edge cases.

If the user says "spec out the notifications feature" → module PRD. If they say "draft a PRD for a new project" → main PRD. If unclear, ask one short question, then proceed.

## Before you write

Read at least one existing file in `prd/` (if present) to match conventions — naming, table style, heading order, voice. If `prd/` doesn't exist yet, the templates below are the source of truth.

Gather just enough to write a useful draft. Don't interrogate the user. Reasonable gaps can be filled with clearly-marked assumptions (e.g., `> Assumption: JWT session, 7-day expiry. Adjust if wrong.`) — it's faster for the user to correct a concrete draft than answer a questionnaire.

Minimum context worth having before drafting a module PRD:
- What the feature *is* in one sentence
- Who the actor is (logged-in user? anonymous? admin?)
- What's explicitly **out of scope** — this shapes the spec as much as what's in
- Any data model or API constraints already decided upstream

## House style — things that make these PRDs feel like *these* PRDs

These aren't arbitrary rules; they reflect what makes the existing specs readable. Keep them unless you have a reason to deviate.

- **Short, declarative sentences.** No hedging ("it might be nice to consider…"). Say what the thing does.
- **Tables for anything enumerable.** Edge cases, API routes, events, release phases, tech stack — all tables. Prose paragraphs for these get skimmed past.
- **ASCII wireframes for UI.** Not Figma links, not descriptions. A boxy ASCII sketch placed under a `## UI` heading. It's faster to read than prose and forces you to decide layout.
- **Given / When / Then for user stories.** Bullet form under each `### US-XX:` heading. The ID prefix (`US-L01`, `US-P02`) uses the feature's initial — L for Login, P for Post, F for Follow, etc.
- **Explicit JSON for request/response bodies.** Don't describe a payload in prose; show it in a fenced `json` block.
- **"Out of scope" is load-bearing.** In the main PRD, the Out-of-Scope section is often longer than In-Scope. List the things you are *not* building. This is how reviewers know you considered them.
- **Horizontal rules (`---`) between top-level sections.** Gives the doc visual rhythm when scrolled.
- **No emojis, no marketing voice.** These are internal engineering docs. Icons like `♡`, `👁` only appear inside UI wireframes where they represent actual UI.
- **Soft-delete, not hard-delete; toggle, not separate endpoints.** The project leans toward simple, reversible patterns — mirror that taste when specifying new features unless told otherwise.

## Numbering and filenames

Module files are `NN-kebab-case.md` (e.g., `03-post.md`, `04-like-unlike.md`). When adding a new module, check the highest existing number in `prd/` and use the next one. Update the **Module Spec Index** table in `00-main-prd.md` to include it.

---

## Template: Module PRD

```markdown
# Module N: <Feature Name>

## Feature Overview

<One short paragraph. What the feature is, what it explicitly is not. Call out the simplifying choice (e.g., "No OAuth, no MFA. Keep it simple.").>

---

## User Stories

### US-XX01: <Short name>

**As a** <role>, **I want to** <action>, **so that** <benefit>.

- **Given** <precondition>, **When** <action>, **Then** <outcome>.
- **Given** <edge precondition>, **When** <action>, **Then** <outcome>.

### US-XX02: <Short name>

...

---

## Functional Requirements

- <Bullet list of concrete behaviors. One behavior per bullet.>
- <Include validation rules, limits, and transitions.>
- <Call out realtime / socket events here if any.>

---

## API

### <METHOD> `/api/path`

**Request:**
​```json
{ "field": "value" }
​```

**Response (2xx):**
​```json
{ "id": "...", "field": "value" }
​```

**Errors:** <list non-obvious error codes, e.g., 403 if not the author, 404 if not found.>

---

## UI

<Brief line describing where this UI lives.>

​```
┌─────────────────────────────┐
│  <ASCII wireframe>          │
└─────────────────────────────┘
​```

- <Note on layout, error display, loading states.>

---

## Edge Cases

| Case | Behavior |
|------|----------|
| <Edge case> | <What happens> |
| <Edge case> | <What happens> |
```

## Template: Main PRD

```markdown
# <Project Name> — <Subtitle>

| Field | Value |
|-------|-------|
| **Title** | <Title> |
| **Version** | <x.y> |
| **Date** | <Month DD, YYYY> |
| **Author** | <Name> |
| **Status** | Draft |
| **Purpose** | <One line> |

---

## Executive Summary

<2-4 sentences. What the project is. Which features are covered. Architectural posture in one phrase (e.g., "simple monolithic architecture").>

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | ... |
| Backend / API | ... |
| Database | ... |
| Auth | ... |
| Styling | ... |
| Deployment | ... |

---

## Scope

### In Scope (<N> Features — Minimal)

1. **<Feature>** — <one-line description, including what's left out>.
2. ...

### Out of Scope

<Prose list of explicitly-excluded things. Be generous here — reviewers trust specs that show restraint.>

---

## Architecture

​```
<ASCII box diagram of the layers, top-down. Frontend → API → DB.>
​```

---

## Data Model (<ORM> Schema)

​```<language>
<Schema definitions, one model per block, with indexes and relations.>
​```

---

## <Realtime / Events> (optional)

| Event | Direction | Payload | Purpose |
|-------|-----------|---------|---------|

---

## API Routes Summary

| Method | Route | Auth | Purpose |
|--------|-------|------|---------|

---

## Release Plan

| Phase | Features | Goal |
|-------|----------|------|

---

## Module Spec Index

| # | Module | File |
|---|--------|------|
| 1 | <Name> | `01-<slug>.md` |
```

---

## When the user gives you a feature idea

1. Decide: main PRD or module PRD? If it's a feature for an existing project, it's a module.
2. Glance at `prd/` to pick up conventions and the next module number.
3. Draft the spec in one pass, filling gaps with marked assumptions rather than stopping to ask.
4. If adding a module, also update the **Module Spec Index** table in the main PRD.
5. Hand the draft to the user. Point out the assumptions you made so they can correct them.

The goal is that the draft is 80% right and the user spends their time on the interesting 20%, not on filling in boilerplate.
