import XLSX from 'xlsx';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const excelPath = path.join(__dirname, '../data/raw/excel/2025CompleteReport.xlsx');
const outputDir = path.join(__dirname, '../data/processed/csv');

console.log('Excel file path:', excelPath);
console.log('Output directory:', outputDir);

try {
  // Check if file exists
  await fs.access(excelPath);
  console.log('✓ Excel file found');

  // Read Excel file
  const workbook = XLSX.readFile(excelPath);
  console.log(`✓ Excel file loaded`);
  console.log(`  Sheets found: ${workbook.SheetNames.join(', ')}`);

  // Ensure output directory exists
  await fs.mkdir(outputDir, { recursive: true });

  // Process each sheet
  for (const sheetName of workbook.SheetNames) {
    console.log(`\nProcessing sheet: ${sheetName}`);

    const worksheet = workbook.Sheets[sheetName];
    const csv = XLSX.utils.sheet_to_csv(worksheet);

    // Create filename
    const outputFileName = `2025CompleteReport_${sheetName.replace(/[^a-zA-Z0-9]/g, '_')}.csv`;
    const outputPath = path.join(outputDir, outputFileName);

    // Write CSV
    await fs.writeFile(outputPath, csv, 'utf-8');
    console.log(`  ✓ Created: ${outputFileName} (${csv.length} bytes)`);
  }

  console.log('\n✓ All sheets converted successfully!');

} catch (error) {
  console.error('Error:', error.message);
  console.error(error);
}
