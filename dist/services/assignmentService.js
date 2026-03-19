"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssignmentService = void 0;
const errors_1 = require("../utils/errors");
const config_1 = require("../utils/config");
function shuffleInPlace(arr, rng) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}
function buildAllowedChildrenByEmployee(employees, lastYearByEmployeeEmail) {
    const allEmails = employees.map((e) => e.email);
    const allowed = new Map();
    const employeeEmails = new Set(allEmails);
    for (const e of employees) {
        const banned = new Set();
        banned.add(e.email); // cannot assign self
        const lastYearChild = lastYearByEmployeeEmail.get(e.email);
        if (lastYearChild && employeeEmails.has(lastYearChild)) {
            banned.add(lastYearChild);
        }
        const allowedSet = new Set();
        for (const childEmail of allEmails) {
            if (!banned.has(childEmail))
                allowedSet.add(childEmail);
        }
        allowed.set(e.email, allowedSet);
    }
    return allowed;
}
function tryRandomizedMatching(employeeOrder, allowedChildren, rng) {
    const usedChildren = new Set();
    const assignment = new Map();
    for (const emp of employeeOrder) {
        const allowed = allowedChildren.get(emp.email);
        if (!allowed)
            return null;
        const candidates = Array.from(allowed).filter((c) => !usedChildren.has(c));
        if (candidates.length === 0)
            return null;
        // randomized choice among remaining candidates
        const idx = Math.floor(rng() * candidates.length);
        const chosen = candidates[idx];
        assignment.set(emp.email, chosen);
        usedChildren.add(chosen);
    }
    return assignment;
}
function findMatchingWithBacktracking(employees, allowedChildren, rng) {
    // Heuristic: process employees with fewest options first (reduces dead-ends).
    const ordered = [...employees].sort((a, b) => {
        const aCount = allowedChildren.get(a.email)?.size ?? 0;
        const bCount = allowedChildren.get(b.email)?.size ?? 0;
        return aCount - bCount;
    });
    const usedChildren = new Set();
    const assignment = new Map();
    const dfs = (i) => {
        if (i === ordered.length)
            return true;
        const emp = ordered[i];
        const allowed = allowedChildren.get(emp.email);
        if (!allowed)
            return false;
        const candidates = Array.from(allowed).filter((c) => !usedChildren.has(c));
        if (candidates.length === 0)
            return false;
        shuffleInPlace(candidates, rng);
        for (const child of candidates) {
            assignment.set(emp.email, child);
            usedChildren.add(child);
            if (dfs(i + 1))
                return true;
            usedChildren.delete(child);
            assignment.delete(emp.email);
        }
        return false;
    };
    return dfs(0) ? assignment : null;
}
class AssignmentService {
    generateAssignments(employees, lastYearByEmployeeEmail, opts) {
        const rng = opts?.rng ?? Math.random;
        const maxAttempts = opts?.maxAttempts ?? config_1.config.maxShuffleAttempts;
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
            throw new errors_1.ImpossibleAssignmentError("No valid Secret Santa assignment exists with the given constraints.");
        }
        return this.toAssignments(match, employeesByEmail);
    }
    toAssignments(match, employeesByEmail) {
        const assignments = [];
        for (const [empEmail, childEmail] of match.entries()) {
            const employee = employeesByEmail.get(empEmail);
            const secretChild = employeesByEmail.get(childEmail);
            if (!employee || !secretChild)
                continue;
            assignments.push({ employee, secretChild });
        }
        return assignments;
    }
}
exports.AssignmentService = AssignmentService;
