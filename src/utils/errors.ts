export class AppError extends Error {
  public readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export class CsvFormatError extends AppError {
  constructor(message: string) {
    super("CSV_FORMAT_ERROR", message);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super("VALIDATION_ERROR", message);
  }
}

export class ImpossibleAssignmentError extends AppError {
  constructor(message: string) {
    super("IMPOSSIBLE_ASSIGNMENT", message);
  }
}

