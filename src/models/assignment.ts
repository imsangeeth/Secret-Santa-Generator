import type { Employee, Email } from "./employee";

export interface SecretSantaAssignment {
  employee: Employee;
  secretChild: Employee;
}

export type LastYearByEmployeeEmail = Map<Email, Email>;

