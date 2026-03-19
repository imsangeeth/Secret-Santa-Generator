"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImpossibleAssignmentError = exports.ValidationError = exports.CsvFormatError = exports.AppError = void 0;
class AppError extends Error {
    code;
    constructor(code, message) {
        super(message);
        this.code = code;
    }
}
exports.AppError = AppError;
class CsvFormatError extends AppError {
    constructor(message) {
        super("CSV_FORMAT_ERROR", message);
    }
}
exports.CsvFormatError = CsvFormatError;
class ValidationError extends AppError {
    constructor(message) {
        super("VALIDATION_ERROR", message);
    }
}
exports.ValidationError = ValidationError;
class ImpossibleAssignmentError extends AppError {
    constructor(message) {
        super("IMPOSSIBLE_ASSIGNMENT", message);
    }
}
exports.ImpossibleAssignmentError = ImpossibleAssignmentError;
