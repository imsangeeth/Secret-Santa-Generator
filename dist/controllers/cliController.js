"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CliController = void 0;
const csvEmployeeService_1 = require("../services/csvEmployeeService");
const assignmentService_1 = require("../services/assignmentService");
const outputCsvService_1 = require("../services/outputCsvService");
const file_1 = require("../utils/file");
const logger_1 = require("../utils/logger");
class CliController {
    csvEmployeeService = new csvEmployeeService_1.CsvEmployeeService();
    assignmentService = new assignmentService_1.AssignmentService();
    outputCsvService = new outputCsvService_1.OutputCsvService();
    async run(args) {
        const parsed = this.parseArgs(args);
        logger_1.logger.info({ employeesPath: parsed.employeesPath, lastYearPath: parsed.lastYearPath, outPath: parsed.outPath }, "Starting Secret Santa generation");
        const employeesCsv = await (0, file_1.readTextFile)(parsed.employeesPath);
        const employees = this.csvEmployeeService.parseEmployeesCsv(employeesCsv);
        let lastYear = new Map();
        if (parsed.lastYearPath) {
            const lastYearCsv = await (0, file_1.readTextFile)(parsed.lastYearPath);
            lastYear = this.csvEmployeeService.parseLastYearCsv(lastYearCsv, employees);
        }
        const assignments = this.assignmentService.generateAssignments(employees, lastYear);
        this.validateOutput(assignments, employees, lastYear);
        const outCsv = this.outputCsvService.toOutputCsv(assignments);
        await (0, file_1.writeTextFile)(parsed.outPath, outCsv);
        logger_1.logger.info({ count: assignments.length, outPath: parsed.outPath }, "Secret Santa output written");
    }
    parseArgs(args) {
        // Supported:
        // - node dist/index.js employees.csv output.csv
        // - node dist/index.js employees.csv lastYear.csv output.csv
        if (args.length < 1) {
            throw new Error("Usage: node dist/index.js <employees.csv> [lastYear.csv] [output.csv]");
        }
        const employeesPath = args[0];
        let lastYearPath;
        let outPath = "secret_santa_output.csv";
        if (args.length === 2) {
            // interpret as employees + output
            outPath = args[1];
        }
        else if (args.length >= 3) {
            lastYearPath = args[1];
            outPath = args[2];
        }
        return { employeesPath, lastYearPath, outPath };
    }
    validateOutput(assignments, employees, lastYear) {
        // Defense-in-depth validation to catch any regression.
        if (assignments.length !== employees.length) {
            throw new Error("Internal error: assignment count does not match employee count.");
        }
        const assignedChildren = new Set();
        const byEmployee = new Map();
        for (const a of assignments) {
            if (a.employee.email === a.secretChild.email) {
                throw new Error("Internal error: self-assignment detected.");
            }
            if (assignedChildren.has(a.secretChild.email)) {
                throw new Error("Internal error: duplicate secret child detected.");
            }
            assignedChildren.add(a.secretChild.email);
            byEmployee.set(a.employee.email, a.secretChild.email);
        }
        for (const e of employees) {
            const child = byEmployee.get(e.email);
            if (!child)
                throw new Error("Internal error: missing assignment for employee.");
            const last = lastYear.get(e.email);
            if (last && last === child)
                throw new Error("Internal error: last-year child repeated.");
        }
    }
}
exports.CliController = CliController;
