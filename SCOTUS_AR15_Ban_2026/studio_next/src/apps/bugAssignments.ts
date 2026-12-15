import {JUSTICES} from './data';
import type {Bug} from './Bugs';

export const ASSIGNMENTS_KEY = 'studio.bugs.assignments.v1';
export type Assignments = Record<string, string>;
type StorageAccess = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function readAssignments(bugs: Bug[], storage?: StorageAccess): Assignments {
  try {
    const saved: unknown = JSON.parse((storage ?? window.localStorage).getItem(ASSIGNMENTS_KEY) ?? '{}');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved).filter(([id, owner]) =>
      bugs.some((bug) => bug.id === id && bug.owner !== owner) &&
      typeof owner === 'string' && JUSTICES.some((justice) => justice === owner)));
  } catch { return {}; }
}

export function writeAssignments(assignments: Assignments, storage?: StorageAccess) {
  try {
    const target = storage ?? window.localStorage;
    if (Object.keys(assignments).length) target.setItem(ASSIGNMENTS_KEY, JSON.stringify(assignments));
    else target.removeItem(ASSIGNMENTS_KEY);
  } catch { /* Choices remain usable in memory when storage is unavailable. */ }
}

export function reassignBug(bugs: Bug[], current: Assignments, id: string, owner: string): Assignments {
  const bug = bugs.find((item) => item.id === id);
  if (!bug || !JUSTICES.some((justice) => justice === owner)) return current;
  const next = {...current};
  if (owner === bug.owner) delete next[id];
  else next[id] = owner;
  return next;
}

export function assignedBug(bug: Bug, assignments: Assignments): Bug {
  return assignments[bug.id] ? {...bug, owner: assignments[bug.id], why: 'Assigned by you'} : bug;
}
