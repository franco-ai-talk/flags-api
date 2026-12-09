import type { EvaluationResult, FeatureFlag } from "./types.js";

export function evaluateFlag(flag: FeatureFlag, userId: string): EvaluationResult {
  return {
    flagKey: flag.key,
    userId,
    enabled: flag.enabled,
    reason: flag.enabled ? "flag_enabled" : "flag_disabled",
  };
}
