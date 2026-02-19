import type { PlanName } from "@/lib/supabase/types";

export type PlanConfig = {
  linksLimit: number | null;
  leadsMonthlyLimit: number | null;
};

export const PLAN_CONFIG: Record<PlanName, PlanConfig> = {
  basic: { linksLimit: 5, leadsMonthlyLimit: 200 },
  pro: { linksLimit: 15, leadsMonthlyLimit: 2000 },
  elite: { linksLimit: null, leadsMonthlyLimit: null },
};

export function getPlanConfig(plan: PlanName | null | undefined): PlanConfig {
  if (!plan) return PLAN_CONFIG.basic;
  return PLAN_CONFIG[plan] ?? PLAN_CONFIG.basic;
}

export function canCreateWithLimit(current: number, limit: number | null) {
  if (limit === null) return true;
  return current < limit;
}

