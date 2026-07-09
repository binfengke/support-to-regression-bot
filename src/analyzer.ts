import type {
  AnalysisResult,
  ClassificationResult,
  ExtractedFacts,
  IssueCategory,
  Priority,
  RegressionCandidate,
  Severity,
  SupportTicket
} from "./domain.js";
import { redactSensitiveData } from "./redactor.js";

export function analyzeSupportTicket(ticket: SupportTicket): AnalysisResult {
  const redacted = redactSensitiveData(ticket.body);
  const extracted = extractFacts(redacted.text);
  const classification = classifyIssue(redacted.text, extracted);
  const severity = inferSeverity(redacted.text, classification.category);
  return {
    ticket: {
      id: ticket.id,
      source: ticket.source ?? "local_text"
    },
    sanitizedText: redacted.text,
    redactions: redacted.redactions,
    classification,
    severity,
    extracted,
    regressionCandidate: buildRegressionCandidate(extracted, classification.category, severity)
  };
}

function extractFacts(text: string): ExtractedFacts {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const title = extractLabeledValue(lines, "title") ?? firstMeaningfulLine(lines);
  return {
    title: cleanTitle(title),
    reproSteps: extractSteps(lines),
    expected: extractLabeledValue(lines, "expected"),
    actual: extractLabeledValue(lines, "actual"),
    environment: extractLabeledValue(lines, "environment"),
    affectedArea: inferAffectedArea(text),
    evidence: extractEvidence(lines)
  };
}

function classifyIssue(text: string, facts: ExtractedFacts): ClassificationResult {
  const lower = text.toLowerCase();
  const scores = {
    product_bug: score(lower, ["500", "error", "crash", "fails", "actual:", "expected:", "reproduce"]),
    configuration_issue: score(lower, ["feature flag", "role", "permission", "config", "enabled", "disabled"]),
    user_error: score(lower, ["how do i", "instructions", "wrong email", "forgot", "reset password"])
  };
  if (facts.reproSteps.length >= 2) scores.product_bug += 2;

  const category = chooseCategory(scores);
  const reasons = buildReasons(category, scores);
  const confidence = category === "unclear" ? 0.35 : Math.min(0.95, 0.55 + maxScore(scores) * 0.08);
  return { category, confidence: round(confidence), reasons };
}

function inferSeverity(text: string, category: IssueCategory): Severity {
  const lower = text.toLowerCase();
  if (category === "user_error") return "low";
  if (hasAny(lower, ["payment", "checkout", "blocks", "production", "multiple customers"])) {
    return "critical";
  }
  if (hasAny(lower, ["500", "crash", "data loss", "cannot login", "server error"])) return "high";
  return category === "unclear" ? "low" : "medium";
}

function buildRegressionCandidate(
  facts: ExtractedFacts,
  category: IssueCategory,
  severity: Severity
): RegressionCandidate {
  const priority = priorityForSeverity(severity);
  return {
    testTitle: `${facts.title} ${category === "product_bug" ? "does not regress" : "is covered"}`,
    priority,
    tags: ["@regression", `@${category}`, `@${facts.affectedArea}`],
    preconditions: facts.environment ? [`Environment: ${facts.environment}`] : ["Use a seeded test account."],
    steps: facts.reproSteps.length ? facts.reproSteps : ["Recreate the customer-reported workflow."],
    assertions: buildAssertions(facts, category)
  };
}

function extractSteps(lines: string[]): string[] {
  const steps: string[] = [];
  let inSteps = false;
  for (const line of lines) {
    if (/^steps?\s+to\s+reproduce:/i.test(line)) {
      inSteps = true;
      continue;
    }
    if (/^(expected|actual|environment|customer|title):/i.test(line)) inSteps = false;
    if (inSteps && /^\d+[\).]\s+/.test(line)) steps.push(line.replace(/^\d+[\).]\s+/, ""));
  }
  return steps;
}

function extractLabeledValue(lines: string[], label: string): string | undefined {
  const match = lines.find((line) => line.toLowerCase().startsWith(`${label}:`));
  return match?.slice(label.length + 1).trim();
}

function extractEvidence(lines: string[]): string[] {
  return lines.filter((line) => /500|error|blocks?|multiple|actual:|expected:/i.test(line)).slice(0, 6);
}

function inferAffectedArea(text: string): string {
  const lower = text.toLowerCase();
  if (hasAny(lower, ["checkout", "payment", "cart", "order"])) return "checkout";
  if (hasAny(lower, ["login", "password", "session"])) return "auth";
  if (hasAny(lower, ["report", "export", "dashboard"])) return "reports";
  return "workflow";
}

function buildAssertions(facts: ExtractedFacts, category: IssueCategory): string[] {
  if (facts.expected) return [facts.expected];
  if (category === "configuration_issue") return ["The UI reflects the configured role and feature flags."];
  return ["The workflow completes without the reported failure."];
}

function chooseCategory(scores: Record<Exclude<IssueCategory, "unclear">, number>): IssueCategory {
  const entries = Object.entries(scores).sort((left, right) => right[1] - left[1]);
  const [category, value] = entries[0] as [IssueCategory, number];
  return value === 0 ? "unclear" : category;
}

function buildReasons(category: IssueCategory, scores: Record<string, number>): string[] {
  if (category === "configuration_issue") return ["configuration signals: role, permission, or feature flag"];
  if (category === "product_bug") return ["bug signals: reproducible steps, expected/actual, or runtime error"];
  if (category === "user_error") return ["support signals: how-to wording or incorrect user input"];
  return [`insufficient evidence; scores=${JSON.stringify(scores)}`];
}

function priorityForSeverity(severity: Severity): Priority {
  if (severity === "critical") return "P0";
  if (severity === "high") return "P1";
  if (severity === "medium") return "P2";
  return "P3";
}

function score(text: string, keywords: string[]): number {
  return keywords.reduce((sum, keyword) => sum + (text.includes(keyword) ? 1 : 0), 0);
}

function hasAny(text: string, keywords: string[]): boolean {
  return keywords.some((keyword) => text.includes(keyword));
}

function maxScore(scores: Record<string, number>): number {
  return Math.max(...Object.values(scores));
}

function firstMeaningfulLine(lines: string[]): string {
  return lines.find((line) => line.length > 0) ?? "Untitled support issue";
}

function cleanTitle(title: string): string {
  return title.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
