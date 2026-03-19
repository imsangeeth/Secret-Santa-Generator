import type { SecretSantaAssignment } from "../models/assignment";
import { toCsv } from "../utils/csv";

export class OutputCsvService {
  toOutputCsv(assignments: SecretSantaAssignment[]): string {
    const headers = [
      "Employee_Name",
      "Employee_EmailID",
      "Secret_Child_Name",
      "Secret_Child_EmailID"
    ];

    const rows = assignments
      .slice()
      .sort((a, b) => a.employee.email.localeCompare(b.employee.email))
      .map((a) => [
        a.employee.name,
        a.employee.email,
        a.secretChild.name,
        a.secretChild.email
      ]);

    return toCsv(headers, rows);
  }
}

