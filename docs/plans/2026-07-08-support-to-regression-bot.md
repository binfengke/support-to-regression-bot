# Support-to-Regression Bot Implementation Plan

This implementation note records the original build plan and verification checklist for the MVP.

**Goal:** Build a local CLI that turns support tickets into redacted bug reports, defect classifications, and Playwright regression test candidates.

**Architecture:** The CLI reads a ticket text file, redacts sensitive data, extracts QA-relevant facts, classifies the issue with deterministic rules, and renders Markdown/JSON plus a Playwright skeleton. The design avoids external AI/API calls so customer data stays local.

**Tech Stack:** Node.js 20+, TypeScript, Commander, node:test, tsx.

---

### Task 1: Skeleton and RED Tests

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tests/redactor.test.ts`
- Create: `tests/analyzer.test.ts`
- Create: `tests/reporters.test.ts`
- Create: `tests/skeleton.test.ts`

**Step 1: Write failing tests**

Tests import APIs that do not exist yet:

- `redactSensitiveData`
- `analyzeSupportTicket`
- `renderMarkdownReport`
- `generatePlaywrightSkeleton`

**Step 2: Run test to verify it fails**

Run: `npm test`

Expected: FAIL because `src/redactor.ts`, `src/analyzer.ts`, `src/reporters.ts`, and `src/skeleton.ts` do not exist.

### Task 2: Domain Types and Redaction

**Files:**
- Create: `src/domain.ts`
- Create: `src/redactor.ts`

**Step 1: Define types**

Add ticket, redaction, classification, extraction, regression candidate, and analysis result types.

**Step 2: Implement redaction**

Mask emails, phone numbers, account IDs, session IDs, tokens, URLs with query strings, and long numeric IDs.

**Step 3: Run tests**

Run: `npm test`

Expected: redactor tests pass.

### Task 3: Analyzer and Test Skeleton

**Files:**
- Create: `src/analyzer.ts`
- Create: `src/skeleton.ts`

**Step 1: Extract ticket facts**

Extract title, repro steps, expected behavior, actual behavior, environment, affected area, and evidence.

**Step 2: Classify issue**

Categories:

- `product_bug`
- `configuration_issue`
- `user_error`
- `unclear`

Severity:

- `critical`
- `high`
- `medium`
- `low`

**Step 3: Generate regression candidate**

Create test title, priority, tags, preconditions, steps, and assertions.

**Step 4: Generate Playwright skeleton**

Create a safe TypeScript test file body with TODO selectors and assertions.

### Task 4: Reporters and CLI

**Files:**
- Create: `src/reporters.ts`
- Create: `src/cli.ts`

**Step 1: Render outputs**

Generate:

- `bug-report.md`
- `regression-candidate.json`
- `playwright-regression.spec.ts`

**Step 2: Implement CLI**

Command:

```bash
s2r analyze --input examples/customer-ticket.md --output-dir sample-output
```

Rules:

- Human status/errors to stderr.
- Machine/path summary to stdout.
- Exit non-zero on missing input or write failures.

### Task 5: Portfolio Packaging and Verification

**Files:**
- Create: `README.md`
- Create: `examples/customer-ticket.md`
- Create: `LICENSE`
- Create: `.gitignore`
- Create: `.gitattributes`

**Step 1: Add local sample**

Sample ticket should contain PII-like data so redaction is visible.

**Step 2: Final verification**

Run:

- `npm run check`
- `npm run sample`
- `npm audit --omit=dev`

Expected:

- Build succeeds.
- Tests pass.
- Sample output contains all three generated files.
- Audit has 0 runtime vulnerabilities.
