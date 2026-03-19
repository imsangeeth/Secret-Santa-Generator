import type { Employee } from "../models/employee";
import type { LastYearByEmployeeEmail, SecretSantaAssignment } from "../models/assignment";
import { ImpossibleAssignmentError } from "../utils/errors";
import { config } from "../utils/config";

type Email = string;

function shuffleInPlace<T>(arr: T[], rng: () => number): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function buildAllowedChildrenByEmployee(
  employees: Employee[],
  lastYearByEmployeeEmail: LastYearByEmployeeEmail
): Map<Email, Set<Email>> {
  const allEmails = employees.map((e) => e.email);
  const allowed = new Map<Email, Set<Email>>();
  const employeeEmails = new Set(allEmails);

  for (const e of employees) {
    const banned = new Set<Email>();
    banned.add(e.email); // cannot assign self

    const lastYearChild = lastYearByEmployeeEmail.get(e.email);
    if (lastYearChild && employeeEmails.has(lastYearChild)) {
      banned.add(lastYearChild);
    }

    const allowedSet = new Set<Email>();
    for (const childEmail of allEmails) {
      if (!banned.has(childEmail)) allowedSet.add(childEmail);
    }
    allowed.set(e.email, allowedSet);
  }

  return allowed;
}

function tryRandomizedMatching(
  employeeOrder: Employee[],
  allowedChildren: Map<Email, Set<Email>>,
  rng: () => number
): Map<Email, Email> | null {
  const usedChildren = new Set<Email>();
  const assignment = new Map<Email, Email>();

  for (const emp of employeeOrder) {
    const allowed = allowedChildren.get(emp.email);
    if (!allowed) return null;

    const candidates = Array.from(allowed).filter((c) => !usedChildren.has(c));
    if (candidates.length === 0) return null;

    // randomized choice among remaining candidates
    const idx = Math.floor(rng() * candidates.length);
    const chosen = candidates[idx];
    assignment.set(emp.email, chosen);
    usedChildren.add(chosen);
  }

  return assignment;
}

function findMatchingWithBacktracking(
  employees: Employee[],
  allowedChildren: Map<Email, Set<Email>>,
  rng: () => number
): Map<Email, Email> | null {
  // Heuristic: process employees with fewest options first (reduces dead-ends).
  const ordered = [...employees].sort((a, b) => {
    const aCount = allowedChildren.get(a.email)?.size ?? 0;
    const bCount = allowedChildren.get(b.email)?.size ?? 0;
    return aCount - bCount;
  });

  const usedChildren = new Set<Email>();
  const assignment = new Map<Email, Email>();

  const dfs = (i: number): boolean => {
    if (i === ordered.length) return true;

    const emp = ordered[i];
    const allowed = allowedChildren.get(emp.email);
    if (!allowed) return false;

    const candidates = Array.from(allowed).filter((c) => !usedChildren.has(c));
    if (candidates.length === 0) return false;

    shuffleInPlace(candidates, rng);
    for (const child of candidates) {
      assignment.set(emp.email, child);
      usedChildren.add(child);
      if (dfs(i + 1)) return true;
      usedChildren.delete(child);
      assignment.delete(emp.email);
    }

    return false;
  };

  return dfs(0) ? assignment : null;
}

export class AssignmentService {
  generateAssignments(
    employees: Employee[],
    lastYearByEmployeeEmail: LastYearByEmployeeEmail,
    opts?: { maxAttempts?: number; rng?: () => number }
  ): SecretSantaAssignment[] {
    const rng = opts?.rng ?? Math.random;
    const maxAttempts = opts?.maxAttempts ?? config.maxShuffleAttempts;

    const employeesByEmail = new Map(employees.map((e) => [e.email, e]));
    const allowedChildren = buildAllowedChildrenByEmployee(employees, lastYearByEmployeeEmail);

    // First: fast randomized greedy retries (good for larger N).
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const order = [...employees];
      shuffleInPlace(order, rng);
      const match = tryRandomizedMatching(order, allowedChildren, rng);
      if (match) {
        return this.toAssignments(match, employeesByEmail);
      }
    }

    // Fallback: backtracking to guarantee finding a solution if one exists (within constraints).
    const match = findMatchingWithBacktracking(employees, allowedChildren, rng);
    if (!match) {
      throw new ImpossibleAssignmentError(
        "No valid Secret Santa assignment exists with the given constraints."
      );
    }

    return this.toAssignments(match, employeesByEmail);
  }

  private toAssignments(
    match: Map<Email, Email>,
    employeesByEmail: Map<Email, Employee>
  ): SecretSantaAssignment[] {
    const assignments: SecretSantaAssignment[] = [];
    for (const [empEmail, childEmail] of match.entries()) {
      const employee = employeesByEmail.get(empEmail);
      const secretChild = employeesByEmail.get(childEmail);
      if (!employee || !secretChild) continue;
      assignments.push({ employee, secretChild });
    }
    return assignments;
  }
}

