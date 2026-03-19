"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CsvEmployeeService = void 0;
const zod_1 = require("zod");
const csv_1 = require("../utils/csv");
const errors_1 = require("../utils/errors");
const EmployeesRowSchema = zod_1.z.object({
    Employee_Name: zod_1.z.string().min(1),
    Employee_EmailID: zod_1.z.string().email()
});
const LastYearRowSchema = zod_1.z.object({
    Employee_Name: zod_1.z.string().min(1),
    Employee_EmailID: zod_1.z.string().email(),
    Secret_Child_Name: zod_1.z.string().min(1),
    Secret_Child_EmailID: zod_1.z.string().email()
});
class CsvEmployeeService {
    parseEmployeesCsv(csvContent) {
        const rows = (0, csv_1.parseCsv)(csvContent);
        if (rows.length === 0)
            throw new errors_1.CsvFormatError("Employees CSV is empty.");
        const employees = rows.map((row, idx) => {
            const parsed = EmployeesRowSchema.safeParse(row);
            if (!parsed.success) {
                throw new errors_1.CsvFormatError(`Employees CSV row ${idx + 1} is invalid: ${parsed.error.message}`);
            }
            return { name: parsed.data.Employee_Name, email: parsed.data.Employee_EmailID };
        });
        this.validateEmployees(employees);
        return employees;
    }
    parseLastYearCsv(csvContent, employees) {
        const rows = (0, csv_1.parseCsv)(csvContent);
        if (rows.length === 0)
            return new Map();
        const employeesByEmail = new Map(employees.map((e) => [e.email, e]));
        const lastYear = new Map();
        for (let i = 0; i < rows.length; i++) {
            const parsed = LastYearRowSchema.safeParse(rows[i]);
            if (!parsed.success) {
                throw new errors_1.CsvFormatError(`Last year CSV row ${i + 1} is invalid: ${parsed.error.message}`);
            }
            const empEmail = parsed.data.Employee_EmailID;
            const childEmail = parsed.data.Secret_Child_EmailID;
            // Only enforce "no same child as last year" for employees present this year.
            if (!employeesByEmail.has(empEmail))
                continue;
            lastYear.set(empEmail, childEmail);
        }
        return lastYear;
    }
    validateEmployees(employees) {
        if (employees.length < 2) {
            throw new errors_1.ValidationError("At least 2 employees are required for Secret Santa.");
        }
        const seen = new Set();
        for (const e of employees) {
            const email = e.email.toLowerCase();
            if (seen.has(email)) {
                throw new errors_1.ValidationError(`Duplicate employee email detected: ${e.email}`);
            }
            seen.add(email);
        }
    }
}
exports.CsvEmployeeService = CsvEmployeeService;
