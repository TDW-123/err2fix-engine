export interface ErrorRule {
  readonly id: string;
  readonly tool: string;
  readonly title: string;
  readonly pattern: RegExp;
  readonly cause: string;
  readonly fix: readonly string[];
  readonly confidence: number;
}

export interface ErrorMatch {
  readonly id: string;
  readonly tool: string;
  readonly title: string;
  readonly cause: string;
  readonly fix: readonly string[];
  readonly confidence: number;
  readonly matchedText: string;
}
