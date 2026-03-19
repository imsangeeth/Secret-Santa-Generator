"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OutputCsvService = void 0;
const csv_1 = require("../utils/csv");
class OutputCsvService {
    toOutputCsv(assignments) {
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
        return (0, csv_1.toCsv)(headers, rows);
    }
}
exports.OutputCsvService = OutputCsvService;
