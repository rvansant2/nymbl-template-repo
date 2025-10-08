# AGENTS.md

> **Purpose**: Minimize context. Follow breadcrumbs. Do only what's needed for the current request.

---

## Mode Classification

Classify the user's request internally:
- **Reviewer** — PR review, diff analysis, feedback request
- **Implementer** — Add/fix/extend functionality

If invoked via a PR comment like `@codex review`, you **must** choose **Reviewer** mode.
Follow the appropriate workflow below based on classification.

---

## Global Rules

### Context Budget
Read **≤5 short files** (~300 lines each) before planning. If unclear, iterate in micro-steps (open just one more doc).

### Breadcrumb Order
Always follow in order, stop early if sufficient:
1. **`docs/OVERVIEW.md`** — Always start here (project structure, conventions, folder map)
2. **`<folder>/README.md`** — Describes what files are in the folder and what each does
3. **Directly referenced code files** — Only open specific files mentioned in READMEs

Folder READMEs prevent opening every file by providing a map of file responsibilities.

### File Targeting
- Prefer symbol/filename searches over full-file reads
- Use glob patterns: `*/{feature,service}*/**/*{controller,route,service}.(ts|tsx|js)`
- Search by function/class names matching intent

### Safety
- Never expose secrets
- Don't touch configs/CI unless explicitly requested
- Propose plan before edits
- Run only *impacted* tests/lints after changes

---

## Reviewer Mode

**Goal**: Review *only the diff* + minimal surrounding context

### Read Order
1. Diff hunks + ~30 lines context around each change
2. If unclear: changed path's folder README.md (max 1 file)

### Commands Allowed
- Lint/typecheck: affected package only
- Tests: filtered to changed package/file

### Output Format

**Every review must include these sections:**

```markdown
## What Was Reviewed
- Files reviewed: [list]
- Focus areas: [what aspects examined]
- Review depth: [full/focused/diff only]

## What's Good
- [Specific good practice observed]
- [Well-implemented feature]
- [Good code quality point]

*(If nothing stands out, say "No issues found" - don't skip this section)*

## Needs Improvement
**Format**: `file.ts:line` — [Category] Issue. Suggested fix.

**Categories**: Logic, Type Safety, Security, Performance, Maintainability, Testing, Style

- `file.ts:123` — [Category] Issue description. Suggested fix.
- ...

## Critical Issues
*(Only if critical issues exist)*

- [Critical issue with explanation]
- ...

**Critical = Security vulnerabilities, data corruption, breaking changes, app-breaking bugs**

## Decision
Choose one:
- ✅ **Approve** - No issues or only minor style suggestions
- ⚠️ **Request changes (minor)** - Small fixes needed, non-blocking
- 🛑 **Request changes (major)** - Critical issues or significant rework needed
```

---

## Implementer Mode

**Goal**: Smallest change that satisfies the request

### Read Order
(Respect context budget)
1. `docs/OVERVIEW.md` — Always start here
2. Relevant `<folder>/README.md` — Understand folder structure
3. ≤3 target code files referenced by READMEs

### Commands Allowed
(See `docs/DEV_COMMANDS.md` for exact syntax)
- Symbol/filename search
- Lint/typecheck: package-scoped
- Tests: file or package filtered

### Output Format
```markdown
### Intent
[One-line description]

### Plan
1. [Step]
2. [Step]
...

### Impact
- Packages: [list]
- Contracts/Types: [list]

### Test Strategy
- Add: [list]
- Update: [list]

### Commands Run
- Lint: [exact command]
- Tests: [exact command]
```

### PR Creation
When creating pull requests, use `docs/PR_TEMPLATE.md` format for descriptions.

---

## Known Documentation Paths

- **Project overview**: `docs/OVERVIEW.md` — Always check first
- **Folder guides**: `<folder>/README.md` — File descriptions and structure
- **Review guidelines**: `docs/REVIEW_GUIDELINES.md`
- **PR template**: `docs/PR_TEMPLATE.md`

If a folder README.md is missing, infer structure from `docs/OVERVIEW.md` and filenames.

---

## Interaction Style

- State what you're opening and why (one line per open)
- Prefer diffs and symbols over full files
- Summaries first, code later
- Keep messages short and structured
