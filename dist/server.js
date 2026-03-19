"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const node_path_1 = __importDefault(require("node:path"));
const csvEmployeeService_1 = require("./services/csvEmployeeService");
const assignmentService_1 = require("./services/assignmentService");
const outputCsvService_1 = require("./services/outputCsvService");
const errors_1 = require("./utils/errors");
const logger_1 = require("./utils/logger");
const app = (0, express_1.default)();
app.use(express_1.default.json({ limit: "2mb" }));
// Serve static HTML client
const publicDir = node_path_1.default.join(__dirname, "..", "public");
app.use(express_1.default.static(publicDir));
app.post("/api/secret-santa", (req, res) => {
    (async () => {
        try {
            const { employeesCsv, lastYearCsv } = req.body;
            const csvService = new csvEmployeeService_1.CsvEmployeeService();
            const assignmentService = new assignmentService_1.AssignmentService();
            const outputService = new outputCsvService_1.OutputCsvService();
            const employees = csvService.parseEmployeesCsv(employeesCsv);
            const lastYear = lastYearCsv
                ? csvService.parseLastYearCsv(lastYearCsv, employees)
                : new Map();
            const assignments = assignmentService.generateAssignments(employees, lastYear);
            const outputCsv = outputService.toOutputCsv(assignments);
            res.json({ outputCsv });
        }
        catch (err) {
            if (err instanceof errors_1.AppError) {
                logger_1.logger.warn({ code: err.code, message: err.message }, "Handled app error");
                return res.status(400).json({ code: err.code, message: err.message });
            }
            const msg = err instanceof Error ? err.message : String(err);
            logger_1.logger.error({ message: msg }, "Unhandled error in /api/secret-santa");
            return res.status(500).json({ code: "INTERNAL_ERROR", message: "Unexpected error" });
        }
    })().catch((err) => {
        const msg = err instanceof Error ? err.message : String(err);
        logger_1.logger.error({ message: msg }, "Unhandled async error");
        res.status(500).json({ code: "INTERNAL_ERROR", message: "Unexpected error" });
    });
});
const port = process.env.PORT ? Number(process.env.PORT) : 3000;
app.listen(port, () => {
    logger_1.logger.info({ port }, "HTTP server listening");
});
