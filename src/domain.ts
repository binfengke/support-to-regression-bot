export type IssueCategory = "product_bug" | "configuration_issue" | "user_error" | "unclear";
export type Severity = "critical" | "high" | "medium" | "low";
export type Priority = "P0" | "P1" | "P2" | "P3";

export interface SupportTicket {
  id?: string;
  source?: string;
  body: string;
  receivedAt?: string;
}

export interface RedactionCount {
  type: string;
  count: number;
}

export interface RedactionResult {
  text: string;
  redactions: RedactionCount[];
}

export interface ClassificationResult {
  category: IssueCategory;
  confidence: number;
  reasons: string[];
}

export interface ExtractedFacts {
  title: string;
  reproSteps: string[];
  expected?: string;
  actual?: string;
  environment?: string;
  affectedArea: string;
  evidence: string[];
}

export interface RegressionCandidate {
  testTitle: string;
  priority: Priority;
  tags: string[];
  preconditions: string[];
  steps: string[];
  assertions: string[];
}

export interface AnalysisResult {
  ticket: {
    id?: string;
    source: string;
  };
  sanitizedText: string;
  redactions: RedactionCount[];
  classification: ClassificationResult;
  severity: Severity;
  extracted: ExtractedFacts;
  regressionCandidate: RegressionCandidate;
}
