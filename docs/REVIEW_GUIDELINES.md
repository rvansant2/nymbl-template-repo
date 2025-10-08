# Review Guidelines

## Review Format

Every review must include these sections in order:

### 1. What Was Reviewed
> Clear statement of scope

- Files reviewed: [list]
- Focus areas: [what aspects were examined]
- Review depth: [full review / focused on X / diff only]

### 2. What's Good
> Highlight positive aspects and good practices

- [Specific good practice observed]
- [Well-implemented feature]
- [Good code quality point]

**If nothing stands out, say "No issues found" - don't skip this section.**

### 3. Needs Improvement
> Issues that should be fixed, with specific suggestions

**Format**: `file.ts:line` — [Category] Issue description. Suggested fix.

**Categories**:
- **Logic** - Correctness, business logic errors
- **Type Safety** - TypeScript issues, missing types
- **Security** - Auth, validation, data exposure
- **Performance** - N+1 queries, inefficient algorithms
- **Maintainability** - Code organization, readability
- **Testing** - Missing or inadequate tests
- **Style** - Formatting, naming conventions

**Example**:
- `user-service.ts:45` — [Security] Password comparison lacks timing attack protection. Use `bcrypt.compare()`.
- `customer.tsx:122` — [Type Safety] Using `any` type. Define proper interface for API response.

### 4. Critical Issues
> Must-fix issues that block approval

**Only include if critical issues exist.**

- [Critical issue with explanation]
- [Another blocking issue]

**What makes an issue critical?**
- Security vulnerabilities
- Data corruption risks
- Breaking changes to public APIs
- App-breaking bugs

### 5. Decision

Choose one:
- ✅ **Approve** - No issues or only minor style suggestions
- ⚠️ **Request changes (minor)** - Small fixes needed, non-blocking
- 🛑 **Request changes (major)** - Critical issues or significant rework needed

---

## Review Checklist

Before finalizing review, verify:

- [ ] Reviewed only the diff + minimal context (not entire codebase)
- [ ] All sections completed (What reviewed, Good, Improvements, Critical, Decision)
- [ ] Issues reference specific files and line numbers
- [ ] Suggestions are actionable and specific
- [ ] Critical issues are clearly called out
- [ ] Decision matches severity of findings

---

## Review Principles

1. **Be specific** - Reference exact files and lines
2. **Be constructive** - Suggest fixes, not just problems
3. **Prioritize** - Separate critical from nice-to-have
4. **Stay scoped** - Review only what changed + minimal context
5. **Be thorough** - Check correctness, security, types, tests
