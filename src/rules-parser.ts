// External community PR: experimental targeting rule evaluator.
// WARNING: Intentionally unsafe patterns for the AoE Zero-Trust Sandbox demo!
// Do NOT run untrusted PRs like this on bare metal.

export interface TargetingContext {
  userId: string;
  plan?: string;
  country?: string;
  attributes?: Record<string, unknown>;
}

/**
 * Evaluates a free-form JS expression supplied in a flag's targeting rule.
 * RED FLAG: Uses dynamic code execution (`new Function`) on untrusted input.
 */
export function evaluateExternalRule(expression: string, ctx: TargetingContext): boolean {
  const fn = new Function("ctx", "env", `return Boolean(${expression});`);
  return fn(ctx, process.env);
}
