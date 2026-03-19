import type { Employee } from "../models/employee";
import type { LastYearByEmployeeEmail } from "../models/assignment";
import { CsvEmployeeService } from "../services/csvEmployeeService";
import { AssignmentService } from "../services/assignmentService";
import { OutputCsvService } from "../services/outputCsvService";
import { readTextFile, writeTextFile } from "../utils/file";
import { logger } from "../utils/logger";

export class CliController {
  private readonly csvEmployeeService = new CsvEmployeeService();
  private readonly assignmentService = new AssignmentService();
  private readonly outputCsvService = new OutputCsvService();

  async run(args: string[]): Promise<void> {
    const parsed = this.parseArgs(args);

    logger.info(
      { employeesPath: parsed.employeesPath, lastYearPath: parsed.lastYearPath, outPath: parsed.outPath },
      "Starting Secret Santa generation"
    );

    const employeesCsv = await readTextFile(parsed.employeesPath);
    const employees = this.csvEmployeeService.parseEmployeesCsv(employeesCsv);

    let lastYear: LastYearByEmployeeEmail = new Map();
    if (parsed.lastYearPath) {
      const lastYearCsv = await readTextFile(parsed.lastYearPath);
      lastYear = this.csvEmployeeService.parseLastYearCsv(lastYearCsv, employees);
    }

    const assignments = this.assignmentService.generateAssignments(employees, lastYear);
    this.validateOutput(assignments, employees, lastYear);

    const outCsv = this.outputCsvService.toOutputCsv(assignments);
    await writeTextFile(parsed.outPath, outCsv);

    logger.info({ count: assignments.length, outPath: parsed.outPath }, "Secret Santa output written");
  }

  private parseArgs(args: string[]): {
    employeesPath: string;
    lastYearPath?: string;
    outPath: string;
  } {
    // Supported:
    // - node dist/index.js employees.csv output.csv
    // - node dist/index.js employees.csv lastYear.csv output.csv
    if (args.length < 1) {
      throw new Error(
        "Usage: node dist/index.js <employees.csv> [lastYear.csv] [output.csv]"
      );
    }

    const employeesPath = args[0];
    let lastYearPath: string | undefined;
    let outPath = "secret_santa_output.csv";

    if (args.length === 2) {
      // interpret as employees + output
      outPath = args[1];
    } else if (args.length >= 3) {
      lastYearPath = args[1];
      outPath = args[2];
    }

    return { employeesPath, lastYearPath, outPath };
  }

  private validateOutput(
    assignments: { employee: Employee; secretChild: Employee }[],
    employees: Employee[],
    lastYear: Map<string, string>
  ): void {
    // Defense-in-depth validation to catch any regression.
    if (assignments.length !== employees.length) {
      throw new Error("Internal error: assignment count does not match employee count.");
    }

    const assignedChildren = new Set<string>();
    const byEmployee = new Map<string, string>();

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
      if (!child) throw new Error("Internal error: missing assignment for employee.");
      const last = lastYear.get(e.email);
      if (last && last === child) throw new Error("Internal error: last-year child repeated.");
    }
  }
}

