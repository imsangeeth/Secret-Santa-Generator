import { CliController } from "./controllers/cliController";
import { AppError } from "./utils/errors";
import { logger } from "./utils/logger";

async function main(): Promise<void> {
  const controller = new CliController();
  const args = process.argv.slice(2);
  await controller.run(args);
}

main().catch((err) => {
  if (err instanceof AppError) {
    logger.error({ code: err.code, message: err.message }, "Application error");
    process.exitCode = 1;
    return;
  }

  const msg = err instanceof Error ? err.message : String(err);
  logger.error({ message: msg }, "Unexpected error");
  process.exitCode = 1;
});

