export type FlagEnvironment = "production" | "staging" | "development";

export interface FeatureFlag {
  id: string;
  key: string;
  name: string;
  description: string;
  enabled: boolean;
  environment: FlagEnvironment;
  updatedAt: string;
}

export interface CreateFlagInput {
  key: string;
  name: string;
  description?: string;
  enabled?: boolean;
  environment?: FlagEnvironment;
}

export interface UpdateFlagInput {
  name?: string;
  description?: string;
  enabled?: boolean;
  environment?: FlagEnvironment;
}

export interface EvaluationResult {
  flagKey: string;
  userId: string;
  enabled: boolean;
  reason: string;
}
