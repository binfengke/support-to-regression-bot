import type { RedactionCount, RedactionResult } from "./domain.js";

interface RedactionRule {
  type: string;
  pattern: RegExp;
  replacement: string | ((match: string) => string);
}

const RULES: RedactionRule[] = [
  {
    type: "TOKEN",
    pattern: /\b(bearer\s+)?(?:sk|pk|gho|ghp|xoxb|tok)_[A-Za-z0-9_-]{10,}\b/gi,
    replacement: "$1[TOKEN]"
  },
  {
    type: "SESSION_ID",
    pattern: /\b(session[_-]?id|sid)=([A-Za-z0-9_-]{8,})\b/gi,
    replacement: "$1=[SESSION_ID]"
  },
  {
    type: "URL_QUERY",
    pattern: /\bhttps?:\/\/[^\s?]+(?:\?[^\s)]+)\b/gi,
    replacement: (match: string) => `${match.split("?")[0]}?[QUERY]`
  },
  {
    type: "EMAIL",
    pattern: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    replacement: "[EMAIL]"
  },
  {
    type: "PHONE",
    pattern: /\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g,
    replacement: "[PHONE]"
  },
  {
    type: "ACCOUNT_ID",
    pattern: /\b(?:ACCT|TENANT|USER|ORG)-\d{4,}\b/gi,
    replacement: "[ACCOUNT_ID]"
  },
  {
    type: "LONG_ID",
    pattern: /\b\d{8,}\b/g,
    replacement: "[LONG_ID]"
  }
];

export function redactSensitiveData(input: string): RedactionResult {
  const counts = new Map<string, number>();
  let text = input;

  for (const rule of RULES) {
    text = text.replace(rule.pattern, (...args: unknown[]) => {
      counts.set(rule.type, (counts.get(rule.type) ?? 0) + 1);
      return typeof rule.replacement === "function"
        ? rule.replacement(String(args[0]))
        : rule.replacement;
    });
  }

  return {
    text,
    redactions: toRedactionCounts(counts)
  };
}

function toRedactionCounts(counts: Map<string, number>): RedactionCount[] {
  return [...counts.entries()]
    .filter(([, count]) => count > 0)
    .map(([type, count]) => ({ type, count }));
}
