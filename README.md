# Support-to-Regression Bot

[![ci](https://github.com/binfengke/support-to-regression-bot/actions/workflows/ci.yml/badge.svg)](https://github.com/binfengke/support-to-regression-bot/actions/workflows/ci.yml)

Support-to-Regression Bot turns customer support tickets into QA-ready artifacts:

- a redacted bug report,
- a defect classification,
- a regression test candidate,
- and a Playwright test skeleton.

It runs locally and does not call an external AI API. That keeps customer data private and makes the output deterministic enough for CI or QA workflow experiments.

## Why This Exists

Support tickets often contain valuable regression signals, but they arrive as unstructured text. QA teams still need to:

- remove sensitive customer identifiers,
- decide whether the issue is a product bug, configuration issue, user error, or unclear report,
- extract reproducible steps,
- turn recurring issues into regression coverage.

This project demonstrates that workflow.

## Quick Start

```bash
npm install
npm run check
npm run sample
```

Sample output is written to `sample-output/`:

```text
sample-output/
  bug-report.md
  regression-candidate.json
  playwright-regression.spec.ts
```

## CLI Usage

```bash
npx support-to-regression-bot analyze \
  --input examples/customer-ticket.md \
  --output-dir sample-output \
  --id SUP-1042 \
  --source zendesk
```

Short alias after install/build:

```bash
s2r analyze --input examples/customer-ticket.md --output-dir sample-output
```

## Classification Categories

| Category | Meaning |
|---|---|
| `product_bug` | Reproducible product defect, runtime error, expected/actual mismatch, or regression signal |
| `configuration_issue` | Role, permission, tenant, feature flag, or environment setup issue |
| `user_error` | How-to request, incorrect input, password/reset guidance, or documentation need |
| `unclear` | Not enough evidence to classify confidently |

## Output Example

```json
{
  "classification": "product_bug",
  "severity": "critical",
  "priority": "P0",
  "outputDir": "sample-output"
}
```

## Architecture

```mermaid
flowchart LR
  Ticket["Support ticket text"]
  Redactor["PII redactor"]
  Analyzer["Fact extractor + classifier"]
  Candidate["Regression candidate"]
  Outputs["Markdown / JSON / Playwright skeleton"]

  Ticket --> Redactor
  Redactor --> Analyzer
  Analyzer --> Candidate
  Candidate --> Outputs
```

## Portfolio Talking Points

- Converts support feedback into regression coverage candidates.
- Shows privacy-aware QA workflow through deterministic redaction.
- Produces artifacts that QA, support, and engineering can all read.
- Demonstrates classification, severity, priority, test design, and Playwright automation thinking.
- Complements `qa-release-cockpit`: support issue -> regression candidate -> automation result -> release readiness report.

## Current Limits

- Classification is rules-based, not ML or LLM-driven.
- Playwright skeletons need app-specific selectors and fixtures.
- It processes one ticket at a time in the MVP.

## Roadmap

- Batch folder mode for multiple tickets.
- GitHub Issue importer.
- Recurring issue clustering.
- Direct integration with QA Release Cockpit.
- Configurable classification and priority rules.
