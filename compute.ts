import { Route } from '../domain/models';

// Constants
export const TARGET_INTENSITY = 89.3368; // gCO2e/MJ
export const MJ_PER_TON = 41000; // MJ/t

export function energyScopeMJ(fuelTons:number): number {
  return fuelTons * MJ_PER_TON;
}

export function complianceBalance(target: number, actual: number, fuelTons: number): number {
  // (Target - Actual) * Energy_in_scope
  return (target - actual) * energyScopeMJ(fuelTons);
}

export function computeForRoute(r: Route) {
  const cb = complianceBalance(TARGET_INTENSITY, r.ghgIntensity, r.fuelConsumption);
  return { ...r, cb };
}
