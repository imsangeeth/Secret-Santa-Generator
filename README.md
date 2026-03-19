# Secret Santa Backend (Node.js + TypeScript)

Production-ready Secret Santa assignment generator with:
- CSV input/output
- Constraint-safe randomized assignments (with last-year avoidance)
- CLI runner
- Logging
- Config via `.env`
- Jest unit tests

## Folder structure

```
src/
  controllers/
  models/
  services/
  utils/
  index.ts
tests/
```

## Requirements

- Node.js 18+ (recommended)

## Setup

```bash
npm install
```

Optional config (defaults are fine):

Create `.env`:

```bash
LOG_LEVEL=info
MAX_SHUFFLE_ATTEMPTS=200
```

## Input CSV formats

### Employees CSV (required)

Headers:
- `Employee_Name`
- `Employee_EmailID`

Example:

```csv
Employee_Name,Employee_EmailID
Alice,alice@company.com
Bob,bob@company.com
```

### Last Year Assignments CSV (optional)

Headers:
- `Employee_Name`
- `Employee_EmailID`
- `Secret_Child_Name`
- `Secret_Child_EmailID`

Example:

```csv
Employee_Name,Employee_EmailID,Secret_Child_Name,Secret_Child_EmailID
Alice,alice@company.com,Bob,bob@company.com
Bob,bob@company.com,Alice,alice@company.com
```

## Run (CLI)

Build then run:

```bash
npm run build
node dist/index.js employees.csv lastYear.csv output.csv
```

If you don’t have last year’s file:

```bash
node dist/index.js employees.csv output.csv
```

Notes:
- If output path is omitted, defaults to `secret_santa_output.csv` in the current folder.
- The generator fails fast with a clear error if the assignment is impossible.

## Development

```bash
npm run dev -- employees.csv lastYear.csv output.csv
```

## Tests

```bash
npm test
```

## Output CSV format

Headers:
- `Employee_Name`
- `Employee_EmailID`
- `Secret_Child_Name`
- `Secret_Child_EmailID`

