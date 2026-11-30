import { createSeedData } from '../data/seedData';
import type { OperationsState } from '../types/operations';

const STORAGE_KEY = 'kotova_operations_state_v1';

export function loadOperationsState(): OperationsState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      saveOperationsState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as OperationsState;
    if (
      !parsed ||
      !Array.isArray(parsed.employees) ||
      !Array.isArray(parsed.customers) ||
      !Array.isArray(parsed.shifts) ||
      !Array.isArray(parsed.absences)
    ) {
      const seed = createSeedData();
      saveOperationsState(seed);
      return seed;
    }
    return parsed;
  } catch {
    return createSeedData();
  }
}

export function saveOperationsState(state: OperationsState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetOperationsState(): OperationsState {
  const seed = createSeedData();
  saveOperationsState(seed);
  return seed;
}
