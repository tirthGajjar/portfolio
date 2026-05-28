---
date: 2026-05-15
topic: blog-home-revamp
---

# Blog Home Revamp

## Problem Frame

`/blog` today is a competent, anonymous list: year-grouped, date + title + description. It gives no sense of point of view, no signal of what the writing is *about*, and hides the most distinctive thing on the site; the interactive components shipped inside individual posts. A first-time visitor lands on something that could be any engineering blog.

Primary outcome for this revamp: make `/blog` unmistakably *this person's* blog. Conventional feature set (categories, tags, featured, search), but executed with a playful & technical register that signals taste and craft from the first paint.

This is not an onboarding redesign and not a returning-reader optimization; both are valid framings that lost to "personality" in scoping. Decisions downstream should favor distinctiveness over generality.

## Requirements

- **R1. Categories (topic-named, broad buckets).** Each post belongs to exactly one category, declared in frontmatter. Categories surface as filterable groupings on `/blog` and as their own landing pages. Starter set proposed: `Agents`, `MCP`, `Context engineering`, `Off-topic`; names to be confirmed with the author.
- **R2. Tags (flat, granular, multi-per-post).** Optional tags in frontmatter. Tags filter the index. Tags coexist with categories: a post can be in category `Agents` and tagged `mcp`, `tooling`. No tag-only landing pages required at this stage; clicking a tag filters in place.
- **R3. Featured post.** A single post can be pinned by setting `featured: true` in frontmatter. Featured post renders with a richer treatment than the rest of the list (e.g. larger heading, description, possibly a pull-quote slot). Only one post is featured at a time; if multiple are flagged, the most recent wins (deterministic, but discouraged).
- **R4. Search.** Client-side search over post titles and descriptions, available from `/blog`. No server component. Surface is a small input near the top of the page; results filter the visible list in real time. Full-text search is out of scope for this revamp.
- **R5. Reading time / token count.** Each post in the listing shows an estimate in the form `~N tokens · M min read`. Computed at build time from post content. The token framing is a deliberate audience signal, not a technical requirement.
- **R6. Personality register.** The page reads as "playful & technical." Specific execution moves (animated amber underline, micro-interactions, easter eggs, "currently obsessed with" line, etc.) are deliberately not pre-committed in this brief; chosen during design/planning with the register as the constraint.

## Success Criteria

- A new visitor can identify the blog's subject matter and authorial point of view in under 5 seconds without clicking a post (signaled by R3 + R5 + R6).
- Author can pin a post by editing one frontmatter line; no code change required (R3).
- Author can add a new category by setting a new value in frontmatter; the category becomes browsable without manual route-wiring (R1).
- Search returns relevant results across the current 6 posts with no perceptible lag (R4).
- The home page is recognizably not the Astro starter template; voice, typographic accent, and at least one bespoke detail visible above the fold (R6).

## Scope Boundaries

- **Not in scope:** series / collections mechanic. Narrative arcs between posts continue to live in prose cross-links.
- **Not in scope:** separate `/blog/archive` page. The home *is* the full list (for now; revisit at ~20 posts).
- **Not in scope:** newsletter signup, RSS prominence redesign, social-share buttons, view counts, comments.
- **Not in scope:** redesign of the global header / footer / theme switcher.
- **Not in scope:** changes to individual post layout (`BlogPost.astro`). This brief covers `/blog` and category/tag landing surfaces only.
- **Not in scope:** full-text search backend, search infra (Algolia, etc.).
- **Not in scope:** surfacing the interactive widgets (FourMovesPicker, etc.) on the index. Considered and rejected in favor of conventional features. Reconsider in a future revamp.

## Key Decisions

- **Conventional features, distinctive execution.** Earlier draft explored novel features (live widgets on index, thread graph, demo-the-craft). Rejected; author preference is for standard blog mechanics executed well, with personality landing in voice and detail rather than feature novelty.
- **Categories AND tags, not either-or.** Categories provide a stable home-shelf taxonomy; tags provide cross-cutting topical filters. Cost is small at 6 posts and the room-to-grow is worth it.
- **Manual featured flag, no auto-feature.** Author wants the ability to pin an older post (e.g. an evergreen explainer) over a more recent one. Auto-feature-latest was rejected for this reason.
- **No series mechanic.** The current cross-linking in prose already conveys the agent-loop arc; adding `series` + `seriesOrder` frontmatter is overhead without clear payoff at this scale.
- **Token-count framing for reading time.** `~N tokens · M min` rather than plain `M min`. Niche, on-brand, single sentence to implement. Cheap personality.
- **Personality execution deliberately deferred.** Picking one "must-have flourish" (cursor effects, easter egg, animated underline, "now" line) at brief stage would over-constrain design. Register is locked; execution is not.

## Dependencies / Assumptions

- Astro content collection schema is editable; categories, tags, and `featured` need to be added to the blog collection schema, with sensible defaults (`featured: false`, `tags: []`).
- Existing posts will be retrofitted with a category and tags as part of implementation; not all 6 posts need to be re-edited by the author, sensible defaults can be inferred from content and confirmed.
- Build-time computation is acceptable for reading-time / token estimates; no runtime client compute needed.
- The author maintains posts directly (no CMS); frontmatter is the source of truth.

## Outstanding Questions

### Resolve Before Planning

- [Affects R1][User decision] Confirm starter category names. Proposed: `Agents`, `MCP`, `Context engineering`, `Off-topic`. Alternative is a coarser two-bucket split (e.g. `Essays`, `Notes`). Affects how the current 6 posts are slotted and how the category UI is sized.
- [Affects R5][User decision] Confirm the literal reading-time format. Options: `~2,400 tokens · 8 min`, `2.4k tokens · 8 min`, `8 min · ~2,400 tokens`, or plain `8 min`. Choice is small but visible on every card; worth locking before design.

### Deferred to Planning

- [Affects R1, R2][Technical] Layout for category/tag interaction on `/blog`. Options to evaluate during design: filter chips at top, sidebar facets, per-category sections on the index, dedicated `/blog/category/[slug]` pages. Likely a combination.
- [Affects R3][Technical] Featured post visual treatment; pull-quote, cover image slot, hero card. Decide once the rest of the layout is sketched.
- [Affects R4][Technical] Search implementation choice; naive in-memory filter vs lightweight index (e.g. minisearch, fuse.js). At 6 posts the naive approach is sufficient; pick a library only if a clear seam emerges.
- [Affects R5][Needs research] Token estimation method; approximate via word-count heuristic (e.g. 1 token ≈ 0.75 words) vs use an actual tokenizer (tiktoken / gpt-tokenizer). Heuristic is almost certainly fine.
- [Affects R6][Needs research] Concrete personality moves to land. Candidates: animated amber underline on first paint, hover-reactive accents, slash-command palette easter egg, a "currently obsessed with:" line, post-card micro-animations. Pick during design pass with the playful-&-technical register as the filter.
- [Affects R1, R2][Technical] Frontmatter migration for the 6 existing posts; propose categories and tags per post, confirm with author, apply in a single pass.

## Next Steps

→ Resume `/ce:brainstorm` to resolve the two blocking questions (category names + reading-time format), then `/ce:plan` for structured implementation planning.
