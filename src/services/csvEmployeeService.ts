import { z } from "zod";
import type { Employee } from "../models/employee";
import type { LastYearByEmployeeEmail } from "../models/assignment";
import { parseCsv } from "../utils/csv";
import { CsvFormatError, ValidationError } from "../utils/errors";

const EmployeesRowSchema = z.object({
  Employee_Name: z.string().min(1),
  Employee_EmailID: z.string().email()
});

const LastYearRowSchema = z.object({
  Employee_Name: z.string().min(1),
  Employee_EmailID: z.string().email(),
  Secret_Child_Name: z.string().min(1),
  Secret_Child_EmailID: z.string().email()
});

export class CsvEmployeeService {
  parseEmployeesCsv(csvContent: string): Employee[] {
    const rows = parseCsv(csvContent);
    if (rows.length === 0) throw new CsvFormatError("Employees CSV is empty.");

    const employees: Employee[] = rows.map((row, idx) => {
      const parsed = EmployeesRowSchema.safeParse(row);
      if (!parsed.success) {
        throw new CsvFormatError(
          `Employees CSV row ${idx + 1} is invalid: ${parsed.error.message}`
        );
      }
      return { name: parsed.data.Employee_Name, email: parsed.data.Employee_EmailID };
    });

    this.validateEmployees(employees);
    return employees;
  }

  parseLastYearCsv(csvContent: string, employees: Employee[]): LastYearByEmployeeEmail {
    const rows = parseCsv(csvContent);
    if (rows.length === 0) return new Map();

    const employeesByEmail = new Map(employees.map((e) => [e.email, e]));
    const lastYear = new Map<string, string>();

    for (let i = 0; i < rows.length; i++) {
      const parsed = LastYearRowSchema.safeParse(rows[i]);
      if (!parsed.success) {
        throw new CsvFormatError(
          `Last year CSV row ${i + 1} is invalid: ${parsed.error.message}`
        );
      }

      const empEmail = parsed.data.Employee_EmailID;
      const childEmail = parsed.data.Secret_Child_EmailID;

      // Only enforce "no same child as last year" for employees present this year.
      if (!employeesByEmail.has(empEmail)) continue;

      lastYear.set(empEmail, childEmail);
    }

    return lastYear;
  }

  private validateEmployees(employees: Employee[]): void {
    if (employees.length < 2) {
      throw new ValidationError("At least 2 employees are required for Secret Santa.");
    }

    const seen = new Set<string>();
    for (const e of employees) {
      const email = e.email.toLowerCase();
      if (seen.has(email)) {
        throw new ValidationError(`Duplicate employee email detected: ${e.email}`);
      }
      seen.add(email);
    }
  }
}

