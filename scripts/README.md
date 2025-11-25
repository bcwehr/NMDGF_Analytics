# Data Processing Scripts

This directory contains scripts for downloading, processing, and validating NMDGF hunt data.

## Directory Structure

```
scripts/
├── package.json           # Script dependencies
├── download/              # Download scripts
│   └── fetch-draw-data.js # Download draw statistics from NMDGF
├── process/               # Data processing scripts
│   ├── parse-excel.js     # Convert Excel to CSV
│   └── merge-data.js      # Merge draw and harvest data
└── validate/              # Data validation scripts
    └── check-data.js      # Validate processed data
```

## Setup

```bash
cd scripts
npm install
```

## Usage

### Download Draw Data
```bash
npm run download
```

### Process Excel Files
```bash
npm run process
```

### Validate Data
```bash
npm run validate
```

### Run Full Pipeline
```bash
npm run pipeline
```

## Data Flow

1. **Download** - Fetch Excel files from NMDGF website → `data/raw/excel/`
2. **Process** - Convert Excel → CSV → `data/processed/csv/`
3. **Merge** - Combine draw + harvest data → `public/data/hunts.json`
4. **Validate** - Check data quality and completeness

## File Locations

- **Input**: `data/raw/excel/` - Raw Excel files from NMDGF
- **Intermediate**: `data/processed/csv/` - Converted CSV files
- **Output**: `public/data/` - Final JSON files for the app
