import express, { type Request, type Response } from "express";
import path from "node:path";
import { CsvEmployeeService } from "./services/csvEmployeeService";
import { AssignmentService } from "./services/assignmentService";
import { OutputCsvService } from "./services/outputCsvService";
import { AppError } from "./utils/errors";
import { logger } from "./utils/logger";

const app = express();

app.use(express.json({ limit: "2mb" }));

// Serve static HTML client
const publicDir = path.join(__dirname, "..", "public");
app.use(express.static(publicDir));

app.post("/api/secret-santa", (req: Request, res: Response) => {
  (async () => {
    try {
      const { employeesCsv, lastYearCsv } = req.body as {
        employeesCsv: string;
        lastYearCsv?: string;
      };

      const csvService = new CsvEmployeeService();
      const assignmentService = new AssignmentService();
      const outputService = new OutputCsvService();

      const employees = csvService.parseEmployeesCsv(employeesCsv);
      const lastYear = lastYearCsv
        ? csvService.parseLastYearCsv(lastYearCsv, employees)
        : new Map();

      const assignments = assignmentService.generateAssignments(employees, lastYear);
      const outputCsv = outputService.toOutputCsv(assignments);

      res.json({ outputCsv });
    } catch (err) {
      if (err instanceof AppError) {
        logger.warn({ code: err.code, message: err.message }, "Handled app error");
        return res.status(400).json({ code: err.code, message: err.message });
      }
      const msg = err instanceof Error ? err.message : String(err);
      logger.error({ message: msg }, "Unhandled error in /api/secret-santa");
      return res.status(500).json({ code: "INTERNAL_ERROR", message: "Unexpected error" });
    }
  })().catch((err) => {
    const msg = err instanceof Error ? err.message : String(err);
    logger.error({ message: msg }, "Unhandled async error");
    res.status(500).json({ code: "INTERNAL_ERROR", message: "Unexpected error" });
  });
});

const port = process.env.PORT ? Number(process.env.PORT) : 3000;

app.listen(port, () => {
  logger.info({ port }, "HTTP server listening");
});

