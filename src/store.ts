import crypto from "node:crypto";
import type { CreateFlagInput, FeatureFlag, FlagEnvironment, UpdateFlagInput } from "./types.js";

const VALID_ENVIRONMENTS: readonly FlagEnvironment[] = ["production", "staging", "development"];

function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

export function isValidEnvironment(value: unknown): value is FlagEnvironment {
  return typeof value === "string" && VALID_ENVIRONMENTS.includes(value as FlagEnvironment);
}

export class FlagStore {
  private readonly flags = new Map<string, FeatureFlag>();

  constructor(seed: FeatureFlag[] = []) {
    for (const flag of seed) {
      this.flags.set(flag.id, { ...flag });
    }
  }

  list(): FeatureFlag[] {
    return Array.from(this.flags.values()).sort((a, b) => a.key.localeCompare(b.key));
  }

  getById(id: string): FeatureFlag | undefined {
    return this.flags.get(id);
  }

  getByKey(key: string): FeatureFlag | undefined {
    for (const flag of this.flags.values()) {
      if (flag.key === key) {
        return flag;
      }
    }
    return undefined;
  }

  create(input: CreateFlagInput): FeatureFlag {
    const normalizedKey = input.key.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9-_]{1,63}$/.test(normalizedKey)) {
      throw new Error("Flag key must be 2-64 lowercase letters, numbers, hyphens, or underscores.");
    }
    if (this.getByKey(normalizedKey)) {
      throw new Error(`Flag with key "${normalizedKey}" already exists.`);
    }

    const name = input.name.trim();
    if (!name) {
      throw new Error("Flag name is required.");
    }

    const environment = input.environment ?? "staging";
    if (!isValidEnvironment(environment)) {
      throw new Error(`Invalid environment "${String(environment)}".`);
    }

    const flag: FeatureFlag = {
      id: crypto.randomUUID(),
      key: normalizedKey,
      name,
      description: input.description?.trim() ?? "",
      enabled: input.enabled ?? false,
      environment,
      updatedAt: new Date().toISOString(),
    };

    this.flags.set(flag.id, flag);
    return flag;
  }

  update(id: string, patch: UpdateFlagInput): FeatureFlag | undefined {
    const existing = this.flags.get(id);
    if (!existing) {
      return undefined;
    }

    if (patch.environment !== undefined && !isValidEnvironment(patch.environment)) {
      throw new Error(`Invalid environment "${String(patch.environment)}".`);
    }

    const updated: FeatureFlag = {
      ...existing,
      name: patch.name !== undefined ? patch.name.trim() : existing.name,
      description:
        patch.description !== undefined ? patch.description.trim() : existing.description,
      enabled: patch.enabled !== undefined ? patch.enabled : existing.enabled,
      environment: patch.environment !== undefined ? patch.environment : existing.environment,
      updatedAt: new Date().toISOString(),
    };

    if (!updated.name) {
      throw new Error("Flag name cannot be empty.");
    }

    this.flags.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.flags.delete(id);
  }
}

export function createDefaultStore(): FlagStore {
  return new FlagStore([
    {
      id: "flag-checkout",
      key: "new-checkout-flow",
      name: "New Checkout Flow",
      description: "Streamlined single-page checkout with saved payment methods.",
      enabled: true,
      environment: "production",
      updatedAt: daysAgoIso(2),
    },
    {
      id: "flag-ai-review",
      key: "ai-pr-summary",
      name: "AI PR Summary Banner",
      description: "Display automated architecture summaries at the top of pull requests.",
      enabled: true,
      environment: "staging",
      updatedAt: daysAgoIso(4),
    },
    {
      id: "flag-billing",
      key: "realtime-billing-sync",
      name: "Realtime Billing Sync",
      description: "Stream usage metering events directly to the invoicing pipeline.",
      enabled: false,
      environment: "production",
      updatedAt: daysAgoIso(9),
    },
    {
      id: "flag-webhooks",
      key: "webhook-retries-v2",
      name: "Webhook Retries v2",
      description: "Exponential backoff with dead-letter inspection for failed webhooks.",
      enabled: true,
      environment: "development",
      updatedAt: daysAgoIso(1),
    },
    {
      id: "flag-dark-beta",
      key: "dark-theme-beta",
      name: "Dark Theme Beta",
      description: "Opt-in high-contrast dark palette for the operations console.",
      enabled: false,
      environment: "staging",
      updatedAt: daysAgoIso(45),
    },
    {
      id: "flag-csv",
      key: "legacy-csv-export",
      name: "Legacy CSV Export",
      description: "Deprecated synchronous CSV export kept for enterprise tenants.",
      enabled: true,
      environment: "production",
      updatedAt: daysAgoIso(62),
    },
  ]);
}
