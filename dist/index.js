"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const cliController_1 = require("./controllers/cliController");
const errors_1 = require("./utils/errors");
const logger_1 = require("./utils/logger");
async function main() {
    const controller = new cliController_1.CliController();
    const args = process.argv.slice(2);
    await controller.run(args);
}
main().catch((err) => {
    if (err instanceof errors_1.AppError) {
        logger_1.logger.error({ code: err.code, message: err.message }, "Application error");
        process.exitCode = 1;
        return;
    }
    const msg = err instanceof Error ? err.message : String(err);
    logger_1.logger.error({ message: msg }, "Unexpected error");
    process.exitCode = 1;
});
