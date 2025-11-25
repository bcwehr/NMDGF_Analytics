/**
 * Excel to CSV Converter for NMDGF Draw Data
 * Processes Excel files and converts them to CSV format
 */

import XLSX from 'xlsx';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths
const RAW_EXCEL_DIR = path.join(__dirname, '../../data/raw/excel');
const OUTPUT_CSV_DIR = path.join(__dirname, '../../data/processed/csv');

/**
 * Convert a single Excel file to CSV
 */
async function convertExcelToCSV(excelFilePath, outputDir) {
  try {
    console.log(`Processing: ${path.basename(excelFilePath)}`);

    // Read Excel file
    const workbook = XLSX.readFile(excelFilePath);

    // Process each sheet
    for (const sheetName of workbook.SheetNames) {
      console.log(`  - Converting sheet: ${sheetName}`);

      const worksheet = workbook.Sheets[sheetName];

      // Convert to CSV
      const csv = XLSX.utils.sheet_to_csv(worksheet);

      // Generate output filename
      const baseName = path.basename(excelFilePath, path.extname(excelFilePath));
      const outputFileName = `${baseName}_${sheetName}.csv`;
      const outputPath = path.join(outputDir, outputFileName);

      // Write CSV file
      await fs.writeFile(outputPath, csv, 'utf-8');
      console.log(`  ✓ Created: ${outputFileName}`);
    }

    return true;
  } catch (error) {
    console.error(`Error processing ${excelFilePath}:`, error.message);
    return false;
  }
}

/**
 * Process all Excel files in the input directory
 */
async function processAllExcelFiles() {
  try {
    // Ensure output directory exists
    await fs.mkdir(OUTPUT_CSV_DIR, { recursive: true });

    // Read all files from input directory
    const files = await fs.readdir(RAW_EXCEL_DIR);
    const excelFiles = files.filter(f =>
      f.endsWith('.xlsx') || f.endsWith('.xls')
    );

    if (excelFiles.length === 0) {
      console.log('No Excel files found in:', RAW_EXCEL_DIR);
      console.log('Please add Excel files to data/raw/excel/');
      return;
    }

    console.log(`Found ${excelFiles.length} Excel file(s)\n`);

    let successCount = 0;
    let failCount = 0;

    // Process each file
    for (const file of excelFiles) {
      const filePath = path.join(RAW_EXCEL_DIR, file);
      const success = await convertExcelToCSV(filePath, OUTPUT_CSV_DIR);

      if (success) {
        successCount++;
      } else {
        failCount++;
      }
      console.log(''); // blank line
    }

    // Summary
    console.log('='.repeat(50));
    console.log('Conversion Summary:');
    console.log(`  ✓ Success: ${successCount}`);
    console.log(`  ✗ Failed: ${failCount}`);
    console.log(`  Output directory: ${OUTPUT_CSV_DIR}`);
    console.log('='.repeat(50));

  } catch (error) {
    console.error('Error processing files:', error);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  processAllExcelFiles();
}

export { convertExcelToCSV, processAllExcelFiles };
